(function () {
  "use strict";

  const entries = [["browser", "GnuChanBrowser", "Internet", "web-browser", browser], ["desktop", "GnuChanDesktop", "Settings", "preferences-desktop", desktop], ["disk", "GnuChanDiskManager", "System", "drive-harddisk", disk], ["dm", "GnuChanDM", "System", "system-lock-screen", session], ["dock", "GnuChanDock", "Settings", "settings.png", dockSettings], ["fetch", "GnuChanFetch", "Utilities", "terminal.png", fetchView], ["files", "GnuChanFileManager", "System", "system-file-manager", files], ["images", "GnuChanImageViewer", "Graphics", "image-x-generic", imageViewer], ["lancher", "GnuChanLancher", "GnuChan", "applications-games", lancher], ["lock", "GnuChanLockScreen", "System", "system-lock-screen", session], ["network", "GnuChanNetworkManager", "Settings", "preferences-system-network", network], ["notifications", "GnuChanNotification", "System", "dialog-information", notifications], ["player", "GnuChanPlayer", "Multimedia", "audio-player", player], ["plymouth", "GnuChanPlymouth", "System", "system-monitor", session], ["runner", "GnuChanRunner", "Utilities", "system-run", runner], ["screenshot", "GnuChanScreenShoot", "Graphics", "screenshot-tool", screenshot], ["settings", "GnuChanSettings", "Settings", "settings.png", settings], ["software", "GnuChanSoftwareCenter", "System", "system-software-install", software], ["sound", "GnuChanSound", "Settings", "audio-volume-high", sound], ["record", "GnuChanSoundRecord", "Multimedia", "microphone", record], ["saver", "GnuChanSS", "System", "system-monitor", session], ["term", "GnuChanTerm", "Utilities", "terminal.png", terminal], ["text", "GnuChanTextEditor", "Office", "accessories-text-editor", textEditor], ["top", "GnuChanTop", "System", "system-monitor", top], ["videoedit", "GnuChanVideoEditor", "Multimedia", "applications-multimedia", videoEdit], ["video", "GnuChanVideoPlayer", "Multimedia", "video-player", videoPlayer], ["videorecord", "GnuChanVideoRecorder", "Multimedia", "camera-video", record], ["welcome", "GnuChanWelcome", "GnuChan", "system-help", welcome], ["wifi", "GnuChanWifi", "Settings", "network-wireless", wifi], ["wm", "GnuChanWM", "System", "preferences-desktop", wmSettings], ["bluetooth", "GnuChanBluetooth", "Settings", "bluetooth", bluetooth], ["gcl", "GCL IDE", "Development", "applications-development", ide]];
  const apps = entries.filter(function (e) { return !["dm", "plymouth", "wm", "lock", "saver"].includes(e[0]); }).map(function (e) {
    return {
      id: e[0],
      name: ({browser:"GnuChan Browser", desktop:"GnuChan Desktop", disk:"GnuChan Disk Manager",
        dm:"GnuChan DM", dock:"GnuChan Dock", fetch:"GnuChan Fetch", files:"GnuChan File Manager",
        images:"GnuChan Image Viewer", lancher:"GnuChan Lancher", lock:"GnuChan Lock Screen",
        network:"GnuChan Network Manager", notifications:"GnuChan Notification", player:"GnuChan Player",
        plymouth:"GnuChan Plymouth", runner:"GnuChan Runner", screenshot:"GnuChan Screenshot",
        settings:"GnuChan Settings", software:"GnuChan Software Center", sound:"GnuChan Sound",
        record:"GnuChan Sound Record", saver:"GnuChan Screen Saver", term:"GnuChan Term",
        text:"GnuChan Text Editor (GUI)", top:"GnuChan Top", videoedit:"GnuChan Video Editor",
        video:"GnuChan Video Player", videorecord:"GnuChan Video Recorder", welcome:"GnuChan Welcome",
        wifi:"GnuChan Wi-Fi", wm:"GnuChan WM", bluetooth:"GnuChan Bluetooth"})[e[0]] || e[1],
      category: e[2],
      icon: e[3],
      render: e[4]
    };
  });
  const defaults = {
    theme: "Purple",
    wallpaper: "default",
    volume: 75,
    mute: false,
    microphone: "Built-in microphone",
    output: "Speakers",
    wifi: true,
    ethernet: true,
    bluetooth: false,
    ssid: "",
    paired: [],
    dns: "1.1.1.1",
    dock: true,
    files: {
      "/home/gnuchanos": null,
      "/home/gnuchanos/Documents": null,
      "/home/gnuchanos/Pictures": null,
      "/home/gnuchanos/Music": null,
      "/home/gnuchanos/Videos": null,
      "/home/gnuchanos/Documents/Welcome.txt": "Welcome to GnuChanOS.\n"
    },
    packages: ["GnuChanWM", "GnuChanTerm", "GnuChanSettings"],
    notices: [],
    disks: [{
      name: "sda1",
      size: 48,
      fs: "ext4",
      mount: "/"
    }, {
      name: "sda2",
      size: 8,
      fs: "swap",
      mount: ""
    }]
  };
  let state;
  try {
    state = Object.assign(structuredClone(defaults), JSON.parse(localStorage.getItem("gnuchanos-native-demo") || "{}"));
  } catch (_) {
    state = structuredClone(defaults);
  }
  // Preserve files from earlier web demos when switching the home directory.
  Object.keys(state.files).filter(function (path) {
    return path === "/home/guest" || path.startsWith("/home/guest/");
  }).forEach(function (path) {
    const destination = "/home/gnuchanos" + path.slice("/home/guest".length);
    if (!(destination in state.files)) {
      state.files[destination] = state.files[path];
      delete state.files[path];
    }
  });
  if (!("/home/gnuchanos" in state.files)) state.files["/home/gnuchanos"] = null;
  if (!("/home" in state.files)) state.files["/home"] = null;
  const media = new Map();
  const disposers = new WeakMap();
  function persist() {
    try {
      const saved = Object.assign({}, state, {
        files: Object.fromEntries(Object.entries(state.files).filter(function (pair) {
          return !media.has(pair[0]);
        }))
      });
      localStorage.setItem("gnuchanos-native-demo", JSON.stringify(saved));
    } catch (_) {/* Storage can be unavailable in private browsing. */}
    window.applyDesktopTheme?.(state.theme);
    document.querySelectorAll(".client[data-program]").forEach(function (root) {
      window.GnuAppColors?.apply(root, root.dataset.program, state);
    });
    window.GnuDesktop?.updateDock();
  }
  function node(tag, text, cls) {
    const n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function append(parent, ...children) {
    children.forEach(function (c) {
      if (c) parent.append(c);
    });
    return parent;
  }
  function btn(text, action) {
    const b = node("button", text);
    b.type = "button";
    b.onclick = action;
    return b;
  }
  function field(value, type) {
    const f = node("input");
    f.type = type || "text";
    f.value = value ?? "";
    return f;
  }
  function select(values, value, action) {
    const s = node("select");
    values.forEach(function (v) {
      const o = node("option", v);
      o.value = v;
      s.append(o);
    });
    s.value = value;
    s.onchange = function () {
      action?.(s.value);
    };
    return s;
  }
  function line(...items) {
    return append(node("div", null, "line"), ...items);
  }
  function tools(...items) {
    return append(node("div", null, "tools"), ...items);
  }
  function note(t) {
    return node("p", t, "sub");
  }
  function title(t) {
    return node("h1", t);
  }
  function label(t, c) {
    return append(node("label", null, "field"), node("span", t), c);
  }
  function check(t, value, action) {
    const c = field("", "checkbox");
    c.checked = value;
    c.onchange = function () {
      action(c.checked);
    };
    return label(t, c);
  }
  function set(k, v) {
    state[k] = v;
    persist();
  }
  function pane(root) {
    root.replaceChildren();
    const p = node("div", null, "pane");
    root.append(p);
    return p;
  }
  function open(id) {
    window.GnuDesktop.open(id);
  }
  function message(t) {
    window.GnuDesktop.message(t);
  }
  function table(headers, rows, pick) {
    const t = node("table"),
      h = node("thead"),
      hr = node("tr"),
      body = node("tbody");
    headers.forEach(function (v) {
      hr.append(node("th", v));
    });
    h.append(hr);
    rows.forEach(function (r, i) {
      const tr = node("tr");
      r.forEach(function (v) {
        tr.append(node("td", String(v ?? "")));
      });
      if (pick) {
        tr.tabIndex = 0;
        const choose = function () {
          body.querySelectorAll("tr").forEach(function (n) {
            n.classList.remove("selected");
          });
          tr.classList.add("selected");
          pick(i);
        };
        tr.onclick = choose;
        tr.onkeydown = function (e) {
          if (e.key === "Enter") choose();
        };
      }
      body.append(tr);
    });
    return append(t, h, body);
  }
  function tabs(names, initial, render) {
    const wrap = node("div", null, "pane"),
      bar = node("div", null, "tabs"),
      content = node("div", null, "content");
    function choose(name) {
      bar.querySelectorAll("button").forEach(function (b) {
        b.classList.toggle("active", b.textContent === name);
      });
      content.replaceChildren();
      render(content, name);
    }
    names.forEach(function (n) {
      bar.append(btn(n, function () {
        choose(n);
      }));
    });
    append(wrap, bar, content);
    choose(initial || names[0]);
    return wrap;
  }
  function cleanup(root, fn) {
    const previous = disposers.get(root);
    disposers.set(root, function () {
      try { previous?.(); } finally { fn(); }
    });
  }
  function dispose(root) {
    disposers.get(root)?.();
    disposers.delete(root);
  }
  function download(name, blob) {
    const u = URL.createObjectURL(blob),
      a = node("a");
    a.href = u;
    a.download = name;
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(u);
    }, 1500);
  }
  function parent(p) {
    return p.slice(0, p.lastIndexOf("/")) || "/";
  }
  function basename(p) {
    return p.split("/").pop() || "/";
  }
  function normalize(p) {
    const parts = [];
    p.split("/").forEach(function (s) {
      if (s === "..") parts.pop();else if (s && s !== ".") parts.push(s);
    });
    return "/" + parts.join("/");
  }
  function children(p) {
    return Object.keys(state.files).filter(function (q) {
      return q !== p && parent(q) === p;
    }).sort(function (a, b) {
      return (state.files[a] === null ? 0 : 1) - (state.files[b] === null ? 0 : 1) || a.localeCompare(b);
    });
  }
  function directory(p) {
    return p === "/" || p === "/home" || p in state.files && state.files[p] === null;
  }
  function appOpenFile(p) {
    if (media.has(p)) {
      const type = media.get(p).type;
      const id = type.startsWith("image/") ? "images" : type.startsWith("audio/") ? "player" : "video";
      open(id);
      window.dispatchEvent(new CustomEvent("gnu-file", {
        detail: {
          path: p,
          id: id
        }
      }));
    } else {
      open("text");
      window.dispatchEvent(new CustomEvent("gnu-file", {
        detail: {
          path: p,
          id: "text"
        }
      }));
    }
  }
  function fileListener(root, fn) {
    const listener = function (e) {
      if (e.detail.id === root.dataset.program) fn(e.detail.path);
    };
    window.addEventListener("gnu-file", listener);
    cleanup(root, function () {
      window.removeEventListener("gnu-file", listener);
    });
  }
  function menuBar(groups) {
    const bar = node("div", null, "program-menu");
    Object.entries(groups).forEach(function (pair) {
      const menu = node("details"),
        summary = node("summary", pair[0]),
        list = node("div", null, "program-menu-list");
      pair[1].forEach(function (item) {
        list.append(btn(item[0], function () {
          menu.open = false;
          item[1]();
        }));
      });
      append(menu, summary, list);
      bar.append(menu);
    });
    return bar;
  }
  function browser(root) {
    const p = pane(root),
      pages = [],
      tabbar = node("div", null, "tabs"),
      address = field(""),
      frame = node("iframe", null, "screen");
    frame.title = "Web page";
    frame.setAttribute("sandbox", "allow-scripts allow-forms allow-popups");
    let current = 0;
    function navigate(url, push) {
      if (url === "gnuchan://home") {
        frame.removeAttribute("src");
        const colors = window.GnuAppColors.palette("browser", state);
        frame.srcdoc = '<body style="background:' + colors.back + ';color:' + colors.text + ';font:16px monospace;padding:24px"><h2>GnuChanBrowser</h2><p>Enter an HTTPS address to browse.</p></body>';
      } else {
        try {
          const u = new URL(url);
          if (u.protocol !== "https:") throw Error();
          url = u.href;
        } catch (_) {
          message("Enter a valid HTTPS address.");
          return;
        }
        frame.removeAttribute("srcdoc");
        frame.src = url;
      }
      address.value = url;
      if (push) {
        pages[current].history.splice(pages[current].index + 1);
        pages[current].history.push(url);
        pages[current].index++;
      }
    }
    function drawTabs() {
      tabbar.replaceChildren();
      pages.forEach(function (t, i) {
        const b = btn(t.history[t.index] === "gnuchan://home" ? "New tab" : t.history[t.index], function () {
          current = i;
          drawTabs();
          navigate(t.history[t.index], false);
        });
        b.classList.toggle("active", i === current);
        tabbar.append(b);
      });
      tabbar.append(btn("+", function () {
        pages.push({
          history: ["gnuchan://home"],
          index: 0
        });
        current = pages.length - 1;
        drawTabs();
        navigate("gnuchan://home", false);
      }));
    }
    pages.push({
      history: ["gnuchan://home"],
      index: 0
    });
    function step(d) {
      const t = pages[current],
        i = t.index + d;
      if (i >= 0 && i < t.history.length) {
        t.index = i;
        navigate(t.history[i], false);
        drawTabs();
      }
    }
    address.onkeydown = function (e) {
      if (e.key === "Enter") {
        navigate(address.value, true);
        drawTabs();
      }
    };
    const bookmarks = node("div", null, "bookmark-bar");
    let zoom = 1;
    function newTab() {
      pages.push({
        history: ["gnuchan://home"],
        index: 0
      });
      current = pages.length - 1;
      drawTabs();
      navigate("gnuchan://home", false);
    }
    function closeTab() {
      if (pages.length === 1) {
        window.GnuDesktop.closeRoot(root);
        return;
      }
      pages.splice(current, 1);
      current = Math.min(current, pages.length - 1);
      drawTabs();
      navigate(pages[current].history[pages[current].index], false);
    }
    function reload() {
      navigate(pages[current].history[pages[current].index], false);
    }
    function bookmark() {
      const url = address.value;
      if (!url.startsWith("https://")) return;
      bookmarks.append(btn(url, function () {
        navigate(url, true);
        drawTabs();
      }));
    }
    append(p, menuBar({
      File: [["New tab", newTab], ["Close tab", closeTab], ["Quit", function () {
        window.GnuDesktop.closeRoot(root);
      }]],
      View: [["Back", function () {
        step(-1);
      }], ["Forward", function () {
        step(1);
      }], ["Reload", reload], ["Home", function () {
        navigate("gnuchan://home", true);
        drawTabs();
      }], ["Zoom in", function () {
        zoom = Math.min(2, zoom + .1);
        frame.style.zoom = zoom;
      }], ["Zoom out", function () {
        zoom = Math.max(.5, zoom - .1);
        frame.style.zoom = zoom;
      }], ["Reset zoom", function () {
        zoom = 1;
        frame.style.zoom = 1;
      }]]
    }), tools(btn("◀", function () {
      step(-1);
    }), btn("▶", function () {
      step(1);
    }), btn("⟳", function () {
      navigate(address.value, false);
    }), btn("Home", function () {
      navigate("gnuchan://home", true);
      drawTabs();
    }), address, btn("Go", function () {
      navigate(address.value, true);
      drawTabs();
    }), btn("★", bookmark), btn("✚", newTab)), bookmarks, tabbar, frame);
    drawTabs();
    navigate("gnuchan://home", false);
  }
  function fileButton(icon, text, action) {
    const b = btn("", action);
    const img = node("img");
    img.src = "./icons/file-manager/" + icon + ".png";
    img.alt = "";
    b.className = "file-tool";
    b.title = text;
    b.setAttribute("aria-label", text);
    b.append(img);
    return b;
  }
  function files(root) {
    const p = node("div", null, "native-files");
    const tabbar = node("div", null, "nf-tabs");
    const nav = node("div", null, "nf-nav");
    const toolbar = node("div", null, "nf-toolbar");
    const address = field("/home/gnuchanos");
    const filter = field("", "search");
    filter.placeholder = "Search…";
    const side = node("aside", null, "nf-side");
    const list = node("div", null, "nf-list");
    const body = append(node("div", null, "nf-body"), side, list);
    const popup = node("div", null, "nf-popup");
    popup.hidden = true;
    const importer = field("", "file");
    importer.multiple = true; importer.hidden = true;
    let tabs = [{path:"/home/gnuchanos", history:["/home/gnuchanos"], index:0}], active = 0;
    let selected = "", hidden = false, view = "list", clip = null;
    let bookmarks = [], recent = [], expanded = {Places:true, Bookmarks:true, Recent:true, Devices:true};
    function tab() { return tabs[active]; }
    function go(q, push) {
      q = normalize(q);
      if (!directory(q)) { message("Directory not found"); return; }
      const t = tab(); t.path = q; selected = ""; address.value = q;
      if (push) { t.history = t.history.slice(0, t.index + 1); t.history.push(q); t.index++; }
      if (q !== "/") recent = [q].concat(recent.filter(function (x) { return x !== q; })).slice(0, 12);
      draw();
    }
    function switchTab(i) { active = i; selected = ""; address.value = tab().path; draw(); }
    function drawTabs() {
      tabbar.replaceChildren();
      tabs.forEach(function (t, i) {
        const item = node("div", null, "nf-tab" + (i === active ? " active" : ""));
        item.append(btn(basename(t.path) || "File System", function () { switchTab(i); }),
          btn("x", function () {
            if (tabs.length === 1) return;
            tabs.splice(i, 1);
            switchTab(Math.max(0, Math.min(active - (i < active ? 1 : 0), tabs.length - 1)));
          }));
        tabbar.append(item);
      });
      tabbar.append(btn("+", function () {
        const path = tab().path;
        tabs.push({path:path, history:[path], index:0}); switchTab(tabs.length - 1);
      }));
    }
    function group(name, items) {
      const heading = btn((expanded[name] ? "v " : "> ") + name, function () {
        expanded[name] = !expanded[name]; drawSide();
      });
      heading.className = "nf-group"; side.append(heading);
      if (expanded[name]) items.forEach(function (item) {
        const b = btn(item[0], function () { go(item[1], true); });
        b.className = "nf-place" + (item[1] === tab().path ? " active" : ""); side.append(b);
      });
    }
    function drawSide() {
      side.replaceChildren();
      group("Places", [["Home", "/home/gnuchanos"], ["File System", "/"]]);
      group("Bookmarks", bookmarks.map(function (p) { return [basename(p), p]; }));
      group("Recent", recent.map(function (p) { return [basename(p), p]; }));
      group("Devices", []);
    }
    function draw() {
      drawTabs(); drawSide(); list.replaceChildren();
      list.classList.toggle("nf-grid", view !== "list");
      list.classList.toggle("nf-large", view === "large");
      if (view === "list") {
        const head = node("div", null, "nf-columns nf-header");
        ["Name", "Type", "Size"].forEach(function (n) { head.append(node("span", n)); });
        list.append(head);
      }
      const items = children(tab().path).filter(function (q) {
        return (hidden || !basename(q).startsWith(".")) && basename(q).toLowerCase().includes(filter.value.toLowerCase());
      });
      items.forEach(function (q) {
        const dir = directory(q);
        const row = btn("", function () {
          selected = q;
          list.querySelectorAll(".nf-entry").forEach(function (n) { n.classList.toggle("active", n === row); });
        });
        row.className = "nf-entry" + (dir ? " nf-directory" : "") + (selected === q ? " active" : "");
        row.append(node("span", basename(q)), node("span", dir ? "Folder" : "File"),
          node("span", dir ? "—" : String((state.files[q] || "").length || 0) + " B"));
        row.ondblclick = function () { dir ? go(q, true) : appOpenFile(q); };
        row.oncontextmenu = function (e) {
          e.preventDefault(); selected = q; draw();
          const r = p.getBoundingClientRect();
          popup.style.left = Math.max(0, Math.min(e.clientX-r.left, r.width-150)) + "px";
          popup.style.top = Math.max(0, Math.min(e.clientY-r.top, r.height-150)) + "px";
          popup.replaceChildren();
          ["Open", "Rename", "Copy", "Cut", "Paste", "Delete", "Import"].forEach(function (a) {
            popup.append(btn(a, function () { popup.hidden = true; action(a); }));
          });
          popup.hidden = false;
        };
        list.append(row);
      });
    }
    function create(dir) {
      const n = prompt(dir ? "Folder name" : "File name");
      if (!n || n.includes("/") || n === "." || n === "..") return;
      const q = normalize(tab().path + "/" + n);
      if (q in state.files) { message("Already exists"); return; }
      state.files[q] = dir ? null : ""; persist(); draw();
    }
    function move(from, to, copy) {
      if (!from || !to || to in state.files || to.startsWith(from + "/")) return false;
      Object.keys(state.files).filter(function (q) { return q === from || q.startsWith(from + "/"); }).forEach(function (q) {
        const dest = to + q.slice(from.length); state.files[dest] = state.files[q];
        if (media.has(q)) { media.set(dest, media.get(q)); if (!copy) media.delete(q); }
        if (!copy) delete state.files[q];
      });
      return true;
    }
    function action(a) {
      if (a === "Open" && selected) directory(selected) ? go(selected, true) : appOpenFile(selected);
      else if (a === "Rename" && selected) {
        const n = prompt("New name", basename(selected));
        if (n && !n.includes("/") && move(selected, normalize(parent(selected) + "/" + n), false)) selected = "";
      } else if ((a === "Copy" || a === "Cut") && selected) clip = {p:selected, copy:a === "Copy"};
      else if (a === "Paste" && clip && move(clip.p, normalize(tab().path + "/" + basename(clip.p)), clip.copy)) { if (!clip.copy) clip = null; }
      else if (a === "Delete" && selected && confirm("Delete " + selected + "?")) {
        Object.keys(state.files).forEach(function (q) {
          if (q === selected || q.startsWith(selected + "/")) { delete state.files[q]; media.delete(q); }
        }); selected = "";
      } else if (a === "Import") importer.click();
      persist(); draw();
    }
    importer.onchange = async function () {
      for (const f of importer.files) {
        const q = normalize(tab().path + "/" + f.name);
        if (q in state.files) continue;
        if (/^(image|audio|video)\//.test(f.type)) { media.set(q, f); state.files[q] = {type:f.type}; }
        else if (f.size < 1000000) state.files[q] = await f.text();
      }
      importer.value = ""; persist(); draw();
    };
    address.onkeydown = function (e) { if (e.key === "Enter") go(address.value, true); };
    filter.oninput = draw;
    nav.append(fileButton("back", "Back", function () {
      const t = tab(); if (t.index > 0) go(t.history[--t.index], false);
    }), fileButton("forward", "Forward", function () {
      const t = tab(); if (t.index + 1 < t.history.length) go(t.history[++t.index], false);
    }), fileButton("up", "Up", function () { go(parent(tab().path), true); }), address,
      fileButton("go", "Go", function () { go(address.value, true); }));
    toolbar.append(fileButton("new_folder", "New Folder", function () { create(true); }),
      fileButton("new_file", "New File", function () { create(false); }),
      fileButton("hidden", "Hidden files", function () { hidden = !hidden; draw(); }),
      fileButton("bm_add", "Add bookmark", function () {
        if (!bookmarks.includes(tab().path)) bookmarks.push(tab().path); drawSide();
      }), fileButton("bm_remove", "Remove bookmark", function () {
        bookmarks = bookmarks.filter(function (q) { return q !== tab().path; }); drawSide();
      }), fileButton("view_list", "List view", function () { view = "list"; draw(); }),
      fileButton("view_icons", "Icon view", function () { view = "icons"; draw(); }),
      fileButton("view_large", "Large icons", function () { view = "large"; draw(); }), filter);
    p.addEventListener("click", function (e) { if (!popup.contains(e.target)) popup.hidden = true; });
    p.addEventListener("keydown", function (e) { if (e.key === "Escape") popup.hidden = true; });
    p.append(tabbar, nav, toolbar, body, popup, importer);
    root.replaceChildren(p); draw();
  }
  function textEditor(root) {
    const p = pane(root),
      name = field("/home/gnuchanos/Documents/notes.txt"),
      area = node("textarea"),
      status = note("New document");
    function load(q) {
      if (typeof state.files[q] === "string") {
        name.value = q;
        area.value = state.files[q];
      area.dispatchEvent(new Event("input"));
        status.textContent = q;
      } else message("Text file not found");
    }
    function save() {
      const q = normalize(name.value);
      if (!directory(parent(q)) || directory(q)) {
        message("Invalid file path");
        return;
      }
      state.files[q] = area.value;
      set("files", state.files);
      name.value = q;
      status.textContent = "Saved " + q;
    }
    const menu = tools(btn("New", function () {
      area.value = "";
      name.value = "/home/gnuchanos/Documents/untitled.txt";
    }), btn("Open", function () {
      const q = prompt("File path", name.value);
      if (q) load(normalize(q));
    }), btn("Save", save), btn("Save As", function () {
      download(basename(name.value), new Blob([area.value], {
        type: "text/plain"
      }));
    }), name);
    area.oninput = function () {
      status.textContent = "Modified";
    };
    area.onkeydown = function (e) {
      if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        save();
      }
    };
    append(p, menu, area, status);
    fileListener(root, function (q) {
      load(q);
    });
  }
  const executableNames = {
    browser:"GnuChanBrowser", desktop:"GnuChanDesktop", disk:"GnuChanDiskManager",
    dm:"GnuChanDM", dock:"GnuChanDock", fetch:"GnuChanFetch", files:"GnuChanFileManager",
    images:"GnuChanImageViewer", lancher:"GnuChanLancher", lock:"GnuChanLockScreen",
    network:"GnuChanNetworkManager", notifications:"GnuChanNotification", player:"GnuChanPlayer",
    plymouth:"GnuChanPlymouth", runner:"GnuChanRunner", screenshot:"GnuChanScreenShoot",
    settings:"GnuChanSettings", software:"GnuChanSoftwareCenter", sound:"GnuChanSound",
    record:"GnuChanSoundRecord", saver:"GnuChanSS", term:"GnuChanTerm",
    text:"GnuChanTextEditor", top:"GnuChanTop", videoedit:"GnuChanVideoEditor",
    video:"GnuChanVideoPlayer", videorecord:"GnuChanVideoRecorder", welcome:"GnuChanWelcome",
    wifi:"GnuChanWifi", wm:"GnuChanWM", bluetooth:"GnuChanBluetooth", gcl:"gcl"
  };
  function resolveApplication(name) {
    function key(value) {
      return String(value).trim().split("/").pop().replace(/\.exe$/i, "").replace(/[^a-z0-9]/gi, "").toLowerCase();
    }
    const target = key(name);
    const aliases = {gnuchansl:"lock", gnuchanlauncher:"lancher", gnuchanscreensaver:"saver",
      gnuchanscreenshot:"screenshot", gclide:"gcl"};
    return apps.find(function (a) {
      return key(executableNames[a.id]) === target || key(a.name) === target ||
        key(a.id) === target || aliases[target] === a.id;
    });
  }
  function terminal(root) {
    const p = pane(root),
      out = node("pre", "GnuChanTerm\n", "console"),
      command = field(""),
      promptText = node("span", "gnuchanos@gnuchanos:~ $");
    let cwd = "/home/gnuchanos",
      history = [],
      index = 0;
    function print(t) {
      out.textContent += t + "\n";
      out.scrollTop = out.scrollHeight;
    }
    function run(s) {
      const words = s.trim().split(/\s+/),
        op = words.shift(),
        arg = words.join(" "),
        q = normalize(arg.startsWith("/") ? arg : cwd + "/" + arg);
      switch (op) {
        case "":
          break;
        case "help":
          print("help  pwd  ls  cd  cat  clear  fetch  open  apps");
          print("Applications can also be started by name. Use apps to list them.");
          break;
        case "pwd":
          print(cwd);
          break;
        case "ls":
          print(children(arg ? q : cwd).map(basename).join("  "));
          break;
        case "cd":
          if (directory(arg ? q : "/home/gnuchanos")) cwd = arg ? q : "/home/gnuchanos";else print("Directory not found");
          break;
        case "cat":
          if (typeof state.files[q] === "string") print(state.files[q]);else print("File not found");
          break;
        case "clear":
          out.textContent = "";
          break;
        case "fetch":
          print("GnuChanOS\nDesktop: GnuChanWM\nTerminal: GnuChanTerm\nSession: Web demo");
          break;
        case "apps":
          print(Object.values(executableNames).sort(function (a, b) { return a.localeCompare(b); }).join("\n"));
          break;
        case "open":
          {
            const a = resolveApplication(arg);
            if (a) open(a.id);else print("Application not found: " + arg);
            break;
          }
        default:
          {
            const a = resolveApplication(op);
            if (a) open(a.id);else print("Command not found: " + op);
          }
      }
      promptText.textContent = "gnuchanos@gnuchanos:" + (cwd === "/home/gnuchanos" ? "~" : cwd) + " $";
    }
    command.onkeydown = function (e) {
      if (e.key === "Enter") {
        const s = command.value;
        print(promptText.textContent + " " + s);
        history.push(s);
        index = history.length;
        command.value = "";
        run(s);
      }
      if (e.key === "Tab") {
        e.preventDefault();
        const prefix = command.value.trim().toLowerCase();
        const matches = Object.values(executableNames).filter(function (n) { return n.toLowerCase().startsWith(prefix); });
        if (matches.length === 1) command.value = matches[0];
        else if (matches.length > 1) print(matches.join("  "));
      }
      if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        index = Math.max(0, Math.min(history.length, index + (e.key === "ArrowUp" ? -1 : 1)));
        command.value = history[index] || "";
      }
    };
    append(p, out, line(promptText, command));
  }
  function desktop(root) {
    root.replaceChildren(tabs(["Wallpaper", "Displays"], "Wallpaper", function (c, t) {
      if (t === "Wallpaper") {
        const preview = node("div", null, "wall-preview"),
          upload = field("", "file");
        upload.accept = "image/*";
        preview.style.backgroundImage = 'url("./assets/desktop.png")';
        upload.onchange = function () {
          const f = upload.files[0];
          if (!f) return;
          const r = new FileReader();
          r.onload = function () {
            set("wallpaper", String(r.result));
            window.GnuDesktop.wallpaper();
            preview.style.backgroundImage = "url(" + JSON.stringify(state.wallpaper) + ")";
          };
          r.readAsDataURL(f);
        };
        append(c, title("Wallpaper"), preview, label("Wallpaper image", upload), btn("Restore default", function () {
          set("wallpaper", "default");
          window.GnuDesktop.wallpaper();
          preview.style.backgroundImage = 'url("./assets/desktop.png")';
        }));
      } else {
        append(c, title("Display configuration"), node("div", "1 · Primary", "monitor"), label("Resolution", select(["1920 × 1080", "1366 × 768", "2560 × 1440"], state.resolution || "1920 × 1080", function (v) {
          set("resolution", v);
        })), check("Second display", "second" in state ? state.second : false, function (v) {
          set("second", v);
        }));
      }
    }));
  }
  function settings(root) {
    window.GnuNativeUI.settings(root);
  }
  function range(v, fn) {
    const r = field(String(v), "range");
    r.min = "0";
    r.max = "150";
    r.oninput = function () {
      fn(Number(r.value));
    };
    return r;
  }
  function sound(root) {
    const p = pane(root),
      status = note("PipeWire devices");
    append(p, title("GnuChan Sound"), status, label("Output device", select(["Speakers", "Headphones", "HDMI"], state.output, function (v) {
      set("output", v);
    })), label("Volume", range(state.volume, function (v) {
      set("volume", v);
    })), check("Mute", state.mute, function (v) {
      set("mute", v);
    }), label("Input device", select(["Built-in microphone", "USB microphone"], state.microphone, function (v) {
      set("microphone", v);
    })));
  }
  function network(root) {
    const p = pane(root),
      list = node("div", null, "box"),
      dns = field(state.dns);
    function draw() {
      list.replaceChildren(table(["Interface", "Type", "State"], [["eth0", "Ethernet", state.ethernet ? "UP" : "DOWN"], ["wlan0", "Wi-Fi", state.wifi ? "UP" : "DOWN"]]));
    }
    append(p, title("Network"), list, check("Ethernet", state.ethernet, function (v) {
      set("ethernet", v);
      draw();
    }), check("Wi-Fi", state.wifi, function (v) {
      set("wifi", v);
      draw();
    }), label("DNS server", dns), tools(btn("Apply", function () {
      if (!/^(\d{1,3}\.){3}\d{1,3}$/.test(dns.value) || dns.value.split(".").some(function (n) {
        return +n > 255;
      })) {
        message("Invalid IPv4 address");
        return;
      }
      set("dns", dns.value);
    }), btn("Wi-Fi", function () {
      open("wifi");
    }), btn("DPI settings", function () {
      message("DPI settings require the native system.");
    })));
    draw();
  }
  function wifi(root) {
    const p = pane(root),
      list = node("div", null, "content box"),
      names = ["GnuChan Home", "GnuChan Guest", "Studio Wi-Fi"];
    let chosen = -1;
    function draw() {
      list.replaceChildren(table(["SSID", "Signal", "Security", "Status"], names.map(function (n, i) {
        return [n, ["90%", "65%", "42%"][i], i === 1 ? "Open" : "WPA2", state.ssid === n ? "Connected" : ""];
      }), function (i) {
        chosen = i;
      }));
    }
    append(p, title("Wi-Fi"), check("Wi-Fi enabled", state.wifi, function (v) {
      set("wifi", v);
    }), list, tools(btn("Connect", function () {
      if (!state.wifi) {
        message("Enable Wi-Fi first");
        return;
      }
      if (chosen >= 0) {
        set("ssid", names[chosen]);
        draw();
      }
    }), btn("Forget", function () {
      if (chosen >= 0 && state.ssid === names[chosen]) {
        set("ssid", "");
        draw();
      }
    }), btn("Rescan", draw), btn("Restart", function () {
      set("ssid", "");
      draw();
    })));
    draw();
  }
  function bluetooth(root) {
    const p = pane(root),
      list = node("div", null, "content box"),
      names = ["GnuChan Headphones", "Wireless Keyboard", "Bluetooth Mouse"];
    let chosen = 0,
      connected = new Set();
    function draw() {
      list.replaceChildren(table(["Device", "Paired", "Connected"], names.map(function (n) {
        return [n, state.paired.includes(n) ? "Yes" : "No", connected.has(n) ? "Yes" : "No"];
      }), function (i) {
        chosen = i;
      }));
    }
    function act(fn) {
      return function () {
        if (!state.bluetooth) {
          message("Enable Bluetooth first");
          return;
        }
        fn(names[chosen]);
        persist();
        draw();
      };
    }
    append(p, title("Bluetooth"), check("Controller enabled", state.bluetooth, function (v) {
      set("bluetooth", v);
    }), list, tools(btn("Scan", act(function () {
      message("Scan complete");
    })), btn("Pair", act(function (n) {
      if (!state.paired.includes(n)) state.paired.push(n);
    })), btn("Connect", act(function (n) {
      if (state.paired.includes(n)) connected.add(n);else message("Pair first");
    })), btn("Disconnect", act(function (n) {
      connected.delete(n);
    })), btn("Remove", act(function (n) {
      state.paired = state.paired.filter(function (x) {
        return x !== n;
      });
      connected.delete(n);
    }))));
    draw();
  }
  function disk(root) {
    const p = pane(root),
      list = node("div", null, "content box"),
      bar = node("div", null, "partition"),
      actions = node("aside", null, "side");
    let chosen = 0;
    function draw() {
      list.replaceChildren(table(["DEVICE", "SIZE", "TYPE", "FS", "MOUNT"], state.disks.map(function (d) {
        return [d.name, d.size + " GiB", "Partition", d.fs, d.mount || "—"];
      }), function (i) {
        chosen = i;
        synchronise();
      }));
      bar.replaceChildren();
      state.disks.forEach(function (d) {
        const n = node("span", d.name);
        n.style.flex = d.size;
        const types = {ext4:"BarExt", ntfs:"BarNtfs", fat32:"BarFat", swap:"BarSwap"};
        const color = {BarExt:"#4a90d9", BarNtfs:"#5cb85c", BarFat:"#f0ad4e", BarSwap:"#9b59b6", BarOther:"#7b6b8e"};
        n.style.backgroundColor = color[types[d.fs] || "BarOther"];
        bar.append(n);
      });
      synchronise();
    }
    function synchronise() {
      actions.querySelectorAll("button").forEach(function (b) {
        b.disabled = !state.disks[chosen];
      });
    }
    function change(fn) {
      return function () {
        const d = state.disks[chosen];
        if (d && fn(d) !== false) {
          persist();
          draw();
        }
      };
    }
    append(actions, node("strong", "Actions"), btn("Refresh", draw), btn("Mount / Unmount", change(function (d) {
      d.mount = d.mount ? "" : "/mnt/" + d.name;
    })), btn("New partition", function () {
      const size = Number(prompt("Size in GiB", "8"));
      if (size > 0 && size <= 64) {
        state.disks.push({
          name: "sda" + (state.disks.length + 1),
          size: size,
          fs: "ext4",
          mount: ""
        });
        persist();
        draw();
      }
    }), btn("Format ext4", change(function (d) {
      if (d.mount) {
        message("Unmount first");
        return false;
      }
      if (confirm("Format virtual partition?")) d.fs = "ext4";else return false;
    })), btn("Delete partition", change(function (d) {
      if (d.mount) {
        message("Unmount first");
        return false;
      }
      if (!confirm("Delete virtual partition?")) return false;
      state.disks.splice(chosen, 1);
      chosen = 0;
    })));
    append(p, line(title("GnuChan Disk Manager")), bar, append(node("div", null, "split"), list, actions), note("Virtual block devices"));
    draw();
  }
  function software(root) {
    const p = pane(root),
      search = field("", "search"),
      list = node("div", null, "content box");
    let selected = "";
    const names = apps.map(function (a) {
      return a.name;
    });
    function draw() {
      const n = names.filter(function (x) {
        return x.toLowerCase().includes(search.value.toLowerCase());
      });
      list.replaceChildren(table(["Package", "Status"], n.map(function (x) {
        return [x, state.packages.includes(x) ? "Installed" : "Available"];
      }), function (i) {
        selected = n[i];
      }));
    }
    search.placeholder = "Search packages";
    search.oninput = draw;
    append(p, title("Software Center"), search, list, tools(btn("Install", function () {
      if (selected && !state.packages.includes(selected)) {
        state.packages.push(selected);
        persist();
        draw();
      }
    }), btn("Remove", function () {
      state.packages = state.packages.filter(function (n) {
        return n !== selected;
      });
      persist();
      draw();
    }), btn("Check & Update", function () {
      message("Demo catalog is up to date.");
    })));
    draw();
  }
  function notifications(root) {
    const p = pane(root),
      list = node("div", null, "content box"),
      text = field("");
    function draw() {
      list.replaceChildren(...state.notices.map(function (n) {
        return note(n);
      }));
    }
    append(p, title("Notifications"), list, tools(text, btn("Send", function () {
      if (text.value.trim()) {
        state.notices.unshift(text.value);
        text.value = "";
        persist();
        draw();
      }
    }), btn("Clear", function () {
      state.notices = [];
      persist();
      draw();
    })));
    draw();
  }
  function runner(root) {
    const p = pane(root),
      search = field("", "search"),
      list = node("div", null, "content box");
    let category = "GnuChan";
    const categories = ["System", "GnuChan", "Internet", "Multimedia", "Graphics", "Office", "Development", "Settings", "Utilities"];
    function draw() {
      list.replaceChildren();
      apps.filter(function (a) {
        return a.id !== "runner" && a.category === category && a.name.toLowerCase().includes(search.value.toLowerCase());
      }).forEach(function (a) {
        list.append(btn(a.name, function () {
          open(a.id);
          window.GnuDesktop.closeRoot(root);
        }));
      });
    }
    const bar = node("div", null, "tabs");
    categories.forEach(function (c) {
      bar.append(btn(c, function () {
        category = c;
        draw();
      }));
    });
    search.placeholder = "Search applications";
    search.oninput = function () {
      if (search.value) {
        list.replaceChildren();
        apps.filter(function (a) {
          return a.name.toLowerCase().includes(search.value.toLowerCase());
        }).forEach(function (a) {
          list.append(btn(a.name, function () {
            open(a.id);
          }));
        });
      } else draw();
    };
    append(p, search, bar, list);
    draw();
  }
  function fetchView(root) {
    const p = pane(root);
    append(p, append(node("div", null, "split"), Object.assign(node("img"), {
      src: "./icons/terminal.png",
      width: 130,
      height: 130
    }), append(node("div"), title("GnuChanOS"), node("p", "OS: GnuChanOS\nDesktop: GnuChanWM\nTerminal: GnuChanTerm\nSession: Web demo"))));
  }
  function top(root) {
    const p = pane(root),
      list = node("div", null, "content box"),
      procs = ["GnuChanWM", "GnuChanDock", "GnuChanTerm"];
    let selected = -1;
    function draw() {
      list.replaceChildren(table(["Process", "CPU", "RSS MB"], procs.map(function (n, i) {
        return [n, [4, 2, 1][i % 3] + "%", [48, 32, 18][i % 3]];
      }), function (i) {
        selected = i;
      }));
    }
    const cpu = node("progress");
    cpu.max = 100;
    cpu.value = 24;
    const ram = node("progress");
    ram.max = 100;
    ram.value = 38;
    append(p, label("CPU", cpu), label("Memory", ram), list, btn("End process", function () {
      if (selected >= 0) {
        procs.splice(selected, 1);
        selected = -1;
        draw();
      }
    }), note("Demo process metrics"));
    draw();
  }
  function player(root) {
    const p = pane(root),
      audio = node("audio"),
      file = field("", "file"),
      playlist = node("div", null, "playlist"),
      time = node("strong", "00:00"),
      meter = node("div", null, "spectrum");
    file.accept = "audio/*";
    file.multiple = true;
    file.hidden = true;
    let tracks = [],
      index = 0,
      urls = [];
    for (let i = 0; i < 24; i++) meter.append(node("i"));
    function clock() {
      const s = Math.floor(audio.currentTime || 0);
      time.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
    }
    function draw() {
      playlist.replaceChildren();
      tracks.forEach(function (t, i) {
        const b = btn(t.name, function () {
          play(i);
        });
        b.classList.toggle("selected", i === index);
        playlist.append(b);
      });
    }
    function play(i) {
      if (!tracks.length) return;
      index = (i + tracks.length) % tracks.length;
      audio.src = tracks[index].url;
      audio.play().catch(function () {});
      draw();
    }
    file.onchange = function () {
      Array.from(file.files).forEach(function (f) {
        const url = URL.createObjectURL(f);
        urls.push(url);
        tracks.push({
          name: f.name,
          url: url
        });
      });
      file.value = "";
      draw();
    };
    audio.ontimeupdate = clock;
    audio.onended = function () {
      play(index + 1);
    };
    fileListener(root, function (q) {
      const f = media.get(q);
      if (f) {
        const url = URL.createObjectURL(f);
        urls.push(url);
        tracks.push({
          name: basename(q),
          url: url
        });
        play(tracks.length - 1);
      }
    });
    append(p, append(node("div", null, "player-head"), time, meter), node("strong", "Now Playing"), audio, tools(btn("◀◀", function () {
      play(index - 1);
    }), btn("Play / Pause", function () {
      if (!audio.src) play(index);else if (audio.paused) audio.play().catch(function () {});else audio.pause();
    }), btn("Stop", function () {
      audio.pause();
      audio.currentTime = 0;
    }), btn("▶▶", function () {
      play(index + 1);
    })), node("strong", "Playlist"), playlist, tools(btn("Add files", function () {
      file.click();
    }), btn("Remove", function () {
      tracks.splice(index, 1);
      index = 0;
      draw();
    }), btn("Clear", function () {
      audio.pause();
      tracks = [];
      index = 0;
      draw();
    }), file));
    audio.controls = true;
    cleanup(root, function () {
      audio.pause();
      urls.forEach(URL.revokeObjectURL);
    });
  }
  function videoPlayer(root) {
    const p = pane(root),
      video = node("video", null, "screen"),
      file = field("", "file");
    file.accept = "video/*";
    file.hidden = true;
    video.controls = true;
    let url = "";
    file.onchange = function () {
      if (!file.files[0]) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(file.files[0]);
      video.src = url;
    };
    append(p, tools(btn("Open", function () {
      file.click();
    }), btn("Play / Pause", function () {
      if (video.paused) video.play().catch(function () {});else video.pause();
    }), btn("Fullscreen", function () {
      video.requestFullscreen?.();
    }), file), video);
    fileListener(root, function (q) {
      const f = media.get(q);
      if (f) {
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(f);
        video.src = url;
      }
    });
    cleanup(root, function () {
      video.pause();
      if (url) URL.revokeObjectURL(url);
    });
  }
  function imageViewer(root) {
    const p = pane(root),
      canvas = node("canvas", null, "screen"),
      file = field("", "file"),
      ctx = canvas.getContext("2d"),
      status = note("Open an image");
    file.accept = "image/*";
    file.hidden = true;
    let loaded = false,
      zoom = 1,
      url = "";
    function load(f) {
      if (!f) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(f);
      const img = new Image();
      img.onload = function () {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        loaded = true;
        status.textContent = img.width + " × " + img.height;
      };
      img.src = url;
    }
    file.onchange = function () {
      load(file.files[0]);
    };
    fileListener(root, function (q) {
      load(media.get(q));
    });
    function transform(rotate) {
      if (!loaded) return;
      const old = node("canvas");
      old.width = canvas.width;
      old.height = canvas.height;
      old.getContext("2d").drawImage(canvas, 0, 0);
      if (rotate) {
        canvas.width = old.height;
        canvas.height = old.width;
        ctx.translate(canvas.width, 0);
        ctx.rotate(Math.PI / 2);
      } else {
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(old, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
    append(p, menuBar({
      File: [["Open", function () {
        file.click();
      }], ["Save As", function () {
        if (loaded) canvas.toBlob(function (b) {
          if (b) download("image.png", b);
        });
      }]],
      View: [["Fit", function () {
        zoom = 1;
        canvas.style.objectFit = "contain";
      }]],
      Edit: [["Rotate clockwise", function () {
        transform(true);
      }], ["Flip horizontal", function () {
        transform(false);
      }]]
    }), tools(btn("Open", function () {
      file.click();
    }), btn("Save As", function () {
      if (loaded) canvas.toBlob(function (b) {
        if (b) download("image.png", b);
      });
    }), btn("Rotate", function () {
      transform(true);
    }), btn("Flip", function () {
      transform(false);
    }), btn("Zoom +", function () {
      zoom = Math.min(4, zoom * 1.25);
      canvas.style.objectFit = "none";
      canvas.style.objectPosition = "center";
    }), btn("Fit", function () {
      zoom = 1;
      canvas.style.objectFit = "contain";
    }), file), canvas, status);
    cleanup(root, function () {
      if (url) URL.revokeObjectURL(url);
    });
  }
  function record(root) {
    const p = pane(root),
      videoMode = root.dataset.program === "videorecord",
      preview = node(videoMode ? "video" : "audio", null, "screen"),
      status = note("Ready"),
      results = node("div");
    preview.controls = true;
    preview.muted = videoMode;
    let stream = null,
      rec = null,
      chunks = [],
      url = "";
    function stopTracks() {
      stream?.getTracks().forEach(function (t) {
        t.stop();
      });
      stream = null;
    }
    function stop() {
      if (rec && rec.state !== "inactive") rec.stop();else stopTracks();
    }
    const start = btn("Record", async function () {
      try {
        if (!navigator.mediaDevices || typeof MediaRecorder === "undefined") throw Error("Capture requires HTTPS and a supported browser.");
        stream = videoMode ? await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        }) : await navigator.mediaDevices.getUserMedia({
          audio: true
        });
        if (!root.isConnected) {
          stopTracks();
          return;
        }
        rec = new MediaRecorder(stream);
        chunks = [];
        rec.ondataavailable = function (e) {
          if (e.data.size) chunks.push(e.data);
        };
        rec.onstop = function () {
          const b = new Blob(chunks, {
            type: rec.mimeType
          });
          stopTracks();
          if (url) URL.revokeObjectURL(url);
          url = URL.createObjectURL(b);
          preview.srcObject = null;
          preview.src = url;
          results.replaceChildren(btn("Download", function () {
            download("recording.webm", b);
          }));
          status.textContent = "Finished";
          start.disabled = false;
          pause.disabled = end.disabled = true;
        };
        stream.getVideoTracks().forEach(function (t) {
          t.onended = stop;
        });
        if (videoMode) {
          preview.srcObject = stream;
          preview.play().catch(function () {});
        }
        rec.start();
        status.textContent = "Recording";
        start.disabled = true;
        pause.disabled = end.disabled = false;
      } catch (e) {
        stopTracks();
        status.textContent = e.message;
      }
    });
    const pause = btn("Pause", function () {
      if (!rec) return;
      if (rec.state === "recording") {
        rec.pause();
        pause.textContent = "Resume";
        status.textContent = "Paused";
      } else if (rec.state === "paused") {
        rec.resume();
        pause.textContent = "Pause";
        status.textContent = "Recording";
      }
    });
    const end = btn("Stop", stop);
    pause.disabled = end.disabled = true;
    append(p, title(videoMode ? "Video Recorder" : "Sound Record"), tools(start, pause, end), preview, status, results);
    cleanup(root, function () {
      stop();
      stopTracks();
      if (url) URL.revokeObjectURL(url);
    });
  }
  function screenshot(root) {
    const p = pane(root),
      canvas = node("canvas", null, "screen"),
      status = note("Choose a screen or window to capture.");
    let ready = false;
    append(p, title("GnuChan ScreenShoot"), tools(btn("Capture", async function () {
      let stream;
      try {
        if (!navigator.mediaDevices?.getDisplayMedia) throw Error("Screen capture requires HTTPS.");
        stream = await navigator.mediaDevices.getDisplayMedia({
          video: true
        });
        const v = node("video");
        v.srcObject = stream;
        v.muted = true;
        await v.play();
        canvas.width = v.videoWidth;
        canvas.height = v.videoHeight;
        canvas.getContext("2d").drawImage(v, 0, 0);
        ready = true;
        status.textContent = canvas.width + " × " + canvas.height;
      } catch (e) {
        status.textContent = e.message;
      } finally {
        stream?.getTracks().forEach(function (t) {
          t.stop();
        });
      }
    }), btn("Save", function () {
      if (ready) canvas.toBlob(function (b) {
        if (b) download("screenshot.png", b);
      });
    })), canvas, status);
  }
  function videoEdit(root) {
    const p = pane(root),
      video = node("video", null, "screen"),
      file = field("", "file"),
      start = field("0", "number"),
      end = field("0", "number"),
      status = note("Open a video to set clip boundaries.");
    file.accept = "video/*";
    file.hidden = true;
    video.controls = true;
    start.min = end.min = "0";
    start.step = end.step = ".01";
    let url = "";
    file.onchange = function () {
      if (!file.files[0]) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(file.files[0]);
      video.src = url;
    };
    video.onloadedmetadata = function () {
      start.value = 0;
      end.value = video.duration.toFixed(2);
      status.textContent = "Set clip boundaries in seconds.";
    };
    video.ontimeupdate = function () {
      if (!video.paused && video.currentTime >= Number(end.value)) video.pause();
    };
    append(p, tools(btn("Open", function () {
      file.click();
    }), btn("Preview", function () {
      if (Number(end.value) > Number(start.value)) {
        video.currentTime = Number(start.value);
        video.play().catch(function () {});
      }
    }), file), video, node("strong", "Timeline"), line(node("span", "Start"), start, node("span", "End"), end), status);
    cleanup(root, function () {
      video.pause();
      if (url) URL.revokeObjectURL(url);
    });
  }
  function lancher(root) {
    const p = pane(root),
      list = node("div", null, "content box"),
      name = field(""),
      profiles = [];
    let chosen = -1;
    function draw() {
      list.replaceChildren(table(["Profile", "Runtime", "Graphics"], profiles.map(function (n) {
        return [n, "Wine", "DXVK"];
      }), function (i) {
        chosen = i;
      }));
    }
    append(p, title("GnuChan Lancher"), list, tools(name, btn("New profile", function () {
      if (name.value.trim()) {
        profiles.push(name.value.trim());
        name.value = "";
        draw();
      }
    }), btn("Remove", function () {
      if (chosen >= 0) {
        profiles.splice(chosen, 1);
        chosen = -1;
        draw();
      }
    }), btn("Run", function () {
      message("Wine execution requires the native GnuChanLancher.");
    })));
    draw();
  }
  function session(root) {
    const p = pane(root),
      id = root.dataset.program;
    const name = apps.find(function (a) {
      return a.id === id;
    }).name;
    append(p, title(name), note("Session preview"), btn("Start", function () {
      window.GnuDesktop.session(id);
    }));
  }
  function dockSettings(root) {
    const p = pane(root);
    append(p, title("GnuChan Dock"), check("Show dock", state.dock, function (v) {
      set("dock", v);
      window.GnuDesktop.updateDock();
    }), label("Icon size", select(["32", "48", "64"], String(state.iconSize || 48), function (v) {
      set("iconSize", Number(v));
      window.GnuDesktop.updateDock();
    })), check("Show running windows", state.showRunning !== false, function (v) {
      set("showRunning", v);
      window.GnuDesktop.updateDock();
    }));
  }
  function wmSettings(root) {
    const p = pane(root);
    append(p, title("GnuChanWM"), note("Window manager"), label("Workspaces", select(["1", "2", "3", "4", "5", "6"], String(state.workspaceCount || 6), function (v) {
      set("workspaceCount", Number(v));
      window.GnuDesktop.workspaces();
    })), btn("Desktop settings", function () {
      open("desktop");
    }), btn("Dock settings", function () {
      open("dock");
    }), note("Right-click the desktop for the system menu. Alt+Enter opens the terminal. Alt+Tab switches windows."));
  }
  function welcome(root) {
    root.replaceChildren(tabs(["Welcome", "Applications", "Configuration", "Settings"], "Welcome", function (c, n) {
      if (n === "Welcome") append(c, title("Welcome to GnuChanOS"), note("Explore GnuChanOS and its desktop applications."), btn("Open GnuChanSettings", function () {
        open("settings");
      }));
      if (n === "Applications") apps.filter(function (a) {
        return a.category === "GnuChan";
      }).forEach(function (a) {
        c.append(btn(a.name, function () {
          open(a.id);
        }));
      });
      if (n === "Configuration") append(c, title("Configuration"), note("GnuChanWM · GnuChanDock · GnuChanSettings"), btn("Desktop", function () {
        open("desktop");
      }));
      if (n === "Settings") append(c, title("Settings"), btn("Open settings", function () {
        open("settings");
      }));
    }));
  }
  function ide(root) {
    window.GnuNativeUI.ide(root);
  }
  window.GnuPrograms = {
    apps: apps,
    catalog: entries.map(function (entry) {
      const app = apps.find(function (item) { return item.id === entry[0]; });
      const systemNames = {dm:"GnuChan DM", plymouth:"GnuChan Plymouth",
        wm:"GnuChan WM", lock:"GnuChan Lock Screen", saver:"GnuChan Screen Saver"};
      return {
        id: entry[0], name: app ? app.name : systemNames[entry[0]],
        category: app ? app.category : "System component", icon: entry[3],
        launchable: Boolean(app)
      };
    }),
    resolveApplication: resolveApplication,
    executables: executableNames,
    state: state,
    icon: function (a) {
      return "./icons/" + (a.icon.endsWith(".png") ? a.icon : a.icon + ".svg");
    },
    render: function (id, root) {
      const a = apps.find(function (x) {
        return x.id === id;
      });
      if (a) {
        window.GnuAppColors?.apply(root, id, state);
        if (window.GnuNativeNotification?.render(id, root)) return;
        if (window.GnuNativeLauncher?.render(id, root)) return;
        if (window.GnuNativeEditor?.render(id, root)) return;
        if (window.GnuNativeSystem?.render(id, root)) return;
        if (window.GnuNativeAudio?.render(id, root)) return;
        a.render(root);
        window.GnuNativeLayouts?.apply(id, root);
        window.GnuNativeMedia?.apply(id, root);
        window.GnuNativeWorkspace?.apply(id, root);
        window.GnuNativeAudio?.enhance(id, root);
      }
    },
    dispose: dispose,
    registerCleanup: cleanup,
    wallpaper: state.wallpaper,
    theme: state.theme,
    persist: persist
  };
})();
