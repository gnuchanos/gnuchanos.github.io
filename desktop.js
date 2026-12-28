(function () {
  "use strict";

  const P = window.GnuPrograms,
    root = document.getElementById("root"),
    layer = document.getElementById("windows"),
    bar = document.getElementById("workspaces"),
    group = document.getElementById("window-group"),
    dock = document.getElementById("dock"),
    dockEdge = document.getElementById("dock-edge"),
    menu = document.getElementById("menu"),
    switcher = document.getElementById("switcher"),
    overlay = document.getElementById("overlay");
  let workspace = 0,
    focus = null,
    z = 10,
    menuCategory = "GnuChan",
    switchIndex = 0;
  const windows = [];
  function el(tag, text, cls) {
    const n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function button(text, fn) {
    const b = el("button", text);
    b.type = "button";
    b.onclick = fn;
    return b;
  }
  function app(id) {
    return P.apps.find(function (a) {
      return a.id === id;
    });
  }
  function count() {
    return P.state.workspaceCount || 6;
  }
  // Frame colours follow GnuChanWM's wm_config_apply.c.
  const frameThemes = {
    "Purple": {
      "bg": "#1a0b2e",
      "panel": "#32143f",
      "inactive": "#241033",
      "edge": "#7b2cbf",
      "field": "#241033",
      "text": "#e0c3fc",
      "muted": "#9d7bba",
      "accent": "#c77dff",
      "accentDim": "#7b2cbf"
    },
    "Black": {
      "bg": "#101010",
      "panel": "#2a2a2a",
      "inactive": "#202020",
      "edge": "#666666",
      "field": "#202020",
      "text": "#f5f5f5",
      "muted": "#b8b8b8",
      "accent": "#c4c4c4",
      "accentDim": "#666666"
    },
    "White": {
      "bg": "#ffffff",
      "panel": "#d4d4d4",
      "inactive": "#e8e8e8",
      "edge": "#666666",
      "field": "#e8e8e8",
      "text": "#171717",
      "muted": "#5a5a5a",
      "accent": "#414141",
      "accentDim": "#666666"
    },
    "Gray": {
      "bg": "#101010",
      "panel": "#2a2a2a",
      "inactive": "#202020",
      "edge": "#666666",
      "field": "#202020",
      "text": "#f5f5f5",
      "muted": "#b8b8b8",
      "accent": "#a0a0a0",
      "accentDim": "#666666"
    },
    "Blue": {
      "bg": "#161e27",
      "panel": "#2b3d51",
      "inactive": "#27323f",
      "edge": "#5e82aa",
      "field": "#27323f",
      "text": "#ebf0f5",
      "muted": "#a4b4c6",
      "accent": "#55a5ff",
      "accentDim": "#5e82aa"
    },
    "Green": {
      "bg": "#17231a",
      "panel": "#2c4733",
      "inactive": "#28382c",
      "edge": "#61966f",
      "field": "#28382c",
      "text": "#ebf2ed",
      "muted": "#a5bdab",
      "accent": "#5bd27a",
      "accentDim": "#61966f"
    },
    "Orange": {
      "bg": "#271e16",
      "panel": "#513b2b",
      "inactive": "#3f3127",
      "edge": "#aa7e5d",
      "field": "#3f3127",
      "text": "#f5efeb",
      "muted": "#c6b2a3",
      "accent": "#ff9c52",
      "accentDim": "#aa7e5d"
    },
    "Yellow": {
      "bg": "#252214",
      "panel": "#4b4426",
      "inactive": "#3b3623",
      "edge": "#a09053",
      "field": "#3b3623",
      "text": "#f4f2e9",
      "muted": "#c1ba9f",
      "accent": "#e7c43c",
      "accentDim": "#a09053"
    },
    "Red": {
      "bg": "#27181a",
      "panel": "#512f33",
      "inactive": "#3f292c",
      "edge": "#aa666e",
      "field": "#3f292c",
      "text": "#f5eced",
      "muted": "#c6a7ab",
      "accent": "#ff6678",
      "accentDim": "#aa666e"
    },
    "Pink": {
      "bg": "#271a20",
      "panel": "#513341",
      "inactive": "#3f2c35",
      "edge": "#aa6e8a",
      "field": "#3f2c35",
      "text": "#f5edf1",
      "muted": "#c6abb7",
      "accent": "#ff78b7",
      "accentDim": "#aa6e8a"
    }
  };
  // Bar widgets have a separate palette in wm_config_file.c.
  const barThemes = {
    "Purple": [
      "#1a0b2e",
      "#241033",
      "#7b2cbf",
      "#e0c3fc",
      "#9d7bba",
      "#c77dff"
    ],
    "Black": [
      "#101010",
      "#202020",
      "#666666",
      "#f5f5f5",
      "#b8b8b8",
      "#c4c4c4"
    ],
    "White": [
      "#ffffff",
      "#e8e8e8",
      "#666666",
      "#171717",
      "#5a5a5a",
      "#414141"
    ],
    "Gray": [
      "#101010",
      "#202020",
      "#666666",
      "#f5f5f5",
      "#b8b8b8",
      "#a0a0a0"
    ],
    "Blue": [
      "#161e27",
      "#27323f",
      "#5e82aa",
      "#ebf0f5",
      "#a4b4c6",
      "#55a5ff"
    ],
    "Green": [
      "#17231a",
      "#28382c",
      "#61966f",
      "#ebf2ed",
      "#a5bdab",
      "#5bd27a"
    ],
    "Orange": [
      "#271e16",
      "#3f3127",
      "#aa7e5d",
      "#f5efeb",
      "#c6b2a3",
      "#ff9c52"
    ],
    "Yellow": [
      "#252214",
      "#3b3623",
      "#a09053",
      "#f4f2e9",
      "#c1ba9f",
      "#e7c43c"
    ],
    "Red": [
      "#27181a",
      "#3f292c",
      "#aa666e",
      "#f5eced",
      "#c6a7ab",
      "#ff6678"
    ],
    "Pink": [
      "#271a20",
      "#3f2c35",
      "#aa6e8a",
      "#f5edf1",
      "#c6abb7",
      "#ff78b7"
    ]
  };
  function theme(t) {
    const frame = frameThemes[t] || frameThemes.Purple;
    const barColors = barThemes[t] || barThemes.Purple;
    const barElement = document.getElementById("bar");
    ["--bar-background", "--bar-widget", "--bar-space", "--bar-text", "--bar-muted", "--bar-active"].forEach(function (k, i) {
      barElement.style.setProperty(k, barColors[i]);
    });
    barElement.style.setProperty("--bar-foreground", barColors[5]);
    barElement.style.setProperty("--bar-separator", "#f8b5ff");
    const roles = {"--back":"bg", "--panel":"panel", "--field":"field", "--edge":"edge",
      "--accent":"accent", "--text":"text", "--muted":"muted", "--selection":"panel",
      "--wm-title-active":"panel", "--wm-title-inactive":"inactive",
      "--wm-border-active":"accent", "--wm-border-inactive":"edge",
      "--wm-border-moved":"accent", "--wm-button":"field", "--wm-text":"text"};
    Object.keys(roles).forEach(function (k) {
      document.documentElement.style.setProperty(k, frame[roles[k]]);
    });
  }
  function wallpaper() {
    const w = document.getElementById("wall");
    const panel = P.state.desktopPanel || {};
    w.style.backgroundImage = P.state.wallpaper === "default" ? "" : P.state.wallpaper ? "url(" + JSON.stringify(P.state.wallpaper) + ")" : "none";
    w.style.backgroundColor = panel.color || "";
    w.style.backgroundSize = ({Fill:"cover", Fit:"contain", Stretch:"100% 100%", Center:"auto", Tile:"auto"})[panel.style] || "";
    w.style.backgroundRepeat = panel.style === "Tile" ? "repeat" : panel.style ? "no-repeat" : "";
  }
  window.applyDesktopTheme = theme;
  function visible() {
    return windows.filter(function (w) {
      return w.ws === workspace && !w.min;
    });
  }
  function redraw() {
    windows.forEach(function (w) {
      w.el.hidden = w.min || w.ws !== workspace;
      w.el.classList.toggle("focus", w === focus);
      w.el.classList.toggle("moved", !!w.moved);
    });
    bar.replaceChildren();
    for (let i = 0; i < count(); i++) {
      const b = el("button", "[●]");
      b.classList.toggle("active", i === workspace);
      b.title = "Workspace " + (i + 1);
      b.onclick = function () {
        switchWorkspace(i);
      };
      bar.append(b);
    }
    group.replaceChildren();
    group.hidden = true;
    updateDock();
  }
  function raise(w) {
    if (!w) return;
    workspace = w.ws;
    w.min = false;
    w.moved = false;
    focus = w;
    w.el.style.zIndex = String(++z);
    redraw();
  }
  function refocus() {
    focus = visible().sort(function (a, b) {
      return Number(b.el.style.zIndex) - Number(a.el.style.zIndex);
    })[0] || null;
    if (focus) focus.moved = false;
    redraw();
  }
  function switchWorkspace(i) {
    if (i < 0 || i >= count()) return;
    workspace = i;
    hideMenu();
    refocus();
  }
  function close(w) {
    w.scaling?.disconnect();
    P.dispose(w.client);
    w.el.remove();
    const i = windows.indexOf(w);
    if (i >= 0) windows.splice(i, 1);
    refocus();
  }
  function maximize(w) {
    if (w.restore) {
      Object.assign(w.el.style, w.restore);
      w.restore = null;
    } else {
      w.restore = {
        left: w.el.style.left,
        top: w.el.style.top,
        width: w.el.style.width,
        height: w.el.style.height
      };
      Object.assign(w.el.style, {
        left: "5px",
        top: "38px",
        width: Math.max(260, root.clientWidth - 10) + "px",
        height: Math.max(140, root.clientHeight - 45) + "px"
      });
    }
    const glyph = w.el.querySelector('[data-frame-icon="max"] path');
    if (glyph) glyph.setAttribute("d", w.restore ? "M4 6H10V12H4ZM6 4H12V10H10" : "M4 4H12V12H4Z");
    raise(w);
  }
  function bindPointer(target, w, resize) {
    target.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || !resize && e.target.closest("button")) return;
      e.preventDefault();
      raise(w);
      const r = w.el.getBoundingClientRect(),
        x = e.clientX,
        y = e.clientY;
      target.setPointerCapture(e.pointerId);
      function move(ev) {
        const dx = ev.clientX - x,
          dy = ev.clientY - y;
        if (resize) {
          w.el.style.width = Math.max(260, Math.min(root.clientWidth - r.left, r.width + dx)) + "px";
          w.el.style.height = Math.max(140, Math.min(root.clientHeight - r.top, r.height + dy)) + "px";
        } else {
          w.el.style.left = Math.max(0, Math.min(root.clientWidth - 60, r.left + dx)) + "px";
          w.el.style.top = Math.max(35, Math.min(root.clientHeight - 25, r.top + dy)) + "px";
        }
      }
      function end() {
        target.removeEventListener("pointermove", move);
        target.removeEventListener("pointerup", end);
        target.removeEventListener("pointercancel", end);
      }
      target.addEventListener("pointermove", move);
      target.addEventListener("pointerup", end);
      target.addEventListener("pointercancel", end);
    });
  }
  const appShortcuts = {
    term: {label:"Alt / Super + Enter"},
    runner: {label:"Alt + R"},
    screenshot: {label:"Alt + P"}
  };
  function toggleContentScaling(w) {
    if (!w) return;
    if (w.scaling) {
      w.scaling.disconnect();
      w.scaling = null;
      if (w.scaleStyle == null) w.client.removeAttribute("style");
      else w.client.setAttribute("style", w.scaleStyle);
      return;
    }
    const client = w.client;
    const width = client.clientWidth, height = client.clientHeight;
    if (!width || !height) return;
    w.scaleStyle = client.getAttribute("style");
    Object.assign(client.style, {
      position:"absolute", left:"0", top:w.el.querySelector(".titlebar").offsetHeight + "px",
      width:width + "px", height:height + "px", transformOrigin:"top left"
    });
    function resizeContent() {
      const titleHeight = w.el.querySelector(".titlebar").offsetHeight;
      client.style.transform = "scale(" + (w.el.clientWidth / width) + "," +
        (Math.max(1, w.el.clientHeight - titleHeight) / height) + ")";
    }
    resizeContent();
    w.scaling = new ResizeObserver(resizeContent);
    w.scaling.observe(w.el);
  }
  let keyboardCaptured = false;
  let keyboardCapturePending = false;
  let keyboardStatus = "";
  function releaseKeyboardCapture() {
    navigator.keyboard?.unlock?.();
    keyboardCaptured = false;
  }
  async function toggleKeyboardCapture() {
    if (keyboardCapturePending) return;
    if (keyboardCaptured) {
      releaseKeyboardCapture();
      if (document.fullscreenElement === root) await document.exitFullscreen().catch(() => {});
      keyboardStatus = "Keyboard capture disabled.";
      renderDesktopInfo();
      return;
    }
    if (!window.isSecureContext || !navigator.keyboard?.lock || !root.requestFullscreen) {
      keyboardStatus = "Keyboard Lock is unavailable in this browser.";
      renderDesktopInfo();
      return;
    }
    keyboardCapturePending = true;
    keyboardStatus = "Requesting keyboard capture…";
    renderDesktopInfo();
    try {
      if (document.fullscreenElement !== root) await root.requestFullscreen();
      await navigator.keyboard.lock(["Enter", "Tab", "F4", "KeyL", "KeyS", "KeyR",
        "KeyP", "AltLeft", "AltRight", "MetaLeft", "MetaRight",
        "Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6"]);
      if (document.fullscreenElement !== root) {
        releaseKeyboardCapture();
        keyboardStatus = "Fullscreen ended.";
      } else {
        keyboardCaptured = true;
        keyboardStatus = "Keyboard capture enabled. Hold Esc to exit fullscreen.";
      }
    } catch (error) {
      releaseKeyboardCapture();
      keyboardStatus = "Keyboard capture denied or unavailable: " + error.message;
      if (document.fullscreenElement === root) await document.exitFullscreen().catch(() => {});
    } finally {
      keyboardCapturePending = false;
      renderDesktopInfo();
    }
  }
  document.addEventListener("fullscreenchange", () => {
    if (document.fullscreenElement !== root && keyboardCaptured) {
      releaseKeyboardCapture();
      keyboardStatus = "Keyboard capture disabled.";
      renderDesktopInfo();
    }
  });
  function renderDesktopInfo() {
    const panel = document.getElementById("desktop-system-info");
    const header = el("header", "System Info");
    const facts = el("div", "GnuChanWM · GnuChanOS", "desktop-info-facts");
    const scroll = el("div", null, "desktop-info-scroll");
    const capture = button(keyboardCaptured ? "Release keyboard" : "Capture keyboard", toggleKeyboardCapture);
    capture.className = "desktop-info-capture";
    capture.disabled = keyboardCapturePending || (!keyboardCaptured &&
      (!window.isSecureContext || !navigator.keyboard?.lock || !root.requestFullscreen));
    const captureStatus = el("div", keyboardStatus || (capture.disabled ?
      "Keyboard Lock is unavailable in this browser." : "Fullscreen permission required."), "desktop-info-facts");
    captureStatus.setAttribute("role", "status");
    scroll.append(capture, captureStatus);
    const iso = button("GnuChanOS ISO Download", () => window.GnuISO.open());
    iso.className = "desktop-info-capture";
    scroll.append(iso, el("h3", "Keyboard shortcuts"));
    Object.values(appShortcuts).forEach(shortcut => {
      const id = Object.keys(appShortcuts).find(k => appShortcuts[k] === shortcut);
      const row = el("div", null, "desktop-info-row");
      row.append(el("span", app(id)?.name || id), el("kbd", shortcut.label));
      scroll.append(row);
    });
    [["Alt / Super + Tab", "Switch windows"], ["Alt / Super + F4", "Close window"],
     ["Alt / Super + L", "Lock screen"], ["Alt + S", "Screen saver"],
     ["Alt + Shift + S", "Scale window content"],
     ["Super + 1–6 / Ctrl + Alt + 1–6", "Switch workspace"],
     ["Super + Shift + 1–6", "Move window to workspace"],
     ["Ctrl + Alt + R", "Refresh desktop settings"],
     ["Alt + Shift + P", "Screenshot area"]].forEach(([key, label]) => {
      const row = el("div", null, "desktop-info-row");
      row.append(el("span", label), el("kbd", key)); scroll.append(row);
    });
    scroll.append(el("h3", "Programs"));
    P.catalog.slice().sort((a,b) => a.name.localeCompare(b.name)).forEach(a => {
      const row = el("div", null, "desktop-info-row");
      if (a.launchable) {
        const link = button(a.name, () => open(a.id));
        link.className = "desktop-info-program";
        row.append(link);
      } else row.append(el("span", a.name));
      if (appShortcuts[a.id]) row.append(el("kbd", appShortcuts[a.id].label));
      scroll.append(row);
    });
    panel.replaceChildren(header, facts, scroll);
  }
  function open(id) {
    if (window.GnuBoot?.active) return;
    const a = app(id);
    if (!a) return;
    hideMenu();
    switcher.hidden = true;
    const existing = windows.find(function (w) {
      return w.id === id && w.ws === workspace;
    });
    if (existing) {
      raise(existing);
      return;
    }
    const elw = el("section", null, "win"),
      title = el("header", null, "titlebar"),
      name = el("span", a.name),
      client = el("div", null, "client"),
      grip = el("div", null, "resize");
    client.dataset.program = id;
    const offset = windows.length % 8,
      width = Math.min(id === "gcl" ? 1200 : id === "record" ? 960 : id === "sound" || id === "settings" ? 840 : id === "term" ? 670 : 780, Math.max(260, root.clientWidth - 32)),
      height = Math.min(id === "gcl" ? 760 : id === "record" ? 720 : id === "sound" ? 700 : id === "settings" ? 580 : id === "term" ? 400 : 520, Math.max(140, root.clientHeight - 62));
    Object.assign(elw.style, {
      left: Math.min(35 + offset * 24, Math.max(0, root.clientWidth - width)) + "px",
      top: Math.min(50 + offset * 21, Math.max(36, root.clientHeight - height)) + "px",
      width: width + "px",
      height: height + "px"
    });
    const w = {
      id: id,
      name: a.name,
      el: elw,
      client: client,
      ws: workspace,
      min: false,
      restore: null
    };
    const min = button("–", function () {
      w.min = true;
      refocus();
    });
    min.title = "Minimize";
    const max = button("□", function () {
      maximize(w);
    });
    max.title = "Maximize";
    const exit = button("×", function () {
      close(w);
    });
    exit.title = "Close";
    function frameIcon(control, kind) {
      control.textContent = "";
      control.setAttribute("aria-label", control.title);
      control.dataset.frameIcon = kind;
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 16 16");
      svg.setAttribute("aria-hidden", "true");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", {min:"M4 12H12", max:"M4 4H12V12H4Z", close:"M4 4L12 12M12 4L4 12"}[kind]);
      svg.append(path); control.append(svg);
    }
    frameIcon(min, "min"); frameIcon(max, "max"); frameIcon(exit, "close");
    title.append(name, min, max, exit);
    elw.append(title, client, grip);
    layer.append(elw);
    windows.push(w);
    elw.addEventListener("pointerdown", function () {
      if (focus !== w) raise(w);
    });
    title.ondblclick = function (e) {
      if (!e.target.closest("button")) maximize(w);
    };
    bindPointer(title, w, false);
    bindPointer(grip, w, true);
    try {
      P.render(id, client);
    } catch (e) {
      client.textContent = "Unable to open " + a.name + ": " + e.message;
    }
    raise(w);
  }
  function hideMenu() {
    menu.hidden = true;
  }
  function showMenu(x, y) {
    switcher.hidden = true;
    menu.hidden = false;
    menu.replaceChildren();
    const cats = ["system", "GnuChan", "Internet", "Multimedia", "Graphics", "Office", "Development", "Settings", "System", "Utilities"];
    const tabs = el("div", null, "tabs"), list = el("div", null, "menu-items");
    const category = {
      browser:"Internet", network:"Internet", wifi:"Internet", bluetooth:"Settings",
      sound:"Multimedia", player:"Multimedia", record:"Multimedia", video:"Multimedia",
      videorecord:"Multimedia", videoedit:"Multimedia", images:"Graphics", screenshot:"Graphics",
      text:"Office", gcl:"Development", desktop:"Settings", settings:"Settings", dock:"Settings",
      wm:"Settings", files:"System", disk:"System", software:"System", top:"System",
      term:"Utilities", runner:"Utilities", fetch:"Utilities", welcome:"GnuChan", lancher:"GnuChan",
      dm:"GnuChan", lock:"GnuChan", saver:"GnuChan", plymouth:"GnuChan", notifications:"GnuChan"
    };
    function position() {
      menu.style.left = Math.max(0, Math.min(x, root.clientWidth - menu.offsetWidth - 4)) + "px";
      menu.style.top = Math.max(36, Math.min(y, root.clientHeight - menu.offsetHeight - 4)) + "px";
    }
    function draw(c) {
      menuCategory = c;
      tabs.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("active", b.textContent === c);
      });
      list.replaceChildren();
      if (c === "system") {
        ["lock screen", "logout", "suspend", "reboot", "shutdown", "edit mode"].forEach(function (name) {
          list.append(button(name, function () {
            if (name === "lock screen") { hideMenu(); session("lock"); }
            else if (name === "edit mode") open("settings");
            else if (name === "logout" || name === "reboot" || name === "shutdown") {
              hideMenu();
              while (windows.length) close(windows[windows.length - 1]);
              if (name === "logout") window.GnuBoot.login();
              else if (name === "reboot") window.GnuBoot.reboot();
              else window.GnuBoot.shutdown();
            } else { hideMenu(); message(name + " is unavailable in the browser demo."); }
          }));
        });
      } else {
        const matches = P.apps.filter(function (a) { return category[a.id] === c; })
          .sort(function (a, b) { return a.name.localeCompare(b.name); });
        if (!matches.length) list.append(el("span", "(nothing here yet)", "menu-empty"));
        matches.forEach(function (a) { list.append(button(a.name, function () { open(a.id); })); });
      }
      position();
    }
    cats.forEach(function (c) { tabs.append(button(c, function () { draw(c); })); });
    menu.append(tabs, list);
    draw(menuCategory);
  }
  // The native dock is raised from the bottom strip and lowered after 400 ms.
  let dockRevealed = false, dockHideTimer = 0, dockKeyboard = false;
  function setDockRevealed(show) {
    clearTimeout(dockHideTimer);
    dockHideTimer = 0;
    dockRevealed = Boolean(show && P.state.dock && !window.GnuBoot?.active && !document.fullscreenElement);
    dock.dataset.revealed = String(dockRevealed);
    dock.inert = !dockRevealed;
  }
  function scheduleDockHide() {
    if (!dockRevealed || dockHideTimer) return;
    dockHideTimer = setTimeout(function () {
      dockHideTimer = 0;
      if (!dockKeyboard) setDockRevealed(false);
    }, 400);
  }
  function dockPointer(e) {
    if (!P.state.dock || window.GnuBoot?.active || document.fullscreenElement) {
      setDockRevealed(false);
      return;
    }
    const atEdge = e.clientY >= document.documentElement.clientHeight - 3;
    const overDock = dockRevealed && dock.contains(e.target);
    if (atEdge || overDock) setDockRevealed(true);
    else if (!dockKeyboard) scheduleDockHide();
  }
  document.addEventListener("pointermove", dockPointer, { passive: true });
  dockEdge.addEventListener("pointerdown", function () { setDockRevealed(true); });
  dockEdge.addEventListener("focus", function () {
    if (!P.state.dock || window.GnuBoot?.active) return;
    dockKeyboard = true;
    setDockRevealed(true);
  });
  function dockFocusChanged() {
    setTimeout(function () {
      dockKeyboard = document.activeElement === dockEdge || dock.contains(document.activeElement);
      if (!dockKeyboard) scheduleDockHide();
    }, 0);
  }
  dockEdge.addEventListener("focusout", dockFocusChanged);
  dock.addEventListener("focusout", dockFocusChanged);
  dock.addEventListener("pointerenter", function () { if (dockRevealed) setDockRevealed(true); });
  dock.addEventListener("pointerleave", function () { if (!dockKeyboard) scheduleDockHide(); });
  document.addEventListener("pointerout", function (e) {
    if (!e.relatedTarget && !dockKeyboard) scheduleDockHide();
  });
  document.addEventListener("fullscreenchange", function () { setDockRevealed(false); });
  window.addEventListener("blur", function () { dockKeyboard = false; setDockRevealed(false); });

  function updateDock() {
    const colors = window.GnuAppColors?.palette("dock", P.state);
    if (colors) {
      dock.style.setProperty("--dock-bg", colors.back);
      dock.style.setProperty("--dock-edge", colors.edge);
      dock.style.setProperty("--dock-field", colors.field);
      dock.style.setProperty("--dock-text", colors.text);
      dock.style.setProperty("--dock-accent", colors.accent);
    }

    dock.hidden = !P.state.dock;
    dockEdge.hidden = !P.state.dock;
    if (!P.state.dock) setDockRevealed(false);
    dock.replaceChildren();
    dock.style.setProperty("--icon-size", (P.state.iconSize || 48) + "px");
    dock.style.setProperty("--dock-scale", String(1 + 18 / (P.state.iconSize || 48)));
    function add(id, label, src) {
      const b = button("", function () {
          open(id);
        }),
        img = el("img");
      img.src = src || P.icon(app(id));
      img.alt = "";
      b.title = label;
      b.setAttribute("aria-label", label);
      b.append(img);
      dock.append(b);
    }
    add("settings", "settings", "./icons/settings.png");
    add("term", "terminal", "./icons/terminal.png");
    if (P.state.showRunning !== false) {
      windows.filter(function (w) {
        return w.ws === workspace && !["settings", "term"].includes(w.id);
      }).forEach(function (w) {
        add(w.id, w.name);
      });
    }
  }
  function message(text) {
    if (window.GnuNativeNotification) { window.GnuNativeNotification.show(text); return; }
    const n = el("div", text, "notice");
    root.append(n);
    setTimeout(function () {
      n.remove();
    }, 3000);
  }
  function session(id) {
    hideMenu();
    switcher.hidden = true;
    if (id === "lock") window.GnuBoot.lock();
    else if (id === "saver") window.GnuBoot.saver();
  }
  function switchWindows() {
    const list = windows.filter(function (w) {
      return w.ws === workspace;
    });
    if (!list.length) return;
    if (switcher.hidden) {
      switcher.hidden = false;
      switchIndex = Math.max(0, list.indexOf(focus));
    }
    switchIndex = (switchIndex + 1) % list.length;
    switcher.replaceChildren();
    list.forEach(function (w, i) {
      const b = button(w.name, function () {
        raise(w);
        switcher.hidden = true;
      });
      b.classList.toggle("selected", i === switchIndex);
      switcher.append(b);
    });
  }
  root.addEventListener("contextmenu", function (e) {
    if (e.target === root || e.target.id === "wall" || e.target.id === "windows") {
      e.preventDefault();
      showMenu(e.clientX, e.clientY);
    }
  });
  root.addEventListener("pointerdown", function (e) {
    if (!menu.hidden && !menu.contains(e.target)) hideMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (window.GnuISO?.isOpen || !overlay.hidden || window.GnuBoot?.active || e.getModifierState("AltGraph")) return;
    const key = e.key.toLowerCase();
    const alt = e.altKey && !e.ctrlKey && !e.metaKey;
    const superKey = e.metaKey && !e.altKey && !e.ctrlKey;
    const primary = alt || superKey;
    const digit = /^Digit[1-6]$/.test(e.code) ? Number(e.code.slice(-1)) :
      /^[1-6]$/.test(e.key) ? Number(e.key) : 0;
    function handled(action, repeat = false) {
      e.preventDefault();
      e.stopPropagation();
      if (!e.repeat || repeat) action();
    }
    if (primary && !e.shiftKey && key === "enter") {
      handled(() => open("term"));
    } else if (primary && !e.shiftKey && key === "f4") {
      handled(() => { if (focus) close(focus); });
    } else if (primary && !e.shiftKey && key === "tab") {
      handled(switchWindows, true);
    } else if (primary && !e.shiftKey && key === "l") {
      handled(() => session("lock"));
    } else if (alt && e.shiftKey && key === "s") {
      handled(() => toggleContentScaling(focus));
    } else if (alt && !e.shiftKey && key === "s") {
      handled(() => session("saver"));
    } else if (primary && !e.shiftKey && key === "r") {
      handled(() => open("runner"));
    } else if (e.ctrlKey && e.altKey && !e.metaKey && !e.shiftKey && key === "r") {
      handled(() => {
        theme(P.state.theme); wallpaper(); renderDesktopInfo();
        message("Desktop settings refreshed.");
      });
    } else if (alt && key === "p") {
      handled(() => {
        open("screenshot");
        if (e.shiftKey) {
          const win = windows.find(w => w.id === "screenshot" && w.ws === workspace);
          const area = win && [...win.client.querySelectorAll("button")].find(b => b.textContent === "Area");
          area?.click();
        }
      });
    } else if (key === "printscreen") {
      handled(() => open("screenshot"));
    } else if (digit && ((superKey) || (e.ctrlKey && e.altKey && !e.metaKey))) {
      handled(() => {
        const index = digit - 1;
        if (e.shiftKey && focus && index < count()) {
          focus.ws = index; focus.moved = true; refocus();
        } else if (!e.shiftKey) switchWorkspace(index);
      });
    } else if (key === "escape") {
      hideMenu(); switcher.hidden = true;
    }
  }, true);
  document.addEventListener("keyup", function (e) {
    if ((e.key === "Alt" || e.key === "Meta") && !switcher.hidden) {
      const list = windows.filter(w => w.ws === workspace);
      raise(list[switchIndex]);
      switcher.hidden = true;
    }
  }, true);
  window.addEventListener("blur", () => { switcher.hidden = true; });
  function clock() {
    const d = new Date(),
      pad = function (n) {
        return String(n).padStart(2, "0");
      };
    document.getElementById("clock").textContent = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
  }
  renderDesktopInfo();
  window.GnuDesktop = {
    open: open,
    message: message,
    session: session,
    wallpaper: wallpaper,
    workspaces: function () {
      workspace = Math.min(workspace, count() - 1);
      refocus();
    },
    updateDock: updateDock,
    closeRoot: function (r) {
      const w = windows.find(function (x) {
        return x.client === r;
      });
      if (w) close(w);
    }
  };
  theme(P.theme);
  wallpaper();
  redraw();
  clock();
  setInterval(clock, 1000);
  window.GnuBoot.start();
})();
