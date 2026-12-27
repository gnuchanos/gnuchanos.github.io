(function () {
  "use strict";
  const P = () => window.GnuPrograms;
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function box(cls, ...children) { const n = el("div", cls); n.append(...children); return n; }
  function button(text, action) {
    const n = el("button", "gn-system-button", text);
    n.type = "button"; n.onclick = action; return n;
  }
  function input(value, type) {
    const n = el("input", "gn-system-input"); n.type = type || "text"; n.value = value; return n;
  }
  function save() { P().persist(); }
  function desktop(root) {
    const s = P().state;
    const saved = s.desktopPanel || {};
    let draft = {
      wallpaper: s.wallpaper, path: saved.path || (s.wallpaper === "default" ? "Default" : "Uploaded wallpaper"),
      color: saved.color || "#231335", style: saved.style || "Fill",
      monitors: structuredClone(saved.monitors || [{name:"Display-1", mode:"1920x1080", x:0, y:0, rotation:"Normal", enabled:true, primary:true}])
    };
    const path = input(draft.path), file = input("", "file"), color = input(draft.color);
    file.accept = "image/*"; file.hidden = true;
    const swatch = input(draft.color, "color");
    const status = el("span", "gn-system-status", "Ready");
    const map = box("gn-desktop-map"), rows = box("gn-desktop-rows");
    const mode = button("Style: " + draft.style + " ▾", () => {
      const styles = ["Fill","Fit","Stretch","Center","Tile"];
      draft.style = styles[(styles.indexOf(draft.style)+1)%styles.length];
      mode.textContent = "Style: " + draft.style + " ▾";
      status.textContent = "Changes pending";
    });
    function dirty() { status.textContent = "Changes pending"; }
    function arrange(stack) {
      let pos=0;
      draft.monitors.forEach(m => {
        m.x=stack?0:pos; m.y=stack?pos:0;
        if (m.enabled) pos += parseInt(m.mode.split("x")[stack?1:0],10) || 1080;
      });
      draw(); dirty();
    }
    function draw() {
      map.replaceChildren(); rows.replaceChildren();
      const visible = draft.monitors.filter(m=>m.enabled);
      const minX=Math.min(0,...visible.map(m=>m.x)), minY=Math.min(0,...visible.map(m=>m.y));
      const maxX=Math.max(1,...visible.map(m=>m.x+(parseInt(m.mode)||1920)));
      const maxY=Math.max(1,...visible.map(m=>m.y+(parseInt(m.mode.split("x")[1])||1080)));
      visible.forEach(m=>{
        const tile=el("div","gn-desktop-tile",(m.primary?"* ":"")+m.name);
        tile.style.left=(100*(m.x-minX)/(maxX-minX))+"%";
        tile.style.top=(100*(m.y-minY)/(maxY-minY))+"%";
        tile.style.width=(100*(parseInt(m.mode)||1920)/(maxX-minX))+"%";
        tile.style.height=(100*(parseInt(m.mode.split("x")[1])||1080)/(maxY-minY))+"%";
        tile.onpointerdown=e=>{
          if (e.button!==0) return;
          const sx=e.clientX,sy=e.clientY,ox=m.x,oy=m.y,r=map.getBoundingClientRect();
          tile.setPointerCapture(e.pointerId);
          tile.onpointermove=ev=>{
            m.x=Math.round((ox+(ev.clientX-sx)*(maxX-minX)/r.width)/10)*10;
            m.y=Math.round((oy+(ev.clientY-sy)*(maxY-minY)/r.height)/10)*10;
            tile.style.transform="translate("+(ev.clientX-sx)+"px,"+(ev.clientY-sy)+"px)";
            dirty();
          };
          tile.onpointerup=()=>{tile.onpointermove=null;tile.onpointerup=null;draw();};
          tile.onpointercancel=()=>{tile.onpointermove=null;draw();};
        };
        map.append(tile);
      });
      rows.append(el("strong","", "Connected monitors ("+draft.monitors.length+")"));
      draft.monitors.forEach(m=>{
        const enabled=button(m.enabled?"[x] Enabled":"[ ] Disabled",()=>{
          if (m.primary && m.enabled) return;
          m.enabled=!m.enabled; draw(); dirty();
        });
        const resolution=button("Mode: "+m.mode,()=>{
          const modes=["1920x1080","2560x1440","1366x768","1280x720","3840x2160"];
          m.mode=modes[(modes.indexOf(m.mode)+1)%modes.length];draw();dirty();
        });
        const rotation=button(m.rotation,()=>{
          const modes=["Normal","Left","Inverted","Right"];
          m.rotation=modes[(modes.indexOf(m.rotation)+1)%modes.length];draw();dirty();
        });
        rows.append(box("gn-desktop-row",enabled,el("span","",m.name),resolution,
          el("span","","X "+m.x+"  Y "+m.y),rotation,button(m.primary?"* Primary":"Primary",()=>{
            if(!m.enabled)return;draft.monitors.forEach(x=>x.primary=x===m);draw();dirty();
          })));
      });
    }
    path.oninput=()=>{draft.path=path.value;dirty();};
    color.oninput=()=>{draft.color=color.value;swatch.value=/^#[0-9a-f]{6}$/i.test(color.value)?color.value:swatch.value;dirty();};
    swatch.oninput=()=>{color.value=swatch.value;draft.color=swatch.value;dirty();};
    file.onchange=()=>{
      const f=file.files[0]; if(!f)return;
      const reader=new FileReader();
      reader.onload=()=>{draft.wallpaper=String(reader.result);draft.path=f.name;path.value=f.name;dirty();};
      reader.readAsDataURL(f);
    };
    const wallpaper=box("gn-desktop-options",
      el("span","gn-system-muted","Wallpaper path"),
      box("gn-system-line",path,button("Browse",()=>file.click()),button("Default",()=>{
        draft.wallpaper="default";draft.path="Default";path.value=draft.path;dirty();
      }),button("Clear",()=>{draft.wallpaper="";draft.path="";path.value="";dirty();})),
      el("span","gn-system-muted","Background color"),
      box("gn-system-line",color,swatch,button("Color ▾",()=>swatch.click()),mode,
        button("Side by side",()=>arrange(false)),button("Stack down",()=>arrange(true))));
    function apply() {
      if (!/^#[0-9a-f]{6}$/i.test(draft.color)) { status.textContent="Invalid background color";return; }
      s.wallpaper=draft.wallpaper; s.desktopPanel=structuredClone(draft); save();
      window.GnuDesktop.wallpaper();
      const wall=document.getElementById("wall");
      if(wall) {
        wall.style.backgroundColor=draft.color;
        wall.style.backgroundSize=({Fill:"cover",Fit:"contain",Stretch:"100% 100%",Center:"auto",Tile:"auto"})[draft.style];
        wall.style.backgroundRepeat=draft.style==="Tile"?"repeat":"no-repeat";
        if(draft.wallpaper==="")wall.style.backgroundImage="none";
      }
      status.textContent="Settings saved";
    }
    const refresh=button("Refresh",()=>{status.textContent="Browser display configuration refreshed";draw();});
    root.replaceChildren(box("gn-system gn-desktop",
      box("gn-desktop-head",el("strong","","GnuChan Desktop"),el("span","gn-system-muted","v1"),refresh),
      wallpaper,file,box("gn-desktop-layout",el("span","gn-system-muted","Drag screens to position; primary display is marked with *."),map,rows),
      box("gn-system-footer",status,button("Apply and save",apply))));
    draw();
  }
  function bluetooth(root) {
    const s=P().state;
    const devices=["GnuChan Headphones","Wireless Keyboard","Bluetooth Mouse"];
    let selected=0;
    const trusted=new Set(), connected=new Set();
    const body=el("tbody"), status=el("span","gn-system-muted","Controller ready");
    const controller=button("",()=>{s.bluetooth=!s.bluetooth;save();draw();status.textContent=s.bluetooth?"Controller enabled":"Controller disabled";});
    const table=el("table","gn-bt-table"), header=el("thead"), tr=el("tr");
    ["Address","Device","Paired"].forEach(t=>tr.append(el("th","",t)));
    header.append(tr);table.append(header,body);
    function draw() {
      controller.textContent=s.bluetooth?"Controller enabled":"Controller disabled";
      body.replaceChildren();
      devices.forEach((n,i)=>{
        const row=el("tr",i===selected?"selected":"");
        ["02:00:00:00:00:0"+(i+1),n,s.paired.includes(n)?"Yes":"No"].forEach(t=>row.append(el("td","",t)));
        row.onclick=()=>{selected=i;draw();};body.append(row);
      });
    }
    function action(name) {
      if(name==="Refresh") {draw();status.textContent="Device list refreshed";return;}
      if(!s.bluetooth) {status.textContent="Enable Bluetooth first";return;}
      const n=devices[selected]; if(!n && name!=="Scan"){status.textContent="No device selected";return;}
      if(name==="Scan") status.textContent="Scan complete";
      if(name==="Inspect") status.textContent=n+" | Paired: "+(s.paired.includes(n)?"Yes":"No")+" | Connected: "+(connected.has(n)?"Yes":"No")+" | Trusted: "+(trusted.has(n)?"Yes":"No");
      if(name==="Pair") {if(!s.paired.includes(n))s.paired.push(n);status.textContent="Paired "+n;}
      if(name==="Trust") {trusted.add(n);status.textContent="Trusted "+n;}
      if(name==="Connect") {if(s.paired.includes(n)){connected.add(n);status.textContent="Connected "+n;}else status.textContent="Pair first";}
      if(name==="Disconnect") {connected.delete(n);status.textContent="Disconnected "+n;}
      if(name==="Remove") {s.paired=s.paired.filter(x=>x!==n);connected.delete(n);trusted.delete(n);status.textContent="Removed "+n;}
      save();draw();
    }
    const actions=box("gn-bt-actions");
    ["Refresh","Scan","Inspect","Pair","Trust","Connect","Disconnect","Remove"].forEach(n=>actions.append(button(n,()=>action(n))));
    root.replaceChildren(box("gn-system gn-bt",
      box("gn-bt-head",el("strong","","Bluetooth devices"),controller),
      box("gn-bt-list",table),box("gn-bt-footer",actions,status)));
    draw();
  }
  function software(root) {
    const p=P(), s=p.state, categories=["All packages","Installed","Updates","GnuChan programs","System","Internet","Graphics","Multimedia","Development","Education","Science","Games","Fonts"];
    let view=categories[0], source="APT", selected=null;
    const queue=[], sidebar=box("gn-sw-side"), list=box("gn-sw-list"), detail=box("gn-sw-detail");
    const search=input("","search");search.placeholder="Search...";
    const heading=el("strong","", "GnuChan Software Center - All packages");
    const sourceButton=button("Source: APT ▾",()=>{
      source=source==="APT"?"Flatpak":"APT";sourceButton.textContent="Source: "+source+" ▾";
      selected=null;draw();
    });
    const status=el("span","gn-system-muted","Demo package catalog");
    const queueButton=button("Run queue (0)",()=>{
      if(!queue.length)return;
      queue.splice(0).forEach(a=>{
        if(a.install&&!s.packages.includes(a.name))s.packages.push(a.name);
        if(!a.install)s.packages=s.packages.filter(n=>n!==a.name);
      });
      save();status.textContent="Queue completed";selected=null;draw();
    });
    const queueButtonAdd=button("Queue action",()=>{
      if(!selected)return;
      const name=selected.name;
      const i=queue.findIndex(a=>a.name===name);
      if(i>=0)queue.splice(i,1);
      queue.push({name,install:!s.packages.includes(name)});draw();
    });
    const update=button("Check & update",()=>{status.textContent="Demo catalog is up to date";});
    function items() {
      return p.apps.filter(a=>{
        if(!a.name.toLowerCase().includes(search.value.toLowerCase()))return false;
        if(view==="Installed")return s.packages.includes(a.name);
        if(view==="Updates")return false;
        if(view==="GnuChan programs")return true;
        if(view==="All packages")return true;
        return a.category===view || (view==="Development"&&a.category==="Development");
      });
    }
    function draw() {
      heading.textContent="GnuChan Software Center - "+view;
      sidebar.replaceChildren();
      categories.forEach(v=>{
        const b=button(v,()=>{view=v;selected=null;draw();});
        b.classList.toggle("selected",v===view);sidebar.append(b);
      });
      const visible=items();
      list.replaceChildren();
      if(!visible.length)list.append(el("p","gn-system-muted","No packages found."));
      visible.forEach(a=>{
        const installed=s.packages.includes(a.name);
        const row=box("gn-sw-row",el("i",installed?"installed":""),el("span","gn-sw-marker","[G]"),
          el("span","gn-sw-name",a.name),el("span","gn-system-muted",installed?"Installed":"Available"));
        row.classList.toggle("selected",selected===a);
        row.tabIndex=0;row.onclick=()=>{selected=a;draw();};
        row.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();row.click();}};
        row.ondblclick=()=>{selected=a;draw();queueButtonAdd.click();};
        list.append(row);
      });
      detail.replaceChildren();
      if(selected) {
        detail.append(el("strong","",selected.name),
          el("span","gn-system-muted","Source: "+source+"    Version: demo"),
          el("span","gn-system-muted","Application type: Graphical application"),
          el("span","",selected.category||"GnuChan"),
          button("Back to package list",()=>{selected=null;draw();}));
      }
      detail.hidden=!selected;list.hidden=!!selected;
      queueButtonAdd.disabled=!selected;
      queueButtonAdd.textContent=selected&&s.packages.includes(selected.name)?"Queue removal":"Queue action";
      queueButton.textContent="Run queue ("+queue.length+")";queueButton.disabled=!queue.length;
    }
    search.oninput=()=>{selected=null;draw();};
    root.replaceChildren(box("gn-system gn-sw",
      box("gn-sw-header",heading,sourceButton,search),box("gn-sw-body",sidebar,box("gn-sw-content",list,detail)),
      box("gn-sw-footer",box("gn-system-line",queueButtonAdd,queueButton,update),status)));
    draw();
  }
  window.GnuNativeSystem = {render(id,root) {
    if(id==="software") {software(root);return true;}
    if(id==="desktop") {desktop(root);return true;}
    if(id==="bluetooth") {bluetooth(root);return true;}
    return false;
  }};
})();
