/* Layouts follow the corresponding native drawing/widget code.
   Image Viewer: main.cpp; Player: main.c; Disk Manager: main.c;
   Wi-Fi and Network Manager: *_draw.c; Welcome: main.c. */
(function () {
  "use strict";
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function button(text, action, cls) {
    const n = el("button", cls, text);
    n.type = "button";
    n.onclick = action;
    return n;
  }
  function box(cls, ...children) {
    const n = el("div", cls);
    n.append(...children);
    return n;
  }
  function findButton(root, text) {
    return Array.from(root.querySelectorAll("button")).find(b => b.textContent.trim() === text);
  }
  function invoke(root, text) {
    const b = findButton(root, text);
    if (b) b.click();
  }
  function group(name, ...children) {
    const n = el("fieldset", "gn-group");
    n.append(el("legend", "", name), ...children);
    return n;
  }
  function imageViewer(root) {
    const old = root.querySelector(".pane");
    if (!old) return;
    const menu = old.querySelector(".program-menu");
    const canvas = old.querySelector("canvas");
    const status = old.querySelector(".sub");
    const file = old.querySelector('input[type=file]');
    const source = old.cloneNode(false);
    // Keep the real controls and their handlers, including the menu actions.
    const actions = document.createElement("div");
    actions.hidden = true;
    const originalButtons = Array.from(old.querySelectorAll(".tools button, .program-menu-list button"));
    originalButtons.forEach(b => {
      const proxy = button("", () => b.click());
      proxy.dataset.action = b.textContent.trim();
      actions.append(proxy);
    });
    const toolbox = el("aside", "gn-image-tools");
    toolbox.append(el("div", "gn-dock-heading", "TOOLBOX"));
    const sections = [
      ["File", ["Open","Folder","Save As","Rename","Delete"]],
      ["Navigate", ["Prev","Next","Slideshow"]],
      ["View", ["Zoom +","Zoom -","Fit","Info","Fullscreen"]],
      ["Transform", ["Rotate L","Rotate R","Flip H","Flip V","Crop","Remove BG","Pick BG"]],
      ["Share / Output", ["Copy","Wallpaper"]]
    ];
    const aliases = {"Rotate R":"Rotate", "Flip H":"Flip", "Fullscreen":"Fullscreen"};
    sections.forEach(([name, items]) => {
      const grid = box("gn-tool-grid");
      items.forEach(label => {
        const b = button(label, () => {
          const action = aliases[label] || label;
          const match = originalButtons.find(x => x.textContent.trim() === action ||
            x.textContent.trim().startsWith(action + "  "));
          if (label === "Info") { dock.hidden = !dock.hidden; return; }
          if (label === "Fullscreen") { canvas.requestFullscreen?.(); return; }
          if (label === "Zoom -") { canvas.style.objectFit = "contain"; return; }
          if (label === "Rotate L") { for (let i=0;i<3;i++) invoke(old, "Rotate"); return; }
          if (match) match.click();
        });
        b.disabled = !["Open","Save As","Rotate R","Rotate L","Flip H","Fit","Info","Fullscreen","Zoom +","Zoom -"].includes(label);
        grid.append(b);
      });
      toolbox.append(group(name, grid));
    });
    const dock = el("aside", "gn-image-dock");
    const info = el("div", "gn-image-info", "No image loaded.\n\nOpen an image to see metadata.");
    dock.append(el("div", "gn-dock-heading", "PANELS"),
      group("Image Info", info),
      el("p", "gn-image-hint", "Tip: drag & drop an image onto the canvas. Press i to toggle this panel."));
    const stage = box("gn-image-stage", canvas);
    const body = box("gn-image-body", toolbox, stage, dock);
    status.className = "gn-image-status";
    const shell = box("gn-image-viewer", menu, body, status, file);
    root.replaceChildren(shell);
    const observer = new MutationObserver(() => {
      if (canvas.width > 300 || canvas.height > 150) info.textContent = status.textContent;
    });
    observer.observe(status, {childList:true, characterData:true, subtree:true});
    observer.observe(canvas, {attributes:true, attributeFilter:["width","height"]});
    shell.addEventListener("keydown", e => { if (e.key.toLowerCase() === "i" && !e.ctrlKey) dock.hidden = !dock.hidden; });
    // old remains referenced by the original action handlers.
  }
  function ledTime(text) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 112 25");
    svg.setAttribute("aria-label", text);
    const segments = [
      "3,1 15,1 17,3 14,5 4,5 1,3", "16,4 18,6 18,11 16,13 14,11 14,6",
      "16,13 18,15 18,21 16,23 14,20 14,15", "3,21 14,21 16,23 14,25 3,25 1,23",
      "1,14 4,16 4,20 2,23 0,20 0,16", "1,4 4,6 4,11 2,13 0,11 0,6",
      "3,11 14,11 16,13 14,15 3,15 1,13"
    ];
    const digits = ["abcdef","bc","abdeg","abcdg","bcfg","acdfg","acdefg","abc","abcdefg","abcdfg"];
    let x = 0;
    for (const ch of text) {
      if (ch === ":") {
        [8,17].forEach(y => {
          const r = document.createElementNS(ns,"rect");
          r.setAttribute("x",x+1); r.setAttribute("y",y); r.setAttribute("width",3); r.setAttribute("height",3); svg.append(r);
        });
        x += 7;
      } else {
        const on = digits[Number(ch)] || "";
        segments.forEach((points,i) => {
          const p = document.createElementNS(ns,"polygon");
          p.setAttribute("points",points);
          p.setAttribute("transform","translate("+x+",0)");
          p.setAttribute("opacity",on.includes("abcdefg"[i]) ? "1" : ".12");
          svg.append(p);
        });
        x += 22;
      }
    }
    svg.setAttribute("viewBox","0 0 "+Math.max(x,1)+" 26");
    return svg;
  }
  function player(root) {
    const old = root.querySelector(".pane");
    if (!old) return;
    const audio = old.querySelector("audio"), file = old.querySelector('input[type=file]');
    const playlist = old.querySelector(".playlist");
    const buttons = Array.from(old.querySelectorAll("button"));
    const get = label => buttons.find(b => b.textContent.trim() === label);
    const toolbar = box("gn-player-toolbar");
    [["OPEN","Add files"],["PREV","◀◀"],["PLAY","Play / Pause"],["STOP","Stop"],["NEXT","▶▶"],["LIST",null]].forEach(([label,key]) => {
      const b = button(label, () => {
        if (key) get(key)?.click();
        else { listPanel.hidden = !listPanel.hidden; b.classList.toggle("gn-lit", !listPanel.hidden); }
      });
      toolbar.append(b);
    });
    const vol = el("input"); vol.type = "range"; vol.min = 0; vol.max = 150; vol.value = 75;
    const volText = el("span", "", "VOL 75%");
    vol.oninput = () => { volText.textContent = "VOL "+vol.value+"%"; audio.volume = Math.min(1, Number(vol.value)/100); };
    toolbar.append(box("gn-player-volume", volText, vol));
    const clock = box("gn-led-clock", ledTime("00:00"), el("small","","STOP"));
    const spectrum = box("gn-player-spectrum");
    for (let i=0;i<20;i++) spectrum.append(el("i"));
    const state = el("span","gn-player-state","STOPPED");
    const head = box("gn-player-head", el("span","","NOW PLAYING"), state);
    const ticker = el("div","gn-player-ticker","No track loaded - press A or Add");
    const seek = el("input","gn-player-seek"); seek.type="range"; seek.min=0; seek.max=100; seek.value=0;
    const details = box("gn-player-details", el("span","","NO FILE"), el("span","","00:00 / 00:00"));
    const main = box("gn-player-main", head, box("gn-player-info",clock,spectrum), ticker, seek, details);
    const listPanel = box("gn-player-list", box("gn-player-head",el("span","","PLAYLIST"),el("span","gn-track-count","0 tracks")),
      box("gn-player-columns",el("span","","Track"),el("span","","Length")), playlist);
    const footer = box("gn-player-footer", get("Add files"), get("Remove"), get("Clear"));
    function fmt(t) {
      const s=Math.floor(Number.isFinite(t)?t:0);
      return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");
    }
    function update() {
      const playing = !audio.paused;
      const loaded = !!audio.getAttribute("src");
      const status = playing ? "PLAYING" : loaded ? "PAUSED" : "STOPPED";
      state.textContent = status;
      toolbar.children[2].textContent = playing ? "PAUSE" : "PLAY";
      toolbar.children[2].classList.toggle("gn-lit",playing);
      clock.replaceChildren(ledTime(fmt(audio.currentTime)), el("small","",playing?"PLAY":loaded?"PAUSE":"STOP"));
      ticker.textContent = playlist.querySelector(".selected")?.textContent || "No track loaded - press A or Add";
      const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
      details.lastChild.textContent = fmt(audio.currentTime)+" / "+fmt(duration);
      seek.value = duration ? audio.currentTime/duration*100 : 0;
      listPanel.querySelector(".gn-track-count").textContent = playlist.children.length+" tracks";
    }
    ["play","pause","timeupdate","loadedmetadata","ended","emptied"].forEach(e => audio.addEventListener(e,update));
    seek.oninput = () => { if (Number.isFinite(audio.duration)) audio.currentTime = audio.duration*seek.value/100; };
    const observer = new MutationObserver(update);
    observer.observe(playlist,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
    const shell = box("gn-player", toolbar, main, listPanel, footer, audio, file);
    root.replaceChildren(shell);
    update();
  }
  function disk(root) {
    const old = root.querySelector(".pane");
    if (!old) return;
    const list = old.querySelector(".box"), actions = old.querySelector(".side");
    const title = old.querySelector("h1");
    const header = box("gn-disk-header",title,el("span","",""));
    const card = box("gn-disk-card",el("div","gn-disk-selection"),el("small","","Format settings apply only to new ext4 filesystems."));
    const shell = box("gn-disk",header,card,box("gn-disk-content",list,actions),el("footer","gn-disk-status","Virtual block devices"));
    list.className="gn-disk-list"; actions.className="gn-disk-actions";
    const state = window.GnuPrograms.state;
    function sync() {
      const selected = list.querySelector("tr.selected");
      const index = selected ? Array.from(selected.parentNode.children).indexOf(selected) : 0;
      const d = state.disks[index];
      header.lastChild.textContent = state.disks.length+" device(s)";
      card.firstChild.textContent = d ? ["/dev/"+d.name,d.size+" GiB","partition",d.fs,d.mount||"not mounted"].join("   |   ") : "No device selected. Choose a disk or partition from the list below.";
    }
    const observer = new MutationObserver(sync);
    observer.observe(list,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
    root.replaceChildren(shell); sync();
  }
  function radio(root, kind) {
    const old = root.querySelector(".pane");
    if (!old) return;
    const isWifi = kind === "wifi";
    const list = old.querySelector(".box");
    const oldButtons = Array.from(old.querySelectorAll(".tools button"));
    const find = label => oldButtons.find(b=>b.textContent.trim()===label);
    const state = window.GnuPrograms.state;
    const title = isWifi ? "GnuChan Wi-Fi" : "GnuChan Network Manager";
    const summary = el("span","gn-radio-summary");
    const header = box("gn-radio-header",el("span","gn-radio-mark",isWifi?"♜":"◇"),el("strong","",title),summary);
    const rows = box("gn-radio-rows");
    const actions = box("gn-radio-actions");
    const status = el("div","gn-radio-status","");
    const help = el("div","gn-radio-help",isWifi ? "↑/↓ Select    Enter Connect    Esc Close" : "↑/↓ Select    Enter Up/Down    Esc Close");
    let selected = 0;
    function draw() {
      rows.replaceChildren();
      const trs = Array.from(list.querySelectorAll("tbody tr"));
      trs.forEach((tr,i) => {
        const cells = Array.from(tr.cells).map(c=>c.textContent);
        const row = button("", () => { tr.click(); selected=i; draw(); }, "gn-radio-row"+(selected===i?" current":""));
        row.append(el("span","gn-radio-symbol",isWifi ? "▂▃▅" : (i===0?"▣":"◉")),el("span","gn-radio-name",cells[0]));
        if (isWifi) {
          if (cells[2] !== "Open") row.append(el("span","gn-radio-lock","▣"));
          if (cells[3]) row.append(el("span","gn-radio-connected",cells[3].toLowerCase()));
        } else {
          row.append(el("span","gn-radio-connected",cells[2] === "UP" ? "up" : "down"));
          row.append(el("span","gn-radio-summary",cells[1]));
        }
        rows.append(row);
      });
      if (!trs.length) rows.append(el("p","gn-radio-empty",isWifi?"No networks found; press Rescan":"No interfaces found"));
      summary.textContent = isWifi ? (state.ssid ? "connected: "+state.ssid : state.wifi?"not connected":"wifi is off") : "2 interfaces, "+[state.ethernet,state.wifi].filter(Boolean).length+" connected";
      status.textContent = isWifi ? (state.wifi ? "Wi-Fi enabled" : "Wi-Fi disabled") : "Select an interface to change its state";
    }
    if (isWifi) {
      ["Connect","Forget","Rescan","Restart"].forEach(label=>actions.append(button(label,()=>{find(label)?.click();draw();})));
      const toggle = button("Wi-Fi on/off",()=>{ const c=old.querySelector('input[type=checkbox]'); c.checked=!c.checked; c.dispatchEvent(new Event("change")); draw(); });
      status.append(toggle);
    } else {
      actions.append(button("Up/Down",()=>{
        const key=selected===0?"ethernet":"wifi";
        state[key]=!state[key]; window.GnuPrograms.persist();
        const checks=old.querySelectorAll('input[type=checkbox]');
        if(checks[selected]) checks[selected].checked=state[key];
        find("Apply")?.parentElement; // Refresh native list through the existing change handler.
        checks[selected]?.dispatchEvent(new Event("change")); draw();
      }),button("Open Wi-Fi",()=>window.GnuDesktop.open("wifi")),
      button("DPI Settings",()=>{find("DPI settings")?.click();}),button("Refresh",draw));
    }
    const shell = box("gn-radio",header,rows,status,actions,help);
    const observer = new MutationObserver(draw);
    observer.observe(list,{childList:true,subtree:true});
    shell.onkeydown = e => {
      if (e.key==="ArrowDown" || e.key==="ArrowUp") {
        e.preventDefault(); const n=rows.querySelectorAll(".gn-radio-row").length;
        selected=Math.max(0,Math.min(n-1,selected+(e.key==="ArrowDown"?1:-1)));
        list.querySelectorAll("tbody tr")[selected]?.click(); draw(); rows.children[selected]?.focus();
      }
    };
    root.replaceChildren(shell); draw();
  }
  function welcome(root) {
    const P = window.GnuPrograms;
    const names = ["Welcome","Your desktop","Programs and tools","Settings and system"];
    const descriptions = ["Welcome to GnuChan","The parts of the desktop you see and use every day.","Applications for files, images, audio, and system tasks.","Audio, network, Bluetooth, and system preferences."];
    const subtitle = el("div","gn-welcome-sub");
    const tabs = box("gn-welcome-tabs"), content = box("gn-welcome-content");
    let current=0;
    const groups = [
      [],
      ["desktop","wm","dock","files","runner"],
      ["browser","files","images","text","player","video","videoedit","term","gcl","software"],
      ["settings","sound","network","wifi","bluetooth","disk","notifications"]
    ];
    function draw() {
      subtitle.textContent=descriptions[current];
      tabs.replaceChildren(...names.map((n,i)=>button(n,()=>{current=i;draw();},i===current?"current":"")));
      content.replaceChildren();
      if (!current) {
        const card = box("gn-welcome-card",el("strong","","Your GnuChan desktop is ready"),
          el("p","","Explore the programs and tools included with GnuChan. Select a tab to learn what each one does and where its preferences are managed."),
          el("p","","Use the mouse wheel or Page Up / Page Down to scroll."),
          el("p","","Open GnuChan Settings below to change desktop and system preferences."),
          el("b","","GnuChan programs and components"));
        content.append(card);
      } else groups[current].forEach(id=>{
        const app=P.apps.find(a=>a.id===id);
        if(!app) return;
        const card=box("gn-welcome-card",el("strong","",app.name),
          el("p","",app.category),button("Open "+app.name,()=>window.GnuDesktop.open(id)));
        content.append(card);
      });
      content.scrollTop=0;
    }
    const shell = box("gn-welcome",box("gn-welcome-header",el("strong","","Welcome to GnuChan"),subtitle),
      tabs,content,box("gn-welcome-footer",el("span","","Scroll with the mouse wheel or Page Up / Page Down"),
        button("Open GnuChan Settings",()=>window.GnuDesktop.open("settings")),button("Done",()=>window.GnuDesktop.closeRoot(root))));
    root.replaceChildren(shell); draw();
  }
  function runner(root) {
    const P=window.GnuPrograms;
    const query=el("input","gn-runner-query"); query.placeholder="Search applications…";
    const list=box("gn-runner-list");
    let selected=0, results=[];
    function draw() {
      const q=query.value.toLowerCase();
      results=P.apps.filter(a=>a.id!=="runner" && a.name.toLowerCase().includes(q));
      selected=Math.max(0,Math.min(selected,results.length-1));
      list.replaceChildren(...results.map((a,i)=>{
        const b=button("",()=>{window.GnuDesktop.open(a.id);window.GnuDesktop.closeRoot(root);},"gn-runner-row"+(i===selected?" current":""));
        b.append(el("strong","",a.name),el("span","",a.category)); return b;
      }));
      if (!results.length) list.append(el("p","","No matching applications"));
    }
    query.oninput=()=>{selected=0;draw();};
    const shell=box("gn-runner",box("gn-runner-bar",query),list,el("footer","","Enter to launch · Esc to close"));
    shell.onkeydown=e=>{
      if(e.key==="ArrowDown" || e.key==="ArrowUp") {
        e.preventDefault(); selected+=e.key==="ArrowDown"?1:-1;draw();list.children[selected]?.scrollIntoView({block:"nearest"});
      } else if(e.key==="Enter" && results[selected]) {window.GnuDesktop.open(results[selected].id);window.GnuDesktop.closeRoot(root);}
      else if(e.key==="Escape") window.GnuDesktop.closeRoot(root);
    };
    root.replaceChildren(shell);draw();query.focus();
  }
  function screenshot(root) {
    const old=root.querySelector(".pane");
    if(!old) return;
    const canvas=old.querySelector("canvas"), status=old.querySelector(".sub");
    const cap=findButton(old,"Capture"), save=findButton(old,"Save");
    const modes=box("gn-shot-modes");
    let mode="Screen";
    ["Screen","Window","Area"].forEach(n=>{
      const b=button(n,()=>{mode=n;modes.querySelectorAll("button").forEach(x=>x.classList.toggle("current",x===b));},n===mode?"current":"");
      modes.append(b);
    });
    const shell=box("gn-shot",box("gn-shot-head",el("strong","","GnuChan ScreenShoot")),
      group("Capture mode",modes),box("gn-shot-preview",canvas),status,box("gn-shot-footer",cap,save,button("Cancel",()=>window.GnuDesktop.closeRoot(root))));
    root.replaceChildren(shell);
  }
  const layouts = {images:imageViewer, player, disk, wifi:r=>radio(r,"wifi"), network:r=>radio(r,"network"),
    welcome, runner, screenshot};
  window.GnuNativeLayouts = {apply(id,root) { if(layouts[id]) layouts[id](root); }};
})();
