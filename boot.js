/* GnuChanOS startup: GRUB -> GnuChanPlymouth -> GnuChanDM -> GnuChanWM.
   Browser-only simulation. No host authentication or power actions are performed. */
(function () {
  "use strict";
  let phase = "idle", timer = 0, selected = 0, submenu = false, deadline = 0;
  let afterLogin = null;
  const overlay = () => document.getElementById("overlay");
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function btn(text, action, cls) {
    const n = el("button", cls, text);
    n.type = "button"; n.onclick = action;
    return n;
  }
  function clear() { clearInterval(timer); timer = 0; }
  function show(next, cls) {
    clear();
    phase = next;
    const layer = overlay();
    layer.hidden = false;
    layer.className = "boot-screen " + cls;
    layer.replaceChildren();
    return layer;
  }
  function desktop() {
    clear(); phase = "desktop";
    const layer = overlay();
    layer.onclick = null;
    layer.replaceChildren(); layer.className = ""; layer.hidden = true;
    if (afterLogin) {
      const id = afterLogin;
      afterLogin = null;
      window.GnuDesktop?.open(id);
    }
  }
  function grub() {
    const layer = show("grub", "boot-grub");
    selected = 0; submenu = false;
    const menu = el("div", "boot-grub-menu");
    const progress = el("div", "boot-grub-progress");
    const fill = el("i", "boot-grub-fill");
    const label = el("span", "boot-grub-count");
    progress.append(fill, label);
    const hint = el("div", "boot-grub-hint",
      "Use the ↑ and ↓ keys to select an entry. Press Enter to boot.");
    layer.append(menu, progress, hint);
    let paused = false;
    const main = ["GnuChanOS", "Advanced options for GnuChanOS"];
    const advanced = ["GnuChanOS", "GnuChanOS (recovery mode)", "Back"];
    function entries() { return submenu ? advanced : main; }
    function draw() {
      menu.replaceChildren();
      entries().forEach((name, i) => {
        const row = btn("", () => { stopCountdown(); selected = i; draw(); choose(); },
          "boot-grub-entry" + (i === selected ? " current" : ""));
        const icon = el("img"); icon.src = "./assets/boot/os.png"; icon.alt = "";
        row.append(icon, el("span", "", name)); menu.append(row);
      });
    }
    function stopCountdown() {
      paused = true; clear(); progress.hidden = true;
    }
    function choose() {
      if (!submenu && selected === 1) {
        stopCountdown(); submenu = true; selected = 0; draw(); return;
      }
      if (submenu && selected === 2) {
        submenu = false; selected = 0; draw(); return;
      }
      plymouth();
    }
    function tick() {
      if (paused) return;
      const remaining = Math.max(0, deadline - Date.now());
      fill.style.width = (remaining / 5000 * 100) + "%";
      label.textContent = "The highlighted entry will be executed automatically in " +
        Math.ceil(remaining / 1000) + "s.";
      if (!remaining) choose();
    }
    layer.bootKey = function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault(); stopCountdown();
        const n = entries().length;
        selected = (selected + (e.key === "ArrowDown" ? 1 : n-1)) % n;
        draw();
      } else if (e.key === "Enter") {
        e.preventDefault(); stopCountdown(); choose();
      } else if (e.key === "Escape" && submenu) {
        e.preventDefault(); submenu = false; selected = 0; draw();
      } else if (!["Tab","Shift","Control","Alt","Meta"].includes(e.key)) stopCountdown();
    };
    draw(); deadline = Date.now() + 5000; tick();
    timer = setInterval(tick, 100);
  }
  function plymouth() {
    const layer = show("plymouth", "boot-plymouth");
    const logo = el("img", "boot-plymouth-logo");
    logo.src = "./assets/boot/logo.png"; logo.alt = "GnuChanOS";
    const bar = el("div", "boot-plymouth-bar");
    const segments = Array.from({length:12}, () => el("i", ""));
    bar.append(...segments); layer.append(logo, bar);
    const start = Date.now();
    let frame = 0;
    function draw() {
      segments.forEach((s, i) => {
        const p = (frame + i*3) % 36;
        const distance = Math.min(9, p <= 18 ? p : 36-p);
        const brightness = 80 + distance*19;
        s.style.backgroundColor = "rgb("+[110,45,210].map(c=>Math.round(c*brightness/255)).join(",")+")";
      });
      frame++;
      if (Date.now() - start >= 1800) login();
    }
    layer.bootKey = function () {};
    draw(); timer = setInterval(draw, 1000/24);
  }
  function login() {
    const layer = show("dm", "boot-dm");
    const title = el("h1", "boot-dm-title", "gnuchanos");
    const form = el("form", "boot-dm-panel");
    function field(label, type, autocomplete) {
      const row = el("label", "boot-dm-field");
      const input = el("input");
      input.type = type; input.autocomplete = autocomplete; input.required = true;
      row.append(el("span", "", label), input);
      return [row, input];
    }
    afterLogin = null;
    const [userRow, user] = field("Username", "text", "username");
    const [passRow, pass] = field("Password", "password", "current-password");
    const sign = el("button", "boot-dm-sign", "sign in"); sign.type = "submit";
    const status = el("div", "boot-dm-message", "Enter the demo credentials to sign in.");
    const note = el("aside", "boot-dm-note");
    note.setAttribute("aria-label", "Demo giriş bilgileri");
    note.append(el("strong", "", "Demo giriş"),
      el("span", "", "Kullanıcı adı: gnuchanos"),
      el("span", "", "Şifre: gnuchanos"));
    status.setAttribute("role", "status");
    form.append(userRow, passRow, sign);
    form.onsubmit = function (e) {
      e.preventDefault();
      if (user.value.trim() === "gnuchanos" && pass.value === "gnuchanos") {
        pass.value = ""; desktop();
      } else {
        pass.value = ""; status.textContent = "Demo login: gnuchanos / gnuchanos";
        status.classList.add("error"); pass.focus();
      }
    };
    const bottom = el("div", "boot-dm-bottom");
    const sessionWrap = el("div", "boot-dm-session-wrap");
    const options = el("div", "boot-dm-sessions"); options.hidden = true;
    options.append(btn("GnuChanWM  ✓", () => { options.hidden = true; }));
    const session = btn("", () => {
      options.hidden = !options.hidden;
      session.setAttribute("aria-expanded", String(!options.hidden));
    }, "boot-dm-session");
    session.append(el("span", "", "session"), el("span", "", "GnuChanWM"), el("i", "", "⌃"));
    session.setAttribute("aria-expanded", "false");
    sessionWrap.append(options, session);
    const power = el("div", "boot-dm-power");
    const infoButton = btn("System Info", () => showInfo(), "boot-dm-info-button");
    power.append(btn("ISO Download", () => window.GnuISO.open()), infoButton, btn("reboot", grub), btn("shut down", off));
    bottom.append(sessionWrap, power);
    const center = el("div", "boot-dm-center");
    center.append(title, form, status, note);
    layer.append(center, bottom);
    let info = null;
    function closeInfo() {
      if (!info) return;
      info.remove(); info = null;
      infoButton.focus();
    }
    function showInfo() {
      if (info) return;
      options.hidden = true;
      session.setAttribute("aria-expanded", "false");
      info = el("div", "boot-info-backdrop");
      const panel = el("section", "boot-info-panel");
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-modal", "true");
      panel.setAttribute("aria-label", "System Info");
      const header = el("header", "boot-info-header");
      const close = btn("Close", closeInfo);
      header.append(el("h2", "", "System Info"), close);
      const tabs = el("div", "boot-info-tabs");
      const content = el("div", "boot-info-content");
      const shortcuts = btn("Shortcuts", () => render("shortcuts"));
      const programs = btn("Programs", () => render("programs"));
      tabs.append(shortcuts, programs);
      function queue(id, name) {
        afterLogin = id;
        status.textContent = name + " will open after sign in.";
        status.classList.remove("error");
        closeInfo();
        user.focus();
      }
      function render(tab) {
        content.replaceChildren();
        shortcuts.setAttribute("aria-pressed", String(tab === "shortcuts"));
        programs.setAttribute("aria-pressed", String(tab === "programs"));
        if (tab === "shortcuts") {
          content.append(el("p", "", "Desktop shortcuts are available after sign in."));
          const keys = [
            ["Alt / Super + Enter", "Terminal", "term"],
            ["Alt + R", "Application runner", "runner"],
            ["Alt / Super + Tab", "Switch windows"],
            ["Alt / Super + F4", "Close window"],
            ["Alt / Super + L", "Lock screen"],
            ["Alt + S", "Screen saver"],
            ["Alt + Shift + S", "Scale window content"],
            ["Alt + P", "Screenshot tool", "screenshot"],
            ["Alt + Shift + P", "Screenshot area"],
            ["Super + 1–6 / Ctrl + Alt + 1–6", "Switch workspace"],
            ["Super + Shift + 1–6", "Move window to workspace"]
          ];
          keys.forEach(([key, description, id]) => {
            const row = el("div", "boot-info-row");
            row.append(el("kbd", "", key), el("span", "", description));
            if (id) row.append(btn("Open after sign in", () => queue(id, description)));
            content.append(row);
          });
        } else {
          content.append(el("p", "", "Programs registered in this web demo."));
          const search = el("input", "boot-info-search");
          search.type = "search"; search.placeholder = "Search programs";
          search.setAttribute("aria-label", "Search programs");
          const list = el("div", "boot-info-list");
          function draw() {
            list.replaceChildren();
            const query = search.value.trim().toLowerCase();
            const catalog = window.GnuPrograms?.catalog || [];
            catalog.slice().sort((a,b) => a.name.localeCompare(b.name))
              .filter(a => (a.name + " " + a.category).toLowerCase().includes(query))
              .forEach(a => {
                const row = el("div", "boot-info-row");
                row.append(el("span", "", a.name), el("small", "", a.category));
                if (a.launchable) row.append(btn("Open after sign in", () => queue(a.id, a.name)));
                list.append(row);
              });
            if (!list.childElementCount) list.append(el("p", "", "No matching programs."));
          }
          search.oninput = draw;
          content.append(search, list); draw();
        }
      }
      const facts = el("div", "boot-info-facts");
      facts.append(el("span", "", "Session: GnuChanWM"),
        el("span", "", "Browser platform: " + (navigator.platform || "Unknown")),
        el("span", "", "Viewport: " + window.innerWidth + " × " + window.innerHeight),
        el("span", "", "Registered programs: " + (window.GnuPrograms?.catalog.length || 0)));
      panel.append(header, facts, tabs, content); info.append(panel); layer.append(info);
      render("shortcuts"); close.focus();
    }
    layer.bootKey = function (e) {
      if (e.key === "Escape") {
        if (info) closeInfo();
        else { options.hidden = true; session.setAttribute("aria-expanded", "false"); }
      }
      if (info && e.key === "Tab") {
        const focusable = [...info.querySelectorAll("button, input")];
        const first = focusable[0], last = focusable[focusable.length-1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    user.focus();
  }
  function off() {
    const layer = show("off", "boot-off");
    layer.append(btn("Power on", grub));
    layer.bootKey = function () {};
  }
  function lock() {
    const layer = show("lock", "boot-lock");
    const panel = el("form", "boot-lock-panel");
    const clock = el("div", "boot-lock-clock");
    function time() {
      const d = new Date();
      clock.textContent = String(d.getHours()).padStart(2,"0") + ":" + String(d.getMinutes()).padStart(2,"0");
    }
    time(); timer = setInterval(time, 1000);
    const input = el("input", "boot-lock-input"); input.type = "password"; input.required = true;
    input.autocomplete = "current-password"; input.setAttribute("aria-label", "Password");
    const status = el("div", "boot-lock-status", "");
    panel.append(clock, el("div","","Enter your password"), el("label","","Password:"), input, status);
    layer.append(panel);
    panel.onsubmit = function (e) {
      e.preventDefault();
      if (input.value === "gnuchanos") { input.value = ""; desktop(); }
      else { input.value = ""; status.textContent = "Demo password: gnuchanos"; input.classList.add("wrong"); }
    };
    layer.bootKey = function () {};
    input.focus();
  }
  function saver() {
    const layer = show("saver", "boot-saver");
    const canvas = el("canvas"); layer.append(canvas);
    const ctx = canvas.getContext("2d");
    let frame = 0;
    const trails = Array.from({length:14},(_,i)=>({
      x: Math.random(), y: Math.random(), direction: i%4, hue: 275 + i%4*5
    }));
    const dirs = [[1,0],[0,1],[-1,0],[0,-1]];
    function draw() {
      if (canvas.width !== layer.clientWidth || canvas.height !== layer.clientHeight) {
        canvas.width = layer.clientWidth; canvas.height = layer.clientHeight;
        ctx.fillStyle = "#1a0b2e"; ctx.fillRect(0,0,canvas.width,canvas.height);
      }
      if (!canvas.width || !canvas.height) return;
      trails.forEach(t => {
        if (frame%12===0 && Math.random()<.5) t.direction=(t.direction+(Math.random()<.5?1:3))%4;
        const d=dirs[t.direction], x=t.x*canvas.width, y=t.y*canvas.height;
        t.x=(t.x+d[0]*2/canvas.width+1)%1; t.y=(t.y+d[1]*2/canvas.height+1)%1;
        ctx.fillStyle="#64308e"; ctx.fillRect(x-4,y-4,9,9);
        ctx.fillStyle="#c77dff"; ctx.fillRect(x-2,y-2,5,5);
      });
      frame++;
    }
    draw(); timer=setInterval(draw, 30);
    layer.bootKey = desktop;
    layer.onclick = function () { layer.onclick = null; desktop(); };
  }
  document.addEventListener("keydown", function (e) {
    if (window.GnuISO?.isOpen) return;
    if (phase === "desktop" || phase === "idle") return;
    e.stopImmediatePropagation();
    overlay().bootKey?.(e);
  }, true);
  window.GnuBoot = {
    start: grub, login, reboot: grub, shutdown: off, lock, saver,
    get phase() { return phase; },
    get active() { return phase !== "desktop" && phase !== "idle"; }
  };
})();
