(function () {
  "use strict";
  // Native palettes from GnuChanPlayer, GnuChanVideoEditor and GnuChanVideoRecorder.
  const special = {"player":{"Purple":{"back":"#1a0b2e","panel":"#241033","edge":"#7b2cbf","text":"#e0c3fc","muted":"#9d7bba","accent":"#c77dff","field":"#32143f","selection":"#3a1850"},"Black":{"back":"#101010","panel":"#202020","edge":"#666666","text":"#f5f5f5","muted":"#b8b8b8","accent":"#c4c4c4","field":"#383838","selection":"#303030"},"White":{"back":"#ffffff","panel":"#e8e8e8","edge":"#666666","text":"#171717","muted":"#5a5a5a","accent":"#414141","field":"#d4d4d4","selection":"#cccccc"},"Gray":{"back":"#101010","panel":"#202020","edge":"#666666","text":"#f5f5f5","muted":"#b8b8b8","accent":"#a0a0a0","field":"#383838","selection":"#303030"},"Blue":{"back":"#161e27","panel":"#27323f","edge":"#5e82aa","text":"#ebf0f5","muted":"#a4b4c6","accent":"#55a5ff","field":"#40566f","selection":"#34485c"},"Green":{"back":"#17231a","panel":"#28382c","edge":"#61966f","text":"#ebf2ed","muted":"#a5bdab","accent":"#5bd27a","field":"#41634a","selection":"#35543d"},"Orange":{"back":"#271e16","panel":"#3f3127","edge":"#aa7e5d","text":"#f5efeb","muted":"#c6b2a3","accent":"#ff9c52","field":"#6f543f","selection":"#5d4634"},"Yellow":{"back":"#252214","panel":"#3b3623","edge":"#a09053","text":"#f4f2e9","muted":"#c1ba9f","accent":"#e7c43c","field":"#695f39","selection":"#585030"},"Red":{"back":"#27181a","panel":"#3f292c","edge":"#aa666e","text":"#f5eced","muted":"#c6a7ab","accent":"#ff6678","field":"#6f4449","selection":"#5d383d"},"Pink":{"back":"#271a20","panel":"#3f2c35","edge":"#aa6e8a","text":"#f5edf1","muted":"#c6abb7","accent":"#ff78b7","field":"#6f495b","selection":"#5d3d4c"}},"videoedit":{"Purple":{"back":"#1a0b2e","panel":"#241033","field":"#32143f","edge":"#7b2cbf","text":"#e0c3fc","muted":"#9d7bba","accent":"#c77dff","accentSoft":"#a855f7","header":"#241033","wave1":"#7b2cbf","wave2":"#a855f7","wave3":"#c77dff","wave4":"#e0c3fc"},"Black":{"back":"#101010","panel":"#202020","field":"#2a2a2a","edge":"#666666","text":"#f5f5f5","muted":"#b8b8b8","accent":"#c4c4c4","accentSoft":"#a0a0a0","header":"#202020","wave1":"#666666","wave2":"#888888","wave3":"#aaaaaa","wave4":"#c4c4c4"},"White":{"back":"#ffffff","panel":"#e8e8e8","field":"#d4d4d4","edge":"#666666","text":"#171717","muted":"#5a5a5a","accent":"#414141","accentSoft":"#666666","header":"#e8e8e8","wave1":"#888888","wave2":"#666666","wave3":"#444444","wave4":"#222222"},"Gray":{"back":"#101010","panel":"#202020","field":"#2a2a2a","edge":"#666666","text":"#f5f5f5","muted":"#b8b8b8","accent":"#a0a0a0","accentSoft":"#888888","header":"#202020","wave1":"#666666","wave2":"#888888","wave3":"#a0a0a0","wave4":"#c4c4c4"},"Blue":{"back":"#161e27","panel":"#27323f","field":"#303c4b","edge":"#5e82aa","text":"#ebf0f5","muted":"#a4b4c6","accent":"#55a5ff","accentSoft":"#7dbfff","header":"#27323f","wave1":"#2563eb","wave2":"#55a5ff","wave3":"#7dbfff","wave4":"#a8d4ff"},"Green":{"back":"#17231a","panel":"#28382c","field":"#314435","edge":"#61966f","text":"#ebf2ed","muted":"#a5bdab","accent":"#5bd27a","accentSoft":"#84e09a","header":"#28382c","wave1":"#16a34a","wave2":"#5bd27a","wave3":"#84e09a","wave4":"#aeeebd"},"Orange":{"back":"#271e16","panel":"#3f3127","field":"#4b3b2f","edge":"#aa7e5d","text":"#f5efeb","muted":"#c6b2a3","accent":"#ff9c52","accentSoft":"#ffb47f","header":"#3f3127","wave1":"#ea580c","wave2":"#ff9c52","wave3":"#ffb47f","wave4":"#ffcca8"},"Yellow":{"back":"#252214","panel":"#3b3623","field":"#47412c","edge":"#a09053","text":"#f4f2e9","muted":"#c1ba9f","accent":"#e7c43c","accentSoft":"#efd36b","header":"#3b3623","wave1":"#ca8a04","wave2":"#e7c43c","wave3":"#efd36b","wave4":"#f5e199"},"Red":{"back":"#27181a","panel":"#3f292c","field":"#4b3235","edge":"#aa666e","text":"#f5eced","muted":"#c6a7ab","accent":"#ff6678","accentSoft":"#ff8d9a","header":"#3f292c","wave1":"#dc2626","wave2":"#ff6678","wave3":"#ff8d9a","wave4":"#ffb3bc"},"Pink":{"back":"#271a20","panel":"#3f2c35","field":"#4b353f","edge":"#aa6e8a","text":"#f5edf1","muted":"#c6abb7","accent":"#ff78b7","accentSoft":"#ff99ca","header":"#3f2c35","wave1":"#db2777","wave2":"#ff78b7","wave3":"#ff99ca","wave4":"#ffb9dc"}},"videorecord":{"Purple":{"back":"#1a0b2e","panel":"#241033","field":"#32143f","text":"#e0c3fc","muted":"#9d7bba","accent":"#c77dff","edge":"#7b2cbf"},"Black":{"back":"#101010","panel":"#1a1a1a","field":"#242424","text":"#f5f5f5","muted":"#b8b8b8","accent":"#d0d0d0","edge":"#666666"},"White":{"back":"#f2f2f2","panel":"#ffffff","field":"#e6e6e6","text":"#171717","muted":"#5a5a5a","accent":"#333333","edge":"#999999"},"Gray":{"back":"#1f1f1f","panel":"#2a2a2a","field":"#353535","text":"#f0f0f0","muted":"#bdbdbd","accent":"#d4d4d4","edge":"#7a7a7a"},"Blue":{"back":"#0b1a2e","panel":"#10243d","field":"#17314f","text":"#cfe8ff","muted":"#8fb3d9","accent":"#60a5fa","edge":"#3b82f6"},"Green":{"back":"#0f2416","panel":"#16331f","field":"#1e4228","text":"#d7ffe2","muted":"#95c9a3","accent":"#4ade80","edge":"#22c55e"},"Orange":{"back":"#2a1708","panel":"#3a2110","field":"#4a2b16","text":"#ffe3cc","muted":"#d9b08a","accent":"#fb923c","edge":"#f97316"},"Red":{"back":"#2a0f14","panel":"#3a171d","field":"#4a1f27","text":"#ffd6db","muted":"#d99aa4","accent":"#f87171","edge":"#ef4444"},"Pink":{"back":"#2a1020","panel":"#3a182d","field":"#4a2039","text":"#ffd9ec","muted":"#d9a3c0","accent":"#f472b6","edge":"#ec4899"}}};
  const ids = {
    browser:"GnuChanBrowser", desktop:"GnuChanDesktop", disk:"GnuChanDiskManager", dm:"GnuChanDM",
    dock:"GnuChanDock", fetch:"GnuChanFetch", files:"GnuChanFileManager", images:"GnuChanImageViewer",
    lancher:"GnuChanLancher", lock:"GnuChanSL", network:"GnuChanNetworkManager",
    notifications:"GnuChanNotification", plymouth:"GnuChanPlymouth", runner:"GnuChanRunner",
    screenshot:"GnuChanScreenShoot", software:"GnuChanSoftwareCenter", sound:"GnuChanSound",
    record:"GnuChanSoundRecord", saver:"GnuChanSS", term:"GnuChanTerm", text:"GnuChanTextEditor",
    top:"GnuChanTop", video:"GnuChanVideoPlayer", welcome:"GnuChanWelcome", wifi:"GnuChanWifi",
    wm:"GnuChanWM", bluetooth:"GnuChanBluetooth"
  };
  const roleKeys = {
    back:["Background","Color17","BackgroundColor","ImageBackground"],
    panel:["Panel","Header","BackgroundAlt"],
    field:["Field","FieldFocus","Track"],
    edge:["PanelEdge","Border","Edge","BackgroundEdge","Frame"],
    text:["Text","Title","Color16","Foreground"],
    muted:["TextMuted","TextDim","Muted","Dim","Body"],
    accent:["Accent","PrimaryColor","Cursor"],
    selection:["Selection","FieldActive","ButtonHover"],
    sidebar:["Sidebar"], button:["Button"], hover:["ButtonHover"],
    danger:["Danger","Wrong","Urgent"], connected:["Connected"], disabled:["Disabled"]
  };
  function valid(v) { return typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v); }
  function palette(id, state) {
    const theme = state.theme || "Purple";
    const base = window.GnuSettingsThemes.palettes[theme] || window.GnuSettingsThemes.palettes.Purple;
    const p = {back:base.background, panel:base.panel, field:base.field, edge:base.edge,
      text:base.text, muted:base.muted, accent:base.accent, selection:base.selection,
      sidebar:base.sidebar, button:base.field, hover:base.selection};
    if (special[id]) {
      Object.assign(p, special[id][theme] || special[id].Purple);
      if (id !== "videorecord" && !special[id][theme] && theme !== "Purple") Object.assign(p, {back:base.background,
        panel:base.panel, field:base.selection, edge:base.edge, text:base.text, muted:base.muted, accent:base.accent});
      p.button = p.panel; p.hover = p.selection || p.field;
      return p;
    }
    const app = window.GnuSettingsData.find(function (a) { return a.id === ids[id]; });
    if (!app) return p;
    const colors = {};
    app.rows.forEach(function (row) {
      if (row.type !== 0) return;
      const k = app.id + ":" + row.key + ":" + (row.group || "");
      const role = window.GnuSettingsThemes.roles[k];
      const value = (state.nativeSettings || {})[k] ||
        (theme !== "Purple" && role ? base[role] : row.value);
      if (valid(value)) colors[row.key.toLowerCase()] = value;
    });
    Object.keys(roleKeys).forEach(function (role) {
      const key = roleKeys[role].find(function (k) { return colors[k.toLowerCase()]; });
      if (key) p[role] = colors[key.toLowerCase()];
    });
    if (id === "browser") {
      p.field = base.selection;
      p.button = base.panel;
      p.hover = base.selection;
    }
    // The terminal's Color17 is its text grid, while BarBackground is its status strip.
    if (id === "term") {
      p.panel = colors.barbackground || p.back;
      p.text = colors.color16 || p.text;
      p.accent = colors.cursor || p.accent;
      p.barText = colors.barforeground || p.text;
    }
    return p;
  }
  function apply(root, id, state) {
    if (id === "settings" || id === "gcl") return;
    const p = palette(id, state);
    const vars = {back:"--back",panel:"--panel",field:"--field",edge:"--edge",text:"--text",
      muted:"--muted",accent:"--accent",selection:"--selection",sidebar:"--app-sidebar",
      button:"--app-button",hover:"--app-hover",danger:"--app-danger",connected:"--app-connected",
      disabled:"--app-disabled",barText:"--app-bar-text",header:"--app-header",accentSoft:"--app-accent-soft",
      wave1:"--app-wave1",wave2:"--app-wave2",wave3:"--app-wave3",wave4:"--app-wave4"};
    Object.keys(vars).forEach(function (k) {
      if (valid(p[k])) root.style.setProperty(vars[k], p[k]);
      else root.style.removeProperty(vars[k]);
    });
  }
  window.GnuAppColors = {palette:palette, apply:apply};
})();
