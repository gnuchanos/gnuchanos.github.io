(function(){
  "use strict";
  function el(t,c,s){const n=document.createElement(t);if(c)n.className=c;if(s!=null)n.textContent=s;return n;}
  function box(c,...a){const n=el("div",c);n.append(...a);return n;}
  function btn(t,f){const n=el("button","gn-notify-button",t);n.type="button";n.onclick=f;return n;}
  let stack;
  function show(body,opts={}){
    if(!stack||!stack.isConnected){stack=el("div","gn-notify-stack");stack.setAttribute("aria-live","polite");document.body.append(stack);}
    const bubble=el("div","gn-notify-bubble"+(opts.urgent?" urgent":""));
    const icon=el("div","gn-notify-icon");
    const img=el("img");img.src="./icons/dialog-information.svg";img.alt="";icon.append(img);
    const text=box("gn-notify-text",el("strong","",opts.title||"GnuChan"),el("div","gn-notify-rule"),el("span","",String(body)));
    const timer=el("div","gn-notify-timer");
    const duration=Math.max(1000,Math.min(30000,Number(opts.duration)||5000));
    timer.style.animationDuration=duration+"ms";
    bubble.append(icon,text,timer);bubble.title="Click to dismiss";
    bubble.onclick=()=>bubble.remove();
    stack.prepend(bubble);
    while(stack.children.length>5)stack.lastElementChild.remove();
    setTimeout(()=>bubble.remove(),duration);
  }
  function render(root){
    const s=window.GnuPrograms.state;
    const title=el("input","gn-notify-input");title.value="GnuChan";
    const body=el("textarea","gn-notify-input");body.placeholder="Notification message";
    const urgent=el("input");urgent.type="checkbox";
    const status=el("span","gn-system-muted","Ready");
    const history=box("gn-notify-history");
    function draw(){
      history.replaceChildren();
      (s.notices||[]).forEach(n=>{
        const item=typeof n==="string"?{title:"GnuChan",body:n}:n;
        history.append(box("gn-notify-history-row",el("strong","",item.title),el("span","",item.body)));
      });
    }
    const send=btn("Send notification",()=>{
      if(!body.value.trim()){status.textContent="Enter a message";return;}
      const item={title:title.value.trim()||"GnuChan",body:body.value.trim(),urgent:urgent.checked};
      s.notices.unshift(item);s.notices=s.notices.slice(0,100);window.GnuPrograms.persist();
      show(item.body,item);body.value="";status.textContent="Notification sent";draw();
    });
    root.replaceChildren(box("gn-notify-app",
      el("div","gn-notify-head","GnuChan Notification"),
      box("gn-notify-form",el("label","","Summary"),title,el("label","","Body"),body,
        box("gn-notify-actions",box("gn-notify-check",urgent,el("span","","Urgent")),send)),
      el("div","gn-notify-head","Notification history"),history,
      box("gn-notify-actions",status,btn("Clear",()=>{s.notices=[];window.GnuPrograms.persist();draw();}))));
    draw();
  }
  window.GnuNativeNotification={show,render(id,root){if(id!=="notifications")return false;render(root);return true;}};
})();
