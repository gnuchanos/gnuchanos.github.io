(function () {
  "use strict";
  function el(tag, cls, text) {
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text!=null)n.textContent=text;
    return n;
  }
  function box(cls,...children) {const n=el("div",cls);n.append(...children);return n;}
  function button(text,action) {const b=el("button","gn-work-button",text);b.type="button";b.onclick=action;return b;}
  function textEditor(root) {
    const p=root.querySelector(".pane"),area=p?.querySelector("textarea"),status=p?.querySelector(".sub");
    if(!area||!status)return;
    const actions=Array.from(p.querySelectorAll("button"));
    const name=p.querySelector(".tools input");
    const gutter=el("pre","gn-te-gutter"), scroll=box("gn-te-scroll",gutter,area);
    const bar=box("gn-te-status",status);
    const menu=el("div","gn-te-menu");menu.hidden=true;
    function update() {
      const lines=area.value.split("\n");
      const before=area.value.slice(0,area.selectionStart).split("\n");
      gutter.textContent=lines.map((_,i)=>i+1).join("\n");
      status.textContent=(name.value||"untitled.txt")+"  Ln "+before.length+"/"+lines.length+" Col "+(before[before.length-1].length+1);
    }
    function run(key) {
      menu.hidden=true;
      const b=actions.find(x=>x.textContent===key);
      if(b){b.click();update();area.focus();return;}
      if(key==="Find"||key==="Replace") {
        const q=prompt("Find text");if(!q)return;
        const i=area.value.indexOf(q,area.selectionEnd);
        const at=i<0?area.value.indexOf(q):i;
        if(at<0){status.textContent="Text not found";return;}
        if(key==="Replace") {
          const replacement=prompt("Replace with","");if(replacement==null)return;
          area.setRangeText(replacement,at,at+q.length,"end");area.dispatchEvent(new Event("input"));
        } else area.setSelectionRange(at,at+q.length);
        area.focus();update();
      }
      if(key==="Go to line") {
        const line=Number(prompt("Line number"));const lines=area.value.split("\n");
        if(line>=1&&line<=lines.length){const at=lines.slice(0,line-1).join("\n").length+(line>1?1:0);area.setSelectionRange(at,at);area.focus();update();}
      }
    }
    ["New","Open","Save","Save As","Find","Replace","Go to line"].forEach(k=>menu.append(button(k,()=>run(k))));
    const menuButton=button("Editor actions ▾",()=>{menu.hidden=!menu.hidden;});
    bar.append(menuButton,menu);
    area.addEventListener("input",update);area.addEventListener("click",update);area.addEventListener("keyup",update);
    area.addEventListener("scroll",()=>{gutter.scrollTop=area.scrollTop;});
    area.addEventListener("keydown",e=>{
      if(!e.ctrlKey)return;
      const k=({f:"Find",h:"Replace",g:"Go to line",o:"Open",n:"New"})[e.key.toLowerCase()];
      if(k){e.preventDefault();run(k);}
    });
    root.replaceChildren(box("gn-text-editor",scroll,bar));update();
  }
  function terminal(root) {
    const p=root.querySelector(".pane"),out=p?.querySelector("pre"),line=p?.querySelector(".line");
    if(!out||!line)return;
    const shell=box("gn-terminal",out,line);
    root.replaceChildren(shell);
    const input=line.querySelector("input");
    if(input){input.setAttribute("aria-label","Terminal command");shell.onclick=e=>{if(!window.getSelection()?.toString()&&e.target!==input)input.focus();};}
  }
  function fetchView(root) {
    const colors=["#1a0b2e","#32143f","#32143f","#7b2cbf","#7b2cbf","#a855f7","#c77dff","#9d7bba"];
    const sw=box("gn-fetch-swatches");
    colors.forEach(c=>{const n=el("i");n.style.background=c;sw.append(n);});
    const img=el("img","gn-fetch-logo");img.src="./assets/gnuchan-fetch-logo.png";img.alt="GnuChanOS";
    const fields=[["User","gnuchanos"],["Host","gnuchanos"],["OS","GnuChanOS"],["Session","Web demo"],["Terminal","GnuChanTerm"],["WM","GnuChanWM"],["DM","GnuChanDM"],["Theme","GnuChan"],["CPU","Browser environment"],["Memory","Browser environment"]];
    const info=box("gn-fetch-info",el("strong","","gnuchanos@gnuchanos"),sw,el("br"));
    fields.forEach(([k,v])=>{const line=box("gn-fetch-line",el("span","",k),el("span","",": "+v));info.append(line);});
    root.replaceChildren(box("gn-fetch",img,info));
  }
  function browser(root) {
    const p=root.querySelector(".pane");if(!p)return;
    p.classList.add("gn-browser");
    const toolbar=p.querySelector(".tools");
    if(toolbar) {
      const home=Array.from(toolbar.querySelectorAll("button")).find(b=>b.textContent==="Home");
      if(home){home.textContent="⌂";home.title="Home";}
      const go=Array.from(toolbar.querySelectorAll("button")).find(b=>b.textContent==="Go");
      if(go){go.hidden=true;}
      const address=toolbar.querySelector("input");
      if(address)address.placeholder="Search DuckDuckGo or type an address";
    }
  }
  function top(root) {
    const p=root.querySelector(".pane");if(!p)return;
    const s=window.GnuPrograms.state;
    const header=box("gn-top-heading",el("span","","GnuChanTop"),el("span","","[↑↓] move   [< >] sort   [k] kill   [q] quit"));
    const cpu=box("gn-top-panel",el("strong","","CPU")),gpu=box("gn-top-panel",el("strong","","GPU"));
    const count=Math.max(1,Math.min(8,navigator.hardwareConcurrency||1));
    for(let i=0;i<count;i++)cpu.append(box("gn-top-meter",el("span","","C"+i),el("i")));
    cpu.append(box("gn-top-meter",el("span","","Tot"),el("i")));
    gpu.append(el("span","gn-system-muted","GPU metrics unavailable in browser"));
    const mem=box("gn-top-panel",el("strong","","MEM"),el("span","","Browser memory metrics unavailable"));
    const list=p.querySelector(".box"),kill=Array.from(p.querySelectorAll("button")).find(b=>b.textContent==="End process");
    const status=el("div","gn-top-status","Demo process monitor");
    if(kill)kill.textContent="Kill selected";
    const proc=box("gn-top-panel gn-top-process",el("strong","","Processes"),list,kill);
    root.replaceChildren(box("gn-top",header,box("gn-top-pair",cpu,gpu),mem,proc,status));
  }
  window.GnuNativeWorkspace={apply(id,root){
    if(id==="text")textEditor(root);
    if(id==="term")terminal(root);
    if(id==="fetch")fetchView(root);
    if(id==="browser")browser(root);
    if(id==="top")top(root);
  }};
})();
