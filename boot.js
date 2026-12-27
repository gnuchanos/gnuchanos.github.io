/* GnuChanOS startup: GRUB -> GnuChanPlymouth -> GnuChanDM -> GnuChanWM.
   Browser-only simulation. No host authentication or power actions are performed. */
(function () {
  "use strict";
  let phase = "idle", timer = 0, selected = 0, submenu = false, deadline = 0;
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
    const [userRow, user] = field("user", "text", "username");
    const [passRow, pass] = field("pass", "password", "current-password");
    const sign = el("button", "boot-dm-sign", "sign in"); sign.type = "submit";
    const status = el("div", "boot-dm-message", "Tab moves, Enter selects");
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
    power.append(btn("reboot", grub), btn("shut down", off));
    bottom.append(sessionWrap, power);
    layer.append(title, form, status, bottom);
    layer.bootKey = function (e) {
      if (e.key === "Escape") options.hidden = true;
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
