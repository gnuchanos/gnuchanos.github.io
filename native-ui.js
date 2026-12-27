(function () {
  "use strict";
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function button(text, fn, cls) {
    const n = el("button", cls, text);
    n.type = "button";
    n.onclick = fn;
    return n;
  }
  function settings(root) {
    const P = window.GnuPrograms;
    const apps = window.GnuSettingsData;
    let index = 0;
    let saved = P.state.nativeSettings || {};
    let draft = Object.assign({}, saved);
    const shell = el("div", "native-settings");
    function applySettingsPalette() {
      const palette = window.GnuSettingsThemes.palettes[P.state.theme] || window.GnuSettingsThemes.palettes.Purple;
      const roles = {background:"--back", panel:"--panel", field:"--field", edge:"--edge",
        text:"--text", muted:"--muted", accent:"--accent", sidebar:"--ns-sidebar", selection:"--ns-selection"};
      Object.keys(roles).forEach(function (role) { shell.style.setProperty(roles[role], palette[role]); });
    }
    applySettingsPalette();
    const sidebar = el("aside", "ns-sidebar");
    const list = el("div", "ns-list");
    const heading = el("div", "ns-side-heading");
    heading.append(el("strong", "", "GnuChan Settings"), el("span", "", "Settings"));
    sidebar.append(heading, list);
    const main = el("section", "ns-main");
    const header = el("header", "ns-header");
    const rows = el("div", "ns-rows");
    const footer = el("footer", "ns-footer");
    const status = el("span", "ns-status", "");
    function dirty() { status.textContent = JSON.stringify(draft) === JSON.stringify(saved) ? "" : "Unsaved changes"; }
    function key(r) { return apps[index].id + ":" + r.key + ":" + (r.group || ""); }
    function value(r) { return draft[key(r)] ?? r.value ?? ""; }
    function change(r, v) { draft[key(r)] = v; dirty(); }
    function renderRows() {
      const app = apps[index];
      header.replaceChildren(el("strong", "", app.name), el("span", "", app.subtitle));
      rows.replaceChildren();
      rows.scrollTop = 0;
      app.rows.forEach(function (r) {
        const row = el("div", "ns-row");
        const caption = el("div", "ns-caption");
        caption.append(el("span", "", r.label), el("small", "", r.group || ""));
        let control;
        if (r.type === 4) {
          control = button("", function () {
            const on = control.getAttribute("aria-checked") !== "true";
            control.setAttribute("aria-checked", String(on));
            change(r, on ? "True" : "False");
          }, "ns-switch");
          control.setAttribute("role", "switch");
          control.setAttribute("aria-checked", String(/^(true|1|yes)$/i.test(value(r))));
        } else if (r.type === 5) {
          control = el("select", "ns-control");
          r.choices.forEach(function (v) {
            const o = el("option", "", v); o.value = v; control.append(o);
          });
          control.value = value(r);
          control.onchange = function () { change(r, control.value); };
        } else {
          control = el("input", "ns-control");
          control.type = r.type === 0 ? "color" : "text";
          control.value = value(r);
          if (r.type === 2 || r.type === 3) {
            control.inputMode = r.type === 2 ? "numeric" : "decimal";
            control.onchange = function () {
              let n = Number(control.value);
              if (!Number.isFinite(n)) n = Number(r.value) || 0;
              if (r.type === 2) n = Math.round(n);
              if (r.min < r.max) n = Math.max(r.min, Math.min(r.max, n));
              control.value = String(n); change(r, control.value);
            };
          }
          control.oninput = function () { change(r, control.value); };
        }
        control.setAttribute("aria-label", r.label);
        row.append(caption, control);
        rows.append(row);
      });
      list.querySelectorAll("button").forEach(function (b, i) {
        b.classList.toggle("current", i === index);
        b.setAttribute("aria-current", i === index ? "true" : "false");
      });
      dirty();
    }
    apps.forEach(function (app, i) {
      list.append(button(app.name, function () { index = i; renderRows(); }, "ns-category"));
    });
    footer.append(status, button("Revert", function () {
      draft = Object.assign({}, saved); renderRows(); status.textContent = "Changes reverted";
    }), button("Save", function () {
      saved = Object.assign({}, draft);
      if (apps[index].id === "System") {
        const theme = saved["System:ThemeColor:Appearance"] || "Purple";
        const palette = window.GnuSettingsThemes.palettes[theme];
        if (palette) {
          P.state.theme = theme;
          // Same colour roles as settings_theme_apply() in GnuChan Settings.
          const roles = window.GnuSettingsThemes.roles;
          Object.keys(roles).forEach(function (k) { saved[k] = palette[roles[k]]; });
          draft = Object.assign({}, saved);
          applySettingsPalette();
        }
      }
      P.state.nativeSettings = saved;
      P.persist();
      status.textContent = "Settings saved";
    }, "ns-save"));
    main.append(header, rows, footer);
    shell.append(sidebar, main);
    root.replaceChildren(shell);
    renderRows();
  }
  function ide(root) {
    const P = window.GnuPrograms;
    const shell = el("div", "native-ide");
    const menubar = el("div", "ni-menu");
    const body = el("div", "ni-body");
    const explorer = el("aside", "ni-explorer");
    const tree = el("div", "ni-tree");
    explorer.append(el("div", "ni-heading", "EXPLORER"), tree);
    const right = el("section", "ni-right");
    const tabs = el("div", "ni-tabs");
    const editor = el("div", "ni-editor");
    const gutter = el("div", "ni-gutter");
    const surface = el("div", "ni-surface");
    const highlight = el("pre", "ni-highlight");
    const splash = el("div", "ni-splash");
    splash.append(el("img"), el("div", "", "HELLO GNUCHAN LANGUAGE EDUCATION PLATFORM"));
    splash.querySelector("img").src = "./assets/gcl-logo.png";
    const input = el("textarea", "ni-input");
    input.spellcheck = false;
    input.wrap = "off";
    surface.append(highlight, input, splash);
    editor.append(gutter, surface);
    const output = el("div", "ni-output");
    const log = el("pre", "ni-log", "");
    output.append(el("div", "ni-heading", "Output"), log);
    const status = el("div", "ni-status");
    const pop = el("div", "ni-popup");
    pop.hidden = true;
    const file = el("input");
    file.type = "file"; file.accept = ".gcsf,.gcl,.c,.h,.txt"; file.hidden = true;
    const buffers = [];
    let active = -1, showTree = true, showOutput = false, menuIndex = -1;
    const themes = {"Purple":{"bg":"#140e2c","text":"#eadeff","line-bg":"#1c143a","gutter":"#9678e1","cursor":"#d896ff","accent":"#b47aff","menu":"#1a1238","status":"#100a26","status-text":"#d8c6ff","panel":"#221a48","popup":"#3e2c7c","selection":"#8e5afc","error":"#ff5a5a","ok":"#5adc6e","tree":"#1e1642"},"Black":{"bg":"#080808","text":"#dcdcdc","line-bg":"#0e0e0e","gutter":"#646464","cursor":"#ffc83c","accent":"#3d96f5","menu":"#0c0c0c","status":"#060606","status-text":"#c8c8c8","panel":"#161616","popup":"#202020","selection":"#285ab4","error":"#ff5a5a","ok":"#5adc6e","tree":"#101010"},"White":{"bg":"#f0f0f0","text":"#191919","line-bg":"#e8e8e8","gutter":"#787878","cursor":"#c83c3c","accent":"#276fd1","menu":"#e2e2e2","status":"#dadada","status-text":"#191919","panel":"#dadada","popup":"#e8e8e8","selection":"#96bef0","error":"#dc3c3c","ok":"#32a046","tree":"#e4e4e4"},"Blue":{"bg":"#081024","text":"#dce6fa","line-bg":"#0c162c","gutter":"#6482b4","cursor":"#50b4ff","accent":"#3d96f5","menu":"#0a122a","status":"#060c1e","status-text":"#c8d2e6","panel":"#121e40","popup":"#1e305c","selection":"#2d64b4","error":"#ff5a5a","ok":"#5adc6e","tree":"#0e1834"},"Orange":{"bg":"#1c120a","text":"#f0e1d2","line-bg":"#24180c","gutter":"#b48250","cursor":"#ffa03c","accent":"#ff8228","menu":"#20140c","status":"#160e08","status-text":"#e6c8aa","panel":"#2c1e10","popup":"#3e2a18","selection":"#be6e28","error":"#ff5a5a","ok":"#5adc6e","tree":"#24180c"},"Green":{"bg":"#0c1c12","text":"#dcf0e1","line-bg":"#102418","gutter":"#6eb482","cursor":"#5aff8c","accent":"#3cc86e","menu":"#0e2014","status":"#08160e","status-text":"#c8e6cd","panel":"#162c1e","popup":"#243e2a","selection":"#32965a","error":"#ff5a5a","ok":"#5adc6e","tree":"#122418"},"Red":{"bg":"#1e0a0a","text":"#f5dcdc","line-bg":"#260e0e","gutter":"#be6464","cursor":"#ff5a5a","accent":"#e63c3c","menu":"#220c0c","status":"#180808","status-text":"#e6c8c8","panel":"#301414","popup":"#441c1c","selection":"#b43232","error":"#ff5a5a","ok":"#5adc6e","tree":"#281010"},"Gray":{"bg":"#181818","text":"#dcdcdc","line-bg":"#1e1e1e","gutter":"#828282","cursor":"#ffc83c","accent":"#b4b4b4","menu":"#1c1c1c","status":"#121212","status-text":"#c8c8c8","panel":"#242424","popup":"#303030","selection":"#5a5a5a","error":"#ff5a5a","ok":"#5adc6e","tree":"#1e1e1e"}};
    let preferences = Object.assign({font:16, syntax:true, blink:false, typewriter:false, sound:false, theme:"Purple"}, P.state.ideSettings || {});
    output.hidden = true;
    function applyPreferences() {
      shell.style.setProperty("--ni-font", preferences.font + "px");
      shell.style.setProperty("--ni-line", (Number(preferences.font) + 4) + "px");
      shell.classList.toggle("ni-plain", !preferences.syntax);
      const palette = themes[preferences.theme] || themes.Purple;
      Object.keys(palette).forEach(function (key) { shell.style.setProperty("--ni-" + key, palette[key]); });
    }
    applyPreferences();
    const menus = [
      ["File", ["Open File", "Open Directory", "Save", "Save As", "Run"]],
      ["View", ["Toggle Explorer", "Output", "Split On", "Settings", "About"]],
      ["Project", ["New Project", "Open Project", "Run Project", "Build Project", "Stop Process"]],
      ["Help", ["Keyboard Shortcuts"]]
    ];
    function current() { return buffers[active]; }
    function escape(s) {
      return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    function paint() {
      const s = input.value;
      const tokens = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#[^\n]*|\b(?:int|float|double|char|void|struct|typedef|return|if|else|while|for|break|continue|const|static|unsigned|long|short|switch|case|default|sizeof|bool)\b|\b\d+(?:\.\d+)?\b/g;
      let pos = 0, html = "", m;
      while ((m = tokens.exec(s))) {
        html += escape(s.slice(pos, m.index));
        const t = m[0];
        const cls = t.startsWith("//") || t.startsWith("/*") ? "comment" :
          t[0] === '"' || t[0] === "'" ? "string" : t[0] === "#" ? "directive" :
          /^\d/.test(t) ? "number" : "keyword";
        html += '<span class="ni-' + cls + '">' + escape(t) + "</span>";
        pos = m.index + t.length;
      }
      highlight.innerHTML = html + escape(s.slice(pos)) + "\n";
      gutter.textContent = Array.from({length: s.split("\n").length}, function (_, i) { return i + 1; }).join("\n");
      syncScroll(); updateStatus();
    }
    function syncScroll() {
      highlight.style.transform = "translate(" + -input.scrollLeft + "px," + -input.scrollTop + "px)";
      gutter.scrollTop = input.scrollTop;
    }
    function updateStatus() {
      const b = current();
      const before = input.value.slice(0, input.selectionStart);
      const lines = before.split("\n");
      status.textContent = "GCL IDE | " + (b ? b.name : "No file open") + (b && b.dirty ? " *" : "") +
        (b ? "    Ln " + lines.length + ", Col " + (lines[lines.length - 1].length + 1) : "");
    }
    function drawTabs() {
      tabs.replaceChildren();
      buffers.forEach(function (b, i) {
        const tab = el("div", "ni-tab" + (i === active ? " active" : ""));
        tab.append(button(b.name + (b.dirty ? " *" : ""), function () { activate(i); }),
          button("x", function () {
            if (b.dirty && !window.confirm("Close without saving " + b.name + "?")) return;
            buffers.splice(i, 1);
            if (splitIndex === i) splitIndex = Math.min(i, buffers.length - 1);
            else if (splitIndex > i) splitIndex--;
            if (active === i) active = Math.min(i, buffers.length - 1);
            else if (active > i) active--;
            activate(active);
          }, "ni-close"));
        tabs.append(tab);
      });
      tabs.append(button("+", function () {
        let n = 1, name = "untitled.gcsf";
        while (buffers.some(function (b) { return b.name === name; })) name = "untitled" + (++n) + ".gcsf";
        add(name, "");
      }, "ni-plus"));
      if (split && document.activeElement !== split.querySelector("textarea")) drawSplit();
    }
    function drawTree() {
      tree.replaceChildren();
      tree.append(el("div", "ni-dir", "v  Documents"));
      const names = new Set();
      Object.keys(P.state.files).filter(function (p) {
        return p.startsWith("/home/gnuchanos/Documents/") && typeof P.state.files[p] === "string";
      }).forEach(function (p) {
        const name = p.slice("/home/gnuchanos/Documents/".length);
        if (name.includes("/")) return;
        names.add(name);
        const i = buffers.findIndex(function (b) { return b.name === name; });
        tree.append(button("■  " + name, function () {
          if (i >= 0) activate(i); else add(name, P.state.files[p]);
        }, "ni-file" + (i === active && i >= 0 ? " active" : "")));
      });
      buffers.forEach(function (b, i) {
        if (!names.has(b.name)) tree.append(button("■  " + b.name, function () { activate(i); }, "ni-file" + (i === active ? " active" : "")));
      });
    }
    function activate(i) {
      active = i;
      input.disabled = i < 0;
      splash.hidden = i >= 0;
      gutter.hidden = i < 0;
      highlight.hidden = i < 0;
      input.hidden = i < 0;
      input.value = current() ? current().text : "";
      input.scrollTop = 0; input.scrollLeft = 0;
      drawTabs(); drawTree(); paint();
    }
    function add(name, text) {
      const existing = buffers.findIndex(function (b) { return b.name === name; });
      if (existing >= 0) { activate(existing); return; }
      buffers.push({name: name, text: text, dirty: false});
      activate(buffers.length - 1);
    }
    function save(as) {
      const b = current(); if (!b) return;
      if (as) {
        const name = window.prompt("Save As", b.name);
        if (!name) return;
        b.name = name;
      }
      P.state.files["/home/gnuchanos/Documents/" + b.name] = b.text;
      P.persist();
      const url = URL.createObjectURL(new Blob([b.text], {type: "text/plain"}));
      const a = el("a"); a.href = url; a.download = b.name; a.click();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      b.dirty = false; drawTabs(); drawTree(); updateStatus();
      log.textContent += "Saved " + b.name + "\n";
    }
    function action(name) {
      closeMenu();
      if (name === "Open File" || name === "Open Directory" || name === "Open Project") {
        if (name === "Open File") file.click();
        else {
          const paths = Object.keys(P.state.files).filter(function (p) { return /\.(gcsf|gcl|c|h)$/.test(p); });
          if (!paths.length) log.textContent += "No project files available in the browser workspace. Open File to add one.\n";
          paths.forEach(function (p) { add(p.split("/").pop(), P.state.files[p]); });
        }
      } else if (name === "Save" || name === "Save As") save(name === "Save As");
      else if (name === "Toggle Explorer") { showTree = !showTree; explorer.hidden = !showTree; }
      else if (name === "Output") { showOutput = !showOutput; output.hidden = !showOutput; }
      else if (name === "Split On" || name === "Split Off") toggleSplit();
      else if (name === "New Project") add("main.gcsf", "int main() {\n    return 0;\n}\n");
      else if (name === "Run" || name === "Run Project" || name === "Build Project") {
        showOutput = true; output.hidden = false;
        log.textContent += "GCL runtime is unavailable in this browser demo. Open the project in native GCL IDE to run or build.\n";
      } else if (name === "Stop Process") log.textContent += "No process is running.\n";
      else if (name === "About") {
        const dialog = showDialog("About", "GCL IDE\nGnuchanOS - GCL Language", null);
        dialog.panel.append(button("Close", dialog.close));
      }
      else if (name === "Settings") settingsPanel();
      else if (name === "Keyboard Shortcuts") log.textContent += "Ctrl+S Save | Ctrl+O Open File | F5 Run\n";
      else log.textContent += name + " is unavailable in this browser workspace.\n";
    }
    let split = null, splitIndex = -1;
    const editors = el("div", "ni-editors");
    function drawSplit() {
      if (!split) return;
      const strip = split.querySelector(".ni-split-tabs");
      const area = split.querySelector("textarea");
      strip.replaceChildren();
      buffers.forEach(function (b, i) {
        strip.append(button(b.name, function () { splitIndex = i; drawSplit(); }, i === splitIndex ? "active" : ""));
      });
      strip.append(button("+", function () {
        let n = 1, name = "untitled.gcsf";
        while (buffers.some(function (b) { return b.name === name; })) name = "untitled" + (++n) + ".gcsf";
        buffers.push({name:name, text:"", dirty:false});
        splitIndex = buffers.length - 1; drawTabs(); drawTree(); drawSplit();
      }));
      area.disabled = splitIndex < 0;
      area.value = splitIndex >= 0 && buffers[splitIndex] ? buffers[splitIndex].text : "";
    }
    function toggleSplit() {
      if (split) {
        split.remove(); split = null; splitIndex = -1;
      } else {
        split = el("div", "ni-split");
        const strip = el("div", "ni-split-tabs"), area = el("textarea", "ni-split-input");
        area.spellcheck = false; area.wrap = "off";
        area.oninput = function () {
          if (!buffers[splitIndex]) return;
          buffers[splitIndex].text = area.value; buffers[splitIndex].dirty = true;
          if (active === splitIndex) { input.value = area.value; paint(); }
          drawTabs();
        };
        split.append(strip, area); editors.append(split); splitIndex = active; drawSplit();
      }
    }
    function showDialog(title, text, content) {
      const overlay = el("div", "ni-modal-overlay");
      const panel = el("div", "ni-modal");
      panel.append(el("header", "ni-modal-title", title));
      if (text) panel.append(el("pre", "ni-modal-text", text));
      if (content) panel.append(content);
      overlay.append(panel); shell.append(overlay);
      return {panel:panel, close:function () { overlay.remove(); }};
    }
    function settingsPanel() {
      const draft = Object.assign({}, preferences);
      const modal = showDialog("Settings", "", null);
      const layout = el("div", "ni-settings-layout");
      const side = el("div", "ni-settings-tabs");
      const content = el("div", "ni-settings-content");
      let tab = 0;
      function checkbox(label, key) {
        const line = el("label", "ni-option");
        const box = el("input"); box.type = "checkbox"; box.checked = !!draft[key];
        box.onchange = function () { draft[key] = box.checked; };
        line.append(box, el("span", "", label)); content.append(line);
      }
      function slider(label, key, min, max) {
        const line = el("label", "ni-slider");
        const caption = el("span", "", label + "  " + draft[key]);
        const range = el("input"); range.type = "range"; range.min = min; range.max = max; range.value = draft[key];
        range.oninput = function () { draft[key] = Number(range.value); caption.textContent = label + "  " + range.value; };
        line.append(caption, range); content.append(line);
      }
      function draw() {
        side.replaceChildren(); content.replaceChildren();
        ["Editor", "Effects", "Theme"].forEach(function (name, i) {
          side.append(button(name, function () { tab = i; draw(); }, i === tab ? "active" : ""));
        });
        if (tab === 0) {
          slider("Font Size", "font", 12, 24);
          [["Syntax Highlight","syntax"],["Blink Cursor","blink"],["Typewriter Sound","typewriter"],["Sound","sound"]].forEach(function (p) { checkbox(p[0],p[1]); });
        } else if (tab === 1) {
          [["VHS","vhs","VHS Strength","vhsStrength"],["CRT","crt","CRT Strength","crtStrength"],
           ["Screen Shake","shake","Shake Strength","shakeStrength"],["Particles","particles","Particle Strength","particleStrength"],
           ["Text Bloom","bloom","Bloom Strength","bloomStrength"]].forEach(function (p) {
            if (draft[p[3]] == null) draft[p[3]] = 50;
            checkbox(p[0],p[1]); slider(p[2],p[3],0,100);
          });
        } else {
          Object.keys(themes).forEach(function (name) {
            const line = el("label", "ni-option");
            const radio = el("input"); radio.type = "radio"; radio.name = "ni-theme"; radio.checked = draft.theme === name;
            radio.onchange = function () { draft.theme = name; };
            line.append(radio, el("span", "", name)); content.append(line);
          });
        }
      }
      const footer = el("div", "ni-settings-footer");
      function apply(save) {
        preferences = Object.assign({}, draft); applyPreferences();
        if (save) { P.state.ideSettings = preferences; P.persist(); modal.close(); }
      }
      footer.append(button("Apply", function () { apply(false); }), button("Save", function () { apply(true); }),
        button("Close", modal.close));
      layout.append(side, content); modal.panel.append(layout, footer); draw();
    }
    function closeMenu() {
      menuIndex = -1; pop.hidden = true;
      menubar.querySelectorAll("button").forEach(function (b) { b.classList.remove("active"); });
    }
    menus.forEach(function (m, i) {
      const b = button(m[0], function () {
        if (menuIndex === i) { closeMenu(); return; }
        closeMenu(); menuIndex = i; b.classList.add("active");
        pop.replaceChildren();
        m[1].forEach(function (name) {
          const shown = name === "Split On" && split ? "Split Off" : name;
          pop.append(button(shown, function () { action(shown); }));
        });
        pop.style.left = b.offsetLeft + "px"; pop.hidden = false;
      });
      menubar.append(b);
    });
    file.onchange = async function () {
      if (file.files[0]) add(file.files[0].name, await file.files[0].text());
      file.value = "";
    };
    input.oninput = function () {
      if (current()) { current().text = input.value; current().dirty = true; drawTabs(); }
      paint();
    };
    input.onscroll = syncScroll;
    input.onkeyup = updateStatus;
    input.onclick = updateStatus;
    shell.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save(e.shiftKey); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "o") { e.preventDefault(); file.click(); }
      if (e.key === "F5") { e.preventDefault(); action("Run"); }
      if (e.key === "Tab" && e.target === input) {
        e.preventDefault();
        input.setRangeText("    ", input.selectionStart, input.selectionEnd, "end");
        input.dispatchEvent(new Event("input"));
      }
    });
    shell.addEventListener("click", function (e) { if (!menubar.contains(e.target) && !pop.contains(e.target)) closeMenu(); });
    editors.append(editor);
    right.append(tabs, editors, output);
    body.append(explorer, right);
    shell.append(menubar, body, status, pop, file);
    root.replaceChildren(shell);
    activate(-1);
  }
  window.GnuNativeUI = {settings: settings, ide: ide};
})();
