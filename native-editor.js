(function(){
  "use strict";
  function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
  function box(cls,...children){const n=el("div",cls);n.append(...children);return n;}
  function btn(t,f){const b=el("button","gn-edit-button",t);b.type="button";b.onclick=f;return b;}
  function download(name,blob){const u=URL.createObjectURL(blob),a=el("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
  function render(root){
    const urls=new Set(),assets=[],clips=[];
    let chosen=-1,active=-1,tab="Inspector",running=false,exporting=false,recorder=null,project="Untitled Project",disposed=false;
    const media=el("input");media.type="file";media.accept="video/*";media.multiple=true;media.hidden=true;
    const projectFile=el("input");projectFile.type="file";projectFile.accept=".gceproj,.json";projectFile.hidden=true;
    const video=el("video","gn-edit-video");video.playsInline=true;video.preload="metadata";
    const empty=el("span","gn-edit-empty","Program Monitor");
    const status=el("div","gn-edit-hint","Ready. Import media to add clips to the timeline.");
    const assetList=box("gn-edit-assets"),track=box("gn-edit-track"),inspector=box("gn-edit-inspector-body");
    const ruler=el("div","gn-edit-ruler","00:00       00:05       00:10       00:15       00:20       00:25       00:30");
    const play=btn("▶ Play",()=>playClip(chosen>=0?chosen:0));
    const stop=btn("■ Stop",()=>{running=false;video.pause();video.currentTime=0;status.textContent="Stopped";});
    const tabs=box("gn-edit-tabs");
    function panel(title,...kids){return box("gn-edit-panel",el("div","gn-edit-title",title),...kids);}
    function fmt(s){s=Math.max(0,Math.floor(s||0));return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");}
    function current(){return clips[chosen];}
    function select(i){chosen=i;draw();if(clips[i])loadClip(i,false);}
    function loadClip(i,playback){
      const c=clips[i];if(!c)return;
      active=i;video.src=c.asset.url;video.style.filter="brightness("+c.brightness+"%) contrast("+c.contrast+"%)";
      video.onloadedmetadata=()=>{if(disposed)return;video.currentTime=c.start;if(playback)video.play().catch(()=>{running=false;});};
      empty.hidden=true;
    }
    function playClip(i){
      if(!clips[i]){status.textContent="Add a clip to the timeline first.";return;}
      running=true;chosen=i;draw();loadClip(i,true);status.textContent="Playing timeline";
    }
    video.ontimeupdate=()=>{
      const c=clips[active];if(!c)return;
      if(!video.paused&&video.currentTime>=c.end){
        video.pause();
        if(running&&active+1<clips.length){chosen=active+1;draw();loadClip(active+1,true);}
        else{running=false;status.textContent="Playback finished";}
      }
    };
    video.onended=()=>{if(running&&active+1<clips.length){chosen=active+1;draw();loadClip(active+1,true);}else running=false;};
    function addAsset(a){
      clips.push({asset:a,start:0,end:a.duration,brightness:100,contrast:100});chosen=clips.length-1;draw();loadClip(chosen,false);
    }
    function draw(){
      assetList.replaceChildren();
      assets.forEach(a=>{
        const row=el("div","gn-edit-asset",a.name+"  "+fmt(a.duration));row.draggable=true;
        row.ondragstart=e=>e.dataTransfer.setData("text/plain",String(assets.indexOf(a)));
        row.ondblclick=()=>addAsset(a);
        row.append(btn("+",()=>addAsset(a)));assetList.append(row);
      });
      track.replaceChildren();
      clips.forEach((c,i)=>{
        const b=btn(c.asset.name+"  "+fmt(c.end-c.start),()=>select(i));
        b.classList.toggle("selected",i===chosen);track.append(b);
      });
      tabs.replaceChildren();
      ["Inspector","Effects","Modules"].forEach(t=>{
        const b=btn(t,()=>{tab=t;draw();});b.classList.toggle("selected",t===tab);tabs.append(b);
      });
      inspector.replaceChildren();
      const c=current();
      if(tab==="Inspector"&&c){
        inspector.append(el("strong","","Clip properties"));
        [["Start","start"],["End","end"]].forEach(([label,key])=>{
          const f=el("input");f.type="number";f.min=0;f.max=c.asset.duration;f.step=".01";f.value=c[key].toFixed(2);
          f.onchange=()=>{const v=Number(f.value);if(key==="start"&&v>=0&&v<c.end)c.start=v;
            if(key==="end"&&v>c.start&&v<=c.asset.duration)c.end=v;draw();};
          inspector.append(box("gn-edit-property",el("span","",label),f));
        });
        inspector.append(btn("Remove clip",()=>{video.pause();running=false;clips.splice(chosen,1);chosen=-1;active=-1;video.removeAttribute("src");video.load();empty.hidden=false;draw();}));
      }else if(tab==="Effects"&&c){
        ["brightness","contrast"].forEach(k=>{
          const f=el("input");f.type="range";f.min=0;f.max=200;f.value=c[k];
          f.oninput=()=>{c[k]=Number(f.value);video.style.filter="brightness("+c.brightness+"%) contrast("+c.contrast+"%)";};
          inspector.append(box("gn-edit-property",el("span","",k),f));
        });
      }else inspector.append(el("span","gn-edit-empty",tab==="Modules"?"No browser modules loaded":"Select a clip on the timeline."));
    }
    media.onchange=()=>{
      Array.from(media.files).forEach(f=>{
        const u=URL.createObjectURL(f);urls.add(u);
        const v=el("video");v.preload="metadata";v.src=u;
        v.onloadedmetadata=()=>{if(disposed)return;assets.push({name:f.name,url:u,duration:v.duration});draw();status.textContent="Imported "+f.name;restore();};
        v.onerror=()=>{status.textContent="Unable to read "+f.name;};
      });media.value="";
    };
    track.ondragover=e=>e.preventDefault();
    track.ondrop=e=>{e.preventDefault();const a=assets[Number(e.dataTransfer.getData("text/plain"))];if(a)addAsset(a);};
    function reset(){
      running=false;video.pause();video.removeAttribute("src");video.load();empty.hidden=false;assets.length=clips.length=0;chosen=active=-1;
      urls.forEach(u=>URL.revokeObjectURL(u));urls.clear();draw();
    }
    function saveProject(){
      const data={name:project,clips:clips.map(c=>({file:c.asset.name,start:c.start,end:c.end,brightness:c.brightness,contrast:c.contrast}))};
      download(project+".gceproj",new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
      status.textContent="Project saved. Reimport source files when reopening.";
    }
    let pendingProject=null;
    projectFile.onchange=async()=>{
      try{const data=JSON.parse(await projectFile.files[0].text());
        if(!Array.isArray(data.clips))throw Error();
        reset();project=String(data.name||"Untitled Project");pendingProject=data;
        status.textContent="Import the original media files to restore the project.";
      }catch(_){status.textContent="Invalid project file";}
      projectFile.value="";
    };
    function restore(){
      if(!pendingProject)return;
      const restored=pendingProject.clips.map(c=>{
        const a=assets.find(x=>x.name===c.file);return a?{asset:a,start:c.start,end:Math.min(c.end,a.duration),brightness:c.brightness||100,contrast:c.contrast||100}:null;
      });
      if(restored.every(Boolean)){clips.splice(0,clips.length,...restored);pendingProject=null;chosen=clips.length?0:-1;draw();status.textContent="Project restored";}
    }
    async function exportTimeline(){
      if(exporting||!clips.length)return;
      if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){status.textContent="Browser export unavailable.";return;}
      exporting=true;running=false;video.pause();
      const canvas=el("canvas");canvas.width=1280;canvas.height=720;
      const ctx=canvas.getContext("2d"),stream=canvas.captureStream(30),chunks=[];
      try{
        recorder=new MediaRecorder(stream);
        recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
        recorder.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(!disposed&&chunks.length)download(project+".webm",new Blob(chunks,{type:recorder.mimeType}));};
        recorder.start();
        for(const c of clips){
          if(disposed)break;
          video.src=c.asset.url;
          await new Promise((resolve,reject)=>{video.onloadedmetadata=resolve;video.onerror=reject;});
          video.currentTime=c.start;await video.play();
          await new Promise(resolve=>{
            function frame(){
              if(disposed||video.currentTime>=c.end||video.ended){video.pause();resolve();return;}
              ctx.fillStyle="black";ctx.fillRect(0,0,1280,720);ctx.filter="brightness("+c.brightness+"%) contrast("+c.contrast+"%)";
              const scale=Math.min(1280/video.videoWidth,720/video.videoHeight),w=video.videoWidth*scale,h=video.videoHeight*scale;
              ctx.drawImage(video,(1280-w)/2,(720-h)/2,w,h);requestAnimationFrame(frame);
            }frame();
          });
        }
        status.textContent="WebM export finished (video only).";
      }catch(_){status.textContent="Export failed.";}
      finally{if(recorder?.state!=="inactive")recorder?.stop();exporting=false;}
    }
    const projectPanel=panel("Project",box("gn-edit-actions",
      btn("New",()=>{if(!exporting){reset();project="Untitled Project";pendingProject=null;status.textContent="New project";}}),
      btn("Open",()=>projectFile.click()),btn("Import",()=>media.click()),btn("Save",saveProject),btn("Export",exportTimeline)),assetList);
    const monitor=panel("Program Monitor",box("gn-edit-picture",video,empty),box("gn-edit-actions",play,stop));
    const right=panel("Essential Sound",tabs,inspector);
    const timeline=panel("Timeline",ruler,box("gn-edit-lanes",el("span","gn-edit-lane-label","V1"),track),el("div","gn-edit-audio-lane","A1"));
    root.replaceChildren(box("gn-editor",box("gn-editor-head",el("strong","","GnuChan Video Editor")),
      box("gn-editor-top",projectPanel,monitor,right),timeline,status,media,projectFile));
    window.GnuPrograms.registerCleanup(root,()=>{disposed=true;running=false;video.pause();if(recorder?.state==="recording")recorder.stop();urls.forEach(u=>URL.revokeObjectURL(u));});
    draw();
  }
  window.GnuNativeEditor={render(id,root){if(id!=="videoedit")return false;render(root);return true;}};
})();
