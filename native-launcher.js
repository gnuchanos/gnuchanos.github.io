(function(){
  "use strict";
  function el(t,c,s){const n=document.createElement(t);if(c)n.className=c;if(s!=null)n.textContent=s;return n;}
  function box(c,...a){const n=el("div",c);n.append(...a);return n;}
  function btn(s,f){const n=el("button","gn-la-button",s);n.type="button";n.onclick=f;return n;}
  const presets=[
    ["dead_island_1","Dead Island Definitive Edition","wine",true,true,true],
    ["dead_island_1_riptied","Dead Island Riptide Definitive Edition","wine",true,true,true],
    ["dead_island_2","Dead Island 2","proton",false,false,false]
  ].map(([id,name,runner,dxvk,gamemode,mangohud])=>({id,name,runner,dxvk,gamemode,mangohud,vkd3d:false,installed:false,favorite:false,exe:"",prefix:"",setup:""}));
  function render(root){
    const s=window.GnuPrograms.state;
    let games=structuredClone(s.launcherGames||presets),selected=-1,filter=0,page="Library",tab="Overview",search="",status="Ready";
    const head=box("gn-la-head"),side=box("gn-la-side"),content=box("gn-la-content"),footer=box("gn-la-footer");
    function save(){s.launcherGames=structuredClone(games);window.GnuPrograms.persist();}
    function asset(g,filename){return "./assets/launcher/"+g.id+"/"+filename;}
    function nav(){
      head.replaceChildren(el("strong","","GnuChan Lancher"));
      ["Store","Library","Community","Profile","Settings"].forEach(p=>{
        const b=btn(p.toUpperCase(),()=>{page=p;tab="Overview";draw();});b.classList.toggle("selected",page===p);head.append(b);
      });
      head.append(el("span","gn-la-user","●  gnuchanos"),btn("LOGIN",()=>{page="Login";draw();}));
    }
    function library(){
      side.hidden=false;side.replaceChildren();
      side.append(btn("Home",()=>{selected=-1;draw();}),el("small","","SEARCH"));
      const q=el("input","gn-la-input");q.placeholder="Search games...";q.value=search;
      q.oninput=()=>{search=q.value;drawList();};side.append(q);
      const filters=box("gn-la-filters");
      ["All","Inst.","Fav"].forEach((v,i)=>{
        const b=btn(v,()=>{filter=i;selected=-1;draw();});b.classList.toggle("selected",filter===i);filters.append(b);
      });
      side.append(filters,btn("+ Add Game",()=>{page="Add";draw();}));
      const list=box("gn-la-list");side.append(list);
      function drawList(){
        list.replaceChildren();let count=0;
        games.forEach((g,i)=>{
          if(!g.name.toLowerCase().includes(search.toLowerCase())||(filter===1&&!g.installed)||(filter===2&&!g.favorite))return;
          count++;const row=btn("",()=>{selected=i;tab="Overview";drawContent();drawList();});
          row.classList.toggle("selected",selected===i);
          row.append(el("span","gn-la-dot",g.installed?"●":"○"));
          if(g.id){const img=el("img","gn-la-icon");img.src=asset(g,"logo.png");row.append(img);}
          row.append(el("span","",g.name+(g.favorite?" ★":"")));list.append(row);
        });
        if(!count)list.append(el("small","","No games to show"));
      }
      drawList();drawContent();
    }
    function drawContent(){
      content.replaceChildren();
      const g=games[selected];
      if(!g){
        content.append(el("h2","","Recent Games"),el("p","","Quick access to your library"));
        const cards=box("gn-la-cards");
        games.filter(x=>x.installed).forEach(x=>{
          const b=btn(x.name,()=>{selected=games.indexOf(x);draw();});cards.append(b);
        });
        content.append(cards);return;
      }
      if(g.id){const bg=el("div","gn-la-background");bg.style.backgroundImage="url("+JSON.stringify(asset(g,"background.jpg"))+")";content.append(bg);}
      const tabs=box("gn-la-tabs");
      ["Overview","Comments","Settings","Log"].forEach(t=>{
        const b=btn(t.toUpperCase(),()=>{tab=t;drawContent();});b.classList.toggle("selected",t===tab);tabs.append(b);
      });content.append(tabs);
      const panel=box("gn-la-panel");content.append(panel);
      if(tab==="Overview"){
        panel.append(el("h2","",g.name),el("p","","Runner: "+g.runner),el("p","","Executable: "+(g.exe||"(not set)")),
          el("p","","Prefix: "+(g.prefix||"(auto/default)")),el("p","","Setup: "+(g.setup||"(not set)")),
          box("gn-la-filters",btn("PLAY",()=>{status="Wine execution requires native GnuChanLancher.";drawFooter();}),
            btn(g.favorite?"Unfavorite":"Favorite",()=>{g.favorite=!g.favorite;save();draw();}),
            btn(g.installed?"Mark uninstalled":"Mark installed",()=>{g.installed=!g.installed;save();draw();})));
      }else if(tab==="Settings"){
        panel.append(el("h3","","GAME SETTINGS"));fields(panel,g,false);
      }else panel.append(el("p","",tab==="Comments"?"No comments yet.":status));
    }
    function fields(panel,g,adding){
      const inputs={};
      panel.append(el("h4","","PATHS"));
      [["Game name","name"],["Game executable","exe"],["Wine prefix","prefix"],["Setup / Installer","setup"]].forEach(([label,k])=>{
        const n=el("input","gn-la-input");n.value=g[k]||"";inputs[k]=n;
        panel.append(el("label","",label),n);
      });
      const runner=el("select","gn-la-input");
      ["wine","proton"].forEach(x=>{const o=el("option","",x);o.value=x;runner.append(o);});runner.value=g.runner||"wine";
      panel.append(el("h4","","RUNNER"),runner,el("h4","","OPTIONS"));
      const opts={};
      ["gamemode","mangohud","dxvk","vkd3d"].forEach(k=>{
        const n=btn(k.toUpperCase()+": "+(g[k]?"ON":"OFF"),()=>{opts[k]=!opts[k];n.textContent=k.toUpperCase()+": "+(opts[k]?"ON":"OFF");});
        opts[k]=!!g[k];panel.append(n);
      });
      panel.append(btn(adding?"ADD GAME":"SAVE",()=>{
        if(!inputs.name.value.trim()){status="Game name is required";drawFooter();return;}
        Object.keys(inputs).forEach(k=>g[k]=inputs[k].value.trim());g.runner=runner.value;Object.assign(g,opts);
        if(adding){games.push(g);selected=games.length-1;page="Library";tab="Overview";}
        save();status="Profile saved";draw();
      }));
    }
    function drawFooter(){
      footer.replaceChildren(btn("+ ADD A GAME",()=>{page="Add";draw();}),btn("Manage",()=>{page="Library";tab="Settings";draw();}),
        btn("Downloads",()=>{status="No active downloads";drawFooter();}),btn("LOG",()=>{page="Library";tab="Log";draw();}),el("span","",status));
    }
    function draw(){
      nav();content.replaceChildren();
      if(page==="Library")library();
      else {
        side.hidden=true;
        if(page==="Add"){
          content.append(el("h2","","ADD A GAME"),el("p","","Select a tested game preset or fill manually."));
          const panel=box("gn-la-panel");content.append(panel);
          const pick=el("select","gn-la-input");["Manual",...presets.map(g=>g.name)].forEach(x=>pick.append(el("option","",x)));
          panel.append(el("h3","","GAME DETAILS"),el("label","","Game preset"),pick);
          const form=box("gn-la-form");panel.append(form);
          const fill=()=>{form.replaceChildren();fields(form,structuredClone(presets.find(g=>g.name===pick.value)||{name:"",exe:"",prefix:"",setup:"",runner:"wine"}),true);};
          pick.onchange=fill;fill();panel.append(btn("CANCEL",()=>{page="Library";draw();}));
        }else{
          content.append(box("gn-la-panel",el("h2","",page==="Store"?"STORE (PLACEHOLDER)":page.toUpperCase()),
            el("p","",page==="Login"?"Local profile: gnuchanos":"This section is a local demo."),btn("Back to library",()=>{page="Library";draw();})));
        }
      }
      drawFooter();
    }
    root.replaceChildren(box("gn-la",head,box("gn-la-body",side,content),footer));draw();
  }
  window.GnuNativeLauncher={render(id,root){if(id!=="lancher")return false;render(root);return true;}};
})();
