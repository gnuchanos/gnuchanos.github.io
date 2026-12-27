/* Audio interfaces follow Gnuchansound/src/main.c and
   GnuChanSoundRecord/src/main.c. Browser audio permissions still apply. */
(function () {
  "use strict";
  const recordings = [];
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function box(cls, ...kids) { const n=el("div",cls); n.append(...kids); return n; }
  function button(text, fn) {
    const n=el("button","",text); n.type="button"; n.onclick=fn; return n;
  }
  function frame(name, ...kids) {
    const n=el("fieldset","ga-frame"); n.append(el("legend","",name),...kids); return n;
  }
  function select(items, value, change) {
    const n=el("select");
    items.forEach(([v,t])=>{const o=el("option","",t);o.value=v;n.append(o);});
    n.value=value; n.onchange=()=>change(n.value); return n;
  }
  function slider(max, value, change, cls, label) {
    const n=el("input","ga-range "+(cls||"")); n.type="range"; n.min=0; n.max=max; n.value=value;
    n.setAttribute("aria-label",label);
    function update() {
      n.style.setProperty("--range-fill", (Number(n.value)/Number(n.max)*100)+"%");
      change(Number(n.value));
    }
    n.addEventListener("input",update);
    n.style.setProperty("--range-fill", (Number(value)/Number(max)*100)+"%");
    return n;
  }
  function fmt(sec) {
    const s=Math.max(0,Math.floor(sec||0));
    return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
  }
  function sound(root) {
    const P=window.GnuPrograms, s=P.state;
    const devices=[
      {key:"output",title:"OUTPUT · speakers/headphones", names:["Speakers","Headphones","HDMI"],
        volumeKey:"volume", muteKey:"mute", defaultKey:"soundOutputDefault"},
      {key:"microphone",title:"INPUT · microphones", names:["Built-in microphone","USB microphone"],
        volumeKey:"inputVolume",muteKey:"inputMute",defaultKey:"soundInputDefault"}
    ];
    const shell=box("ga-sound");
    shell.append(box("ga-sound-title",el("strong","","GnuChanSound"),el("span","","PipeWire audio control")));
    const panels=box("ga-sound-panels");
    const status=el("div","ga-sound-status","Browser audio controls · simulated PipeWire devices");
    function save() { P.persist(); }
    function draw() {
      panels.replaceChildren();
      devices.forEach(d=>{
        let index=Math.max(0,d.names.indexOf(s[d.key]));
        if (!s[d.defaultKey]) s[d.defaultKey]=d.names[0];
        if (s[d.volumeKey]==null) s[d.volumeKey]=75;
        const title=el("div","ga-sound-panel-title",d.title);
        const name=el("span","ga-device-name");
        const volText=el("span","ga-volume-text");
        const mute=button("",()=>{s[d.muteKey]=!s[d.muteKey];save();sync();});
        function cycle(step) {
          index=(index+step+d.names.length)%d.names.length;
          s[d.key]=d.names[index];save();sync();
        }
        const def=button("Set as default",()=>{s[d.defaultKey]=d.names[index];save();sync();});
        const volume=slider(150,s[d.volumeKey],v=>{s[d.volumeKey]=v;volText.textContent="Volume "+v+"%";save();},
          "ga-x11-slider","Volume");
        function sync() {
          name.textContent=d.names[index]+(s[d.defaultKey]===d.names[index]?"  (default)":"");
          volText.textContent="Volume "+s[d.volumeKey]+"%";
          mute.textContent=s[d.muteKey]?"Unmute":"Mute";
          mute.classList.toggle("pressed",!!s[d.muteKey]);
          def.classList.toggle("pressed",s[d.defaultKey]===d.names[index]);
          volume.value=s[d.volumeKey];
          volume.style.setProperty("--range-fill",(s[d.volumeKey]/150*100)+"%");
        }
        const panel=box("ga-sound-panel",title,
          box("ga-device-row",button("<",()=>cycle(-1)),name,button(">",()=>cycle(1)),def),
          volText,volume,box("ga-mute-row",mute,el("span","","Click the bar to set volume (0–150%).")));
        panels.append(panel);sync();
      });
    }
    const refresh=button("Refresh",()=>{draw();status.textContent="Device list refreshed · browser demo";});
    shell.append(panels,box("ga-sound-status-row",box("ga-sound-status-text",el("span","","Status"),status),refresh),
      el("div","ga-sound-hint","←/→ device • +/- volume • M mute • Tab switch I/O • R refresh"));
    root.replaceChildren(shell);draw();
  }
  function wavBlob(chunks, sourceRate, targetRate, bits) {
    let n=chunks.reduce((a,c)=>a+c.length,0);
    const samples=new Float32Array(n);
    let at=0;chunks.forEach(c=>{samples.set(c,at);at+=c.length;});
    const count=Math.floor(n*targetRate/sourceRate), bytes=bits/8;
    const buf=new ArrayBuffer(44+count*bytes), v=new DataView(buf);
    function str(p,s) {for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i));}
    str(0,"RIFF");v.setUint32(4,36+count*bytes,true);str(8,"WAVE");str(12,"fmt ");
    v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
    v.setUint32(24,targetRate,true);v.setUint32(28,targetRate*bytes,true);
    v.setUint16(32,bytes,true);v.setUint16(34,bits,true);str(36,"data");v.setUint32(40,count*bytes,true);
    for(let i=0;i<count;i++) {
      const pos=i*sourceRate/targetRate, a=Math.floor(pos), f=pos-a;
      const x=Math.max(-1,Math.min(1,(samples[a]||0)*(1-f)+(samples[a+1]||0)*f));
      const value=Math.round(x*(x<0?2**(bits-1):2**(bits-1)-1)), p=44+i*bytes;
      if(bits===16)v.setInt16(p,value,true);
      else if(bits===24){v.setUint8(p,value&255);v.setUint8(p+1,(value>>8)&255);v.setUint8(p+2,(value>>16)&255);}
      else v.setInt32(p,value,true);
    }
    return new Blob([buf],{type:"audio/wav"});
  }
  function record(root) {
    const P=window.GnuPrograms;
    const shell=box("ga-record");
    const settings=box("ga-record-grid");
    const mic=select([["default","Default microphone"]],"default",()=>{});
    const refresh=button("Refresh",refreshDevices);
    const format=select([["wav","WAV"]],"wav",()=>updateFormat());
    const rate=select([["44100","44.1 kHz"],["48000","48 kHz"],["96000","96 kHz"]],"48000",()=>{});
    const depth=select([["16","16-bit"],["24","24-bit"],["32","32-bit"]],"16",()=>{});
    const quality=select([["Standard","Standard"],["High","High"],["Best","Best"]],"High",()=>{});
    const gainLabel=el("span","ga-gain-value","100%");
    let gainValue=100, ctx=null, stream=null, gain=null, analyser=null, processor=null, monitorGain=null;
    let mode="idle", chunks=[], peaks=[], started=0, elapsed=0, raf=0, selected=-1, playing=null, playUrl="";
    let disposed=false, pending=false, monitorOn=false;
    const gainSlider=slider(200,100,v=>{gainValue=v;gainLabel.textContent=v+"%";if(gain)gain.gain.value=v/100;},"ga-gtk-slider","Microphone gain");
    const cell=(label,control)=>[el("label","",label),control];
    settings.append(...cell("Microphone",mic),refresh,
      ...cell("Format",format),...cell("Sample rate",rate),
      ...cell("PCM bit depth",depth),...cell("Encoding quality",quality),
      el("label","","Microphone gain"),box("ga-record-gain",gainSlider,gainLabel));
    const folder=el("input");folder.value="Downloads";folder.readOnly=true;
    const browse=button("Browse…",()=>{status.textContent="The browser chooses the download location when saving.";});
    const output=frame("Output",box("ga-record-row",el("span","","Save to"),folder,browse));
    const duration=el("span","ga-record-duration","00:00");
    const status=el("div","ga-record-status","Ready");
    const meter=el("div","ga-meter"), meterFill=el("i"), meterText=el("span","","0%");
    meter.append(meterFill,meterText);
    const rec=button("Record",startRecord);rec.className="ga-record-button";
    const pause=button("Pause",pauseRecord), stop=button("Stop",stopRecord);
    const monitor=button("Monitor mic",toggleMonitor);monitor.setAttribute("aria-pressed","false");
    pause.disabled=stop.disabled=true;
    const controls=frame("Controls",box("ga-record-row",rec,pause,stop,monitor,duration),
      box("ga-record-row",el("span","ga-meter-label","Input level"),meter));
    const wave=el("canvas","ga-wave");wave.width=800;wave.height=96;
    const list=box("ga-record-list");
    const audio=el("audio");audio.hidden=true;
    const play=button("Play",playSelected), rename=button("Rename",renameSelected), remove=button("Delete",deleteSelected);
    const save=button("Save",downloadSelected);
    const files=frame("Recordings",list,box("ga-record-row",play,rename,remove,save));
    shell.append(frame("Recording settings",settings),output,controls,frame("Waveform",wave),files,frame("",status),audio);
    root.replaceChildren(shell);
    function updateFormat() {
      const wav=format.value==="wav";
      depth.disabled=!wav;quality.disabled=wav;
    }
    async function refreshDevices() {
      if(!navigator.mediaDevices?.enumerateDevices) return;
      try {
        const current=mic.value;
        const ds=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="audioinput");
        mic.replaceChildren();
        const opts=ds.length?ds.map((d,i)=>[d.deviceId||"default",d.label||"Microphone "+(i+1)]):[["default","Default microphone"]];
        opts.forEach(([v,t])=>{const o=el("option","",t);o.value=v;mic.append(o);});
        if(opts.some(x=>x[0]===current))mic.value=current;
      } catch (_) {}
    }
    async function connect() {
      if(ctx && stream) return;
      if(!navigator.mediaDevices?.getUserMedia)throw Error("Microphone access requires HTTPS.");
      const obtained=await navigator.mediaDevices.getUserMedia({audio:mic.value==="default"?true:{deviceId:{exact:mic.value}}});
      if(disposed){obtained.getTracks().forEach(t=>t.stop());throw Error("Window closed");}
      stream=obtained;
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)throw Error("Web Audio is unavailable.");
      ctx=new AC(); await ctx.resume();
      gain=ctx.createGain();gain.gain.value=gainValue/100;
      analyser=ctx.createAnalyser();analyser.fftSize=1024;
      monitorGain=ctx.createGain();monitorGain.gain.value=monitorOn?1:0;
      ctx.createMediaStreamSource(stream).connect(gain);
      gain.connect(analyser);analyser.connect(monitorGain);monitorGain.connect(ctx.destination);
      processor=ctx.createScriptProcessor(4096,1,1);
      const silent=ctx.createGain();silent.gain.value=0;
      gain.connect(processor);processor.connect(silent);silent.connect(ctx.destination);
      processor.onaudioprocess=e=>{
        if(mode==="recording")chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      };
      refreshDevices(); animate();
    }
    function disconnect() {
      cancelAnimationFrame(raf);
      if(processor){processor.onaudioprocess=null;processor.disconnect();}
      stream?.getTracks().forEach(t=>t.stop());
      if(ctx)ctx.close().catch(()=>{});
      ctx=stream=gain=analyser=processor=monitorGain=null;
      meterFill.style.width="0%";meterText.textContent="0%";drawWave();
    }
    function drawWave() {
      const c=wave.getContext("2d"), w=wave.width,h=wave.height,mid=h/2;
      const colors=getComputedStyle(root);
      const bg=colors.getPropertyValue("--back").trim()||"#1a0b2e";
      const accent=colors.getPropertyValue("--accent").trim()||"#c77dff";
      c.fillStyle=bg;c.fillRect(0,0,w,h);
      c.strokeStyle=accent;c.globalAlpha=.3;c.beginPath();c.moveTo(0,mid);c.lineTo(w,mid);c.stroke();
      if(peaks.length) {
        const amps=Array.from({length:w},(_,x)=>Math.max(1,(peaks[Math.min(peaks.length-1,Math.floor(x*peaks.length/w))]||0)*h*.45));
        c.globalAlpha=.35;c.fillStyle=accent;
        amps.forEach((a,x)=>c.fillRect(x,mid-a,1,a*2));
        c.globalAlpha=1;c.lineWidth=1.5;
        [-1,1].forEach(dir=>{c.beginPath();amps.forEach((a,x)=>{const y=mid+dir*a;x?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();});
      }
      c.globalAlpha=1;
    }
    function animate() {
      if(!analyser)return;
      const data=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(data);
      let peak=0;for(const x of data)peak=Math.max(peak,Math.abs(x));
      const percent=Math.min(100,Math.round(peak*100));
      meterFill.style.width=percent+"%";meterText.textContent=percent+"%";
      if(mode==="recording" || monitorOn) {
        peaks.push(peak);if(peaks.length>800)peaks.shift();drawWave();
      }
      if(mode==="recording")duration.textContent=fmt(elapsed+(Date.now()-started)/1000);
      raf=requestAnimationFrame(animate);
    }
    function sync() {
      rec.disabled=mode!=="idle"||pending;pause.disabled=mode==="idle";stop.disabled=mode==="idle";
      pause.textContent=mode==="paused"?"Resume":"Pause";
      [mic,refresh,format,rate,depth,quality].forEach(n=>n.disabled=mode!=="idle");
      if(mode==="idle")updateFormat();
      monitor.setAttribute("aria-pressed",String(monitorOn));
    }
    async function startRecord() {
      if(pending||mode!=="idle")return;
      pending=true;sync();
      try {
        await connect();if(disposed)return;
        chunks=[];peaks=[];elapsed=0;started=Date.now();mode="recording";status.textContent="Recording";
      } catch(e){status.textContent=e.message;disconnect();}
      finally{pending=false;sync();}
    }
    function pauseRecord() {
      if(mode==="recording"){elapsed+=(Date.now()-started)/1000;mode="paused";status.textContent="Paused";}
      else if(mode==="paused"){started=Date.now();mode="recording";status.textContent="Recording";}
      sync();
    }
    function stopRecord() {
      if(mode==="idle")return;
      if(mode==="recording")elapsed+=(Date.now()-started)/1000;
      const blob=wavBlob(chunks,ctx.sampleRate,Number(rate.value),Number(depth.value));
      recordings.push({name:"Recording "+(recordings.length+1)+".wav",blob,duration:elapsed});
      selected=recordings.length-1;mode="idle";chunks=[];duration.textContent=fmt(elapsed);
      status.textContent="Recording ready";if(!monitorOn)disconnect();sync();drawList();
    }
    async function toggleMonitor() {
      monitorOn=!monitorOn;
      try {if(monitorOn)await connect();if(monitorGain)monitorGain.gain.value=monitorOn?1:0;
        if(!monitorOn&&mode==="idle")disconnect();
        status.textContent=monitorOn?"Microphone monitoring enabled · use headphones":"Ready";
      } catch(e){monitorOn=false;status.textContent=e.message;disconnect();}
      sync();
    }
    function drawList() {
      list.replaceChildren();
      recordings.forEach((r,i)=>{
        const b=button(r.name+"    "+fmt(r.duration),()=>{selected=i;drawList();});
        b.className="ga-record-item"+(i===selected?" selected":"");list.append(b);
      });
      [play,rename,remove,save].forEach(b=>b.disabled=!recordings[selected]);
      play.textContent=playing?"Stop playback":"Play";
    }
    function stopPlay() {
      audio.pause();audio.removeAttribute("src");if(playUrl)URL.revokeObjectURL(playUrl);
      playUrl="";playing=null;
    }
    function playSelected() {
      if(playing){stopPlay();drawList();return;}
      const r=recordings[selected];if(!r)return;
      playUrl=URL.createObjectURL(r.blob);audio.src=playUrl;playing=r;
      audio.play().catch(e=>{status.textContent=e.message;stopPlay();drawList();});drawList();
    }
    audio.onended=()=>{stopPlay();drawList();};
    function renameSelected() {
      const r=recordings[selected];if(!r)return;
      const name=prompt("Rename recording",r.name);
      if(name?.trim()){r.name=name.trim().replace(/[\\/]/g,"_").replace(/(?:\.wav)?$/i,".wav");drawList();}
    }
    function deleteSelected() {
      if(!recordings[selected]||!confirm("Delete recording?"))return;
      stopPlay();recordings.splice(selected,1);selected=Math.min(selected,recordings.length-1);drawList();
    }
    function downloadSelected() {
      const r=recordings[selected];if(!r)return;
      const url=URL.createObjectURL(r.blob), a=el("a");a.href=url;a.download=r.name;a.click();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    shell.addEventListener("keydown",e=>{
      if(e.target.matches("input,select,button"))return;
      if(e.code==="Space"){e.preventDefault();mode==="idle"?startRecord():pauseRecord();}
      if(e.key==="Escape")stopRecord();
    });
    P.registerCleanup(root,()=>{disposed=true;mode="idle";disconnect();stopPlay();});
    updateFormat();sync();drawList();drawWave();refreshDevices();
  }
  function player(root) {
    const shell=root.querySelector(".gn-player");if(!shell)return;
    const audio=shell.querySelector("audio");if(!audio)return;
    audio.hidden=true;audio.controls=false;
    const volume=shell.querySelector(".gn-player-volume input");
    const seek=shell.querySelector(".gn-player-seek");
    function paint(n) {n.style.setProperty("--range-fill",((+n.value-+n.min)/(+n.max-+n.min)*100)+"%");}
    [volume,seek].forEach(n=>{if(!n)return;n.classList.add("ga-range","ga-x11-slider");paint(n);n.addEventListener("input",()=>paint(n));});
    audio.addEventListener("timeupdate",()=>paint(seek));
    const bars=Array.from(shell.querySelectorAll(".gn-player-spectrum i"));
    const footer=shell.querySelector(".gn-player-footer");
    const listPanel=shell.querySelector(".gn-player-list");
    if(footer && listPanel) {
      const original=Array.from(footer.querySelectorAll("button"));
      ["ADD","REM","CLEAR"].forEach((label,i)=>{if(original[i])original[i].textContent=label;});
      const toggle=button("PL",()=>{listPanel.hidden=!listPanel.hidden;toggle.classList.toggle("gn-lit",!listPanel.hidden);});
      toggle.className="gn-lit";
      let repeat=0, shuffle=false;
      const rpt=button("R:OFF",()=>{repeat=(repeat+1)%3;rpt.textContent=["R:OFF","R:ALL","R:ONE"][repeat];rpt.classList.toggle("gn-lit",!!repeat);audio.loop=repeat===2;});
      const shf=button("SHF",()=>{shuffle=!shuffle;shf.classList.toggle("gn-lit",shuffle);});
      footer.append(toggle,rpt,shf,el("span","gn-player-hint","Space Play/Pause | N Next | P Prev | A Add"));
      audio.addEventListener("ended",e=>{
        const tracks=Array.from(shell.querySelectorAll(".playlist button"));
        if(shuffle && tracks.length>1) {
          e.stopImmediatePropagation();
          const options=tracks.filter(b=>!b.classList.contains("selected"));
          options[Math.floor(Math.random()*options.length)]?.click();
        } else if(!repeat && tracks.length && tracks[tracks.length-1].classList.contains("selected")) {
          e.stopImmediatePropagation();
        }
      },true);
      shell.addEventListener("keydown",e=>{
        if(e.target.matches("input,textarea,select,button"))return;
        const key=e.key.toLowerCase();
        const target=key===" "?shell.querySelector(".gn-player-toolbar button:nth-child(3)"):
          key==="n"?shell.querySelector(".gn-player-toolbar button:nth-child(5)"):
          key==="p"?shell.querySelector(".gn-player-toolbar button:nth-child(2)"):
          key==="a"?original[0]:key==="l"?toggle:null;
        if(target){e.preventDefault();target.click();}
      });
    }
    let ctx, analyser, gain, raf=0;
    audio.volume=Math.min(1,Number(volume?.value||75)/100);
    volume?.addEventListener("input",()=>{if(gain)gain.gain.value=Math.max(1,Number(volume.value)/100);});
    function draw() {
      if(!analyser||audio.paused)return;
      const data=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(data);
      bars.forEach((b,i)=>{const v=data[Math.floor(i*data.length/bars.length)]/255;b.style.height=Math.max(1,v*46)+"px";});
      raf=requestAnimationFrame(draw);
    }
    audio.addEventListener("play",()=>{
      try {
        if(!ctx) {
          const AC=window.AudioContext||window.webkitAudioContext;ctx=new AC();
          analyser=ctx.createAnalyser();analyser.fftSize=256;
          gain=ctx.createGain();gain.gain.value=Math.max(1,Number(volume?.value||75)/100);
          ctx.createMediaElementSource(audio).connect(gain);gain.connect(analyser);analyser.connect(ctx.destination);
        }
        ctx.resume().catch(()=>{});cancelAnimationFrame(raf);draw();
      }catch(_){}
    });
    audio.addEventListener("pause",()=>{cancelAnimationFrame(raf);bars.forEach(b=>b.style.height="1px");});
    window.GnuPrograms.registerCleanup(root,()=>{cancelAnimationFrame(raf);if(ctx)ctx.close().catch(()=>{});});
  }
  window.GnuNativeAudio={render(id,root) {
    if(id==="sound"){sound(root);return true;}
    if(id==="record"){record(root);return true;}
    return false;
  }, enhance(id,root){if(id==="player")player(root);}};
})();
