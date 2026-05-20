/**
 * GNUCHANOS — üst çubuk dil seçici + kabuk metinleri.
 * localStorage: gnuchanos_locale (tr|en|de|…)
 */
(function gnuchanosI18n() {
  const LS = "gnuchanos_locale";
  const LANGS = [
    { code: "tr", label: "TR · Türkçe" },
    { code: "en", label: "EN · English" },
    { code: "de", label: "DE · Deutsch" },
    { code: "fr", label: "FR · Français" },
    { code: "es", label: "ES · Español" },
    { code: "it", label: "IT · Italiano" },
    { code: "pt", label: "PT · Português" },
    { code: "ru", label: "RU · Русский" },
    { code: "ja", label: "JA · 日本語" },
    { code: "ko", label: "KO · 한국어" },
    { code: "zh", label: "ZH · 中文" },
    { code: "ar", label: "AR · العربية" },
  ];

  const CLOCK_LOCALE = {
    tr: "tr-TR",
    en: "en-GB",
    de: "de-DE",
    fr: "fr-FR",
    es: "es-ES",
    it: "it-IT",
    pt: "pt-PT",
    ru: "ru-RU",
    ja: "ja-JP",
    ko: "ko-KR",
    zh: "zh-CN",
    ar: "ar",
  };

  /** @type {Record<string, Record<string, string>>} */
  const BUNDLES = {};

  // Fallback EN bundle (used if JSON load fails)
  const EN_FALLBACK = {
    lang_label: "Language",
    vol_title: "Volume (PulseAudio)",
    shortcuts_hint: "CLOSE OR OPEN PRESS ` · ALT+SPACE launcher",
    shortcuts_aria: "Shortcuts (desktop reference)",
    sh_pulse: "PulseAudio",
    sh_music: "Music Player",
    sh_library: "Game Library",
    sh_wall: "Wallpaper Manager",
    sh_editor: "Text Editor",
    sh_calc: "Calculator",
    sh_alarm: "Alarm",
    sh_timer: "TIMER",
    footer_aria: "Status bar (decorative)",
    ft_temp: "Temp:",
    ft_cpu: "CPU:",
    ft_ram: "RAM:",
    ft_net: "NetSpeed:",
    desktop_aria: "GNUCHANOS window area — drag title bar, resize bottom-right corner",
    ln_title: "Launcher",
    ln_placeholder: "Filter…",
    ln_aria: "Launcher",
    ws_dot_aria: "Workspace {{n}}",
    ws_dots_title: "Workspaces",
    workspace_prefix: "WorkStation",
    modal_close: "Close",
    mp_title: "PulseAudio",
    mp_note: "Browser session: beeps and alarm sounds. YouTube audio is separate inside iframe.",
    mp_vol: "Master volume",
    mp_mute: "Mute",
    mm_title: "Music Player",
    mw_title: "Wallpaper Manager",
    mw_note: "Preset or your own image / URL.",
    mw_def: "Default",
    mw_svg: "Forest SVG",
    mw_grad: "Gradient only",
    mw_file_l: "Image file",
    mw_file_btn: "Choose file…",
    mw_file_st: "No file selected yet",
    mw_url_l: "Image URL",
    mw_url_ph: "https://… (HTTPS only)",
    mw_url_https_err: "Only https:// image URLs are accepted.",
    mw_apply: "Apply URL",
    mw_clear: "Clear custom",
    me_title: "Text Editor",
    me_ph: "Notes…",
    me_save: "Save",
    me_saved: "Saved.",
    mc_title: "Calculator",
    mc_eval_err: "Err",
    ma_title: "Alarm",
    mt_title: "TIMER",
    mt_note: "Stopwatch: lap log.",
    mt_go: "Start / Pause",
    mt_lap: "Lap",
    mt_reset: "Reset",
    win_welcome: "Welcome",
    wm_welcome_loading: "Loading…",
    wm_welcome_err: "Could not read welcome-message.html.",
    wm_drag_title: "Drag · double-click to maximize / restore",
    wm_win_maximize: "Fill desktop",
    wm_win_restore: "Restore previous size",
    wm_close: "Close",
    wm_resize: "Resize",
    music_load_err: "Music UI could not be loaded.",
    lib_js_missing: "games-library.js did not load — Game Library is unavailable.",
    wm_game_fallback: "Game",
    pulse_win_note: "Browser session: volume slider.",
    lib_loading: "Loading library…",
    lib_brand_title: "Game Library",
    lib_search_ph: "Search title or slug…",
    lib_list_aria: "Game list",
    lib_empty_title: "No results",
    lib_empty_hint: "Change the search or clear the box.",
    lib_empty_cat_title: "Empty catalog",
    lib_empty_cat_hint: "There are no games to list in this file.",
    lib_no_match_title: "No matches",
    lib_no_match_hint: "Try another search or clear the box.",
    lib_play: "PLAY",
    lib_store: "Store",
    lib_browser: "Browser",
    lib_desc: "Description",
    lib_tags: "Tags",
    lib_summary: "Overview",
    lib_catalog: "Catalog",
    lib_other: "Other",
    lib_browse_random_lab: "Random picks — click to select on the left",
    lib_browse_search_line: "Search: «{{q}}» · {{len}} matches (first {{m}} on the left)",
    lib_browse_trunc: "{{len}} games — showing first {{m}} on the left",
    lib_browse_pick: "{{len}} games — select one on the left",
    lib_seg_summary: "Segment summary",
    lib_no_data: "No data",
    lib_browse_desc_p1: "Click a title in the left list for details and play.",
    lib_browse_desc_p2: "Use ↓ / ↑ in the search box to move in the list; Enter to play.",
    lib_no_genre_summary: "No genre summary",
    lib_stats_langs: "Languages",
    lib_stats_platform: "Platform",
    lib_howto: "How to play:",
    lib_no_desc: "No description.",
    lib_list_prefix: "List: {{name}}",
    lib_play_tip_ok: "Play in separate window (Enter)",
    lib_play_tip_no: "No play URL",
    lib_count_none: "No matches.",
    lib_count_trunc: "{{shown}} / {{total}} shown — try a narrower search.",
    lib_count_all: "{{n}} games",
    lib_load_more: "+{{next}} more ({{left}} left)",
    lib_err_title: "Could not load",
    lib_err_hint: "games.json could not be read or is invalid.",
    wall_win_tablist_aria: "Wallpaper",
    wall_win_tab_ready: "Ready wallpapers",
    wall_win_tab_manual: "Manual add",
    wall_win_ready_hint: "Click an item in the list — scroll to see all presets.",
    wall_win_manual_hint: "Add your own wallpaper with a file or image URL.",
    music_shuffle_title: "Shuffle",
    music_prev_title: "Previous",
    music_pp_title: "Pause / resume",
    music_next_title: "Next",
    music_repeat_0: "Repeat: off",
    music_repeat_1: "Repeat: all",
    music_repeat_2: "Repeat: one track",
    music_hint: "Queue — one YouTube URL per line (save at the bottom like Text Editor).",
    music_ta_placeholder: "https://www.youtube.com/watch?v=…",
    music_play_btn: "Save and play",
    music_meta_playlist: "Playlist",
    music_meta_video: "Video",
    music_list_prefix: "List",
    music_artist_youtube: "YouTube",
    music_no_line: "No current line",
    music_queue_empty: "Queue is empty.",
    music_no_valid_yt: "No valid YouTube link.",
    music_no_prev: "No previous track.",
    music_queue_done: "End of queue.",
    music_load_queue_first: "Load the queue first.",
    music_queue_pos: "Track {{cur}} / {{total}}",
    music_iframe_title: "YouTube",
    alarm_hint: "Short beep when the countdown ends.",
    alarm_dial_aria: "Duration",
    alarm_lab_h: "Hour",
    alarm_lab_m: "Min",
    alarm_lab_s: "Sec",
    alarm_go: "Start",
    alarm_stop: "Stop",
    alarm_step_h_dec: "Decrease hour",
    alarm_step_h_inc: "Increase hour",
    alarm_step_m_dec: "Decrease minute",
    alarm_step_m_inc: "Increase minute",
    alarm_step_s_dec: "Decrease second",
    alarm_step_s_inc: "Increase second",
    alarm_load_err: "Alarm UI could not be loaded.",
  };

  // Populate initial BUNDLES with fallback EN
  BUNDLES.en = EN_FALLBACK;

  /**
   * Dynamically load language JSON files from languages/ directory
   * If loading fails, BUNDLES.en already contains the fallback
   */
  async function loadLanguages() {
    const langCodes = LANGS.map((l) => l.code);
    for (const code of langCodes) {
      try {
        const response = await fetch(`./languages/${code}.json`);
        if (response.ok) {
          const data = await response.json();
          BUNDLES[code] = data;
        }
      } catch (err) {
        // Silently fail - use fallback (EN_FALLBACK for all languages)
        if (!BUNDLES[code]) {
          BUNDLES[code] = { ...EN_FALLBACK };
        }
      }
    }
  }

  let current = "en";

  function normalize(code) {
    const c = String(code || "").toLowerCase();
    return LANGS.some((L) => L.code === c) ? c : "en";
  }

  function getLocale() {
    return current;
  }

  function T(key, vars) {
    const b = BUNDLES[current] || BUNDLES.en;
    const fb = BUNDLES.en;
    let s = b[key] ?? fb[key] ?? key;
    if (vars && typeof s === "string") {
      Object.keys(vars).forEach((k) => {
        s = s.split("{{" + k + "}}").join(String(vars[k]));
      });
    }
    return s;
  }

  function applyDom() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!key) return;
      const v = T(key);
      if (el instanceof HTMLInputElement && el.type !== "hidden") {
        if (el.type === "search" || el.type === "text" || el.type === "url") {
          el.placeholder = v;
        }
      } else if (el instanceof HTMLTextAreaElement) {
        el.placeholder = v;
      } else {
        el.textContent = v;
      }
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      const key = el.getAttribute("data-i18n-title");
      if (key) el.title = T(key);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      if (key) el.setAttribute("aria-label", T(key));
    });
    document.querySelectorAll("[data-i18n-value]").forEach((el) => {
      const key = el.getAttribute("data-i18n-value");
      if (key && "value" in el) el.value = T(key);
    });

    const shMap = [
      ["pulse", "sh_pulse"],
      ["music", "sh_music"],
      ["library", "sh_library"],
      ["wall", "sh_wall"],
      ["editor", "sh_editor"],
      ["calc", "sh_calc"],
      ["alarm", "sh_alarm"],
      ["timer", "sh_timer"],
    ];
    shMap.forEach(([id, k]) => {
      const row = document.querySelector(`#shortcuts-list li[data-app="${id}"] .shortcut-btn`);
      if (row) row.textContent = T(k);
    });

    const sel = document.getElementById("lang-select");
    if (sel) sel.value = current;

    document.documentElement.lang = current === "zh" ? "zh-CN" : current;
    document.documentElement.dir = current === "ar" ? "rtl" : "ltr";

    if (typeof window.__gnuchanosRefreshWinTitles === "function") {
      window.__gnuchanosRefreshWinTitles();
    }

    document.querySelectorAll("[data-gchu-frame]").forEach((el) => {
      el._gchuLibRefreshLocale?.();
      el._gchuWallRefreshLocale?.();
      el._gchuMusicRefreshLocale?.();
      el._gchuAlarmRefreshLocale?.();
      el._gchuTimerRefreshLocale?.();
      el._gchuPulseRefreshLocale?.();
      el._gchuEditorRefreshLocale?.();
      el._gchuCalcRefreshLocale?.();
    });
  }

  function setLocale(code, opts) {
    const next = normalize(code);
    const prev = current;
    current = next;
    try {
      localStorage.setItem(LS, next);
    } catch {
      /* ignore */
    }
    applyDom();
    if (!opts?.silent && prev !== next) {
      window.dispatchEvent(new CustomEvent("gnuchanos-locale", { detail: { locale: next } }));
    }
  }

  function readStoredLocale() {
    try {
      current = normalize(localStorage.getItem(LS) || "en");
    } catch {
      current = "en";
    }
  }

  function bootLangSelect() {
    const sel = document.getElementById("lang-select");
    if (sel && sel.options.length === 0) {
      LANGS.forEach(({ code, label }) => {
        const o = document.createElement("option");
        o.value = code;
        o.textContent = label;
        sel.appendChild(o);
      });
    }
    if (sel) sel.value = current;
    applyDom();
    if (sel && !sel.dataset.gchuLangBound) {
      sel.dataset.gchuLangBound = "1";
      sel.addEventListener("change", () => setLocale(sel.value));
    }
  }

  window.__gnuchanosGetLocale = getLocale;
  window.__gnuchanosT = T;
  window.__gnuchanosSetLocale = setLocale;
  window.__gnuchanosClockLocale = () => CLOCK_LOCALE[current] || "en-GB";

  // Load JSON language files, then initialize UI
  loadLanguages().then(() => {
    readStoredLocale();
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", bootLangSelect);
    } else {
      bootLangSelect();
    }
  });
})();
