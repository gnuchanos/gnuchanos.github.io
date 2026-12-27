(function () {
  "use strict";
  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function box(cls, ...children) {
    const n = el("div", cls);
    n.append(...children);
    return n;
  }
  function button(text, action, title) {
    const n = el("button", "gn-media-button", text);
    n.type = "button";
    if (title) { n.title = title; n.setAttribute("aria-label", title); }
    n.onclick = action;
    return n;
  }
  function range(max, value, label) {
    const n = el("input", "gn-media-range");
    n.type = "range"; n.min = 0; n.max = max; n.value = value;
    n.setAttribute("aria-label", label);
    function fill() { n.style.setProperty("--range-fill", (100 * Number(n.value) / max) + "%"); }
    n.addEventListener("input", fill); fill();
    return n;
  }
  function clock(t) {
    const s = Math.max(0, Math.floor(Number.isFinite(t) ? t : 0));
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }
  function videoPlayer(root) {
    const old = root.querySelector(".pane");
    if (!old) return;
    const video = old.querySelector("video"), file = old.querySelector("input[type=file]");
    const actions = Array.from(old.querySelectorAll("button"));
    const open = actions.find(b => b.textContent === "Open");
    if (!video || !file || !open) return;
    video.controls = false;
    video.className = "gn-vp-video";
    const placeholder = box("gn-vp-placeholder",
      el("div", "gn-vp-logo", "▶"), el("strong", "", "GnuChan Video Player"),
      el("span", "", "Press O or click Open to play a video"));
    const picture = box("gn-vp-picture", video, placeholder);
    const elapsed = el("span", "", "00:00"), total = el("span", "", "00:00");
    const seek = range(1000, 0, "Seek");
    const seekRow = box("gn-vp-seek", elapsed, seek, total);
    const openButton = button("Open", () => file.click(), "Open video");
    const back = button("◀◀", () => skip(-10), "Back 10 seconds");
    const forward = button("▶▶", () => skip(10), "Forward 10 seconds");
    const play = button("▶", toggle, "Play or pause");
    const stop = button("■", () => { video.pause(); video.currentTime = 0; }, "Stop");
    const speeds = [0.5, 1, 1.25, 1.5, 2];
    const speed = button("1x", () => {
      const i = (speeds.indexOf(video.playbackRate) + 1) % speeds.length;
      video.playbackRate = speeds[i]; speed.textContent = speeds[i] + "x";
    }, "Playback speed");
    const title = el("span", "gn-vp-title", "Open a video file  (O)");
    const mute = button("◖))", () => { video.muted = !video.muted; }, "Mute");
    const volume = range(150, 100, "Volume");
    const volumeText = el("span", "gn-vp-volume-text", "100%");
    const full = button("⛶", () => {
      if (document.fullscreenElement) document.exitFullscreen?.();
      else picture.requestFullscreen?.();
    }, "Fullscreen");
    function skip(t) {
      if (Number.isFinite(video.duration)) video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + t));
    }
    function toggle() {
      if (video.paused) video.play().catch(() => {}); else video.pause();
    }
    let audioContext, gain, source;
    function setVolume() {
      const v = Number(volume.value) / 100;
      if (v > 1 && !audioContext) {
        try {
          const Context = window.AudioContext || window.webkitAudioContext;
          if (Context) {
            audioContext = new Context();
            source = audioContext.createMediaElementSource(video);
            gain = audioContext.createGain();
            source.connect(gain).connect(audioContext.destination);
          }
        } catch (_) { audioContext = null; }
      }
      if (audioContext) {
        video.volume = 1;
        gain.gain.value = v;
        if (!video.paused) audioContext.resume().catch(() => {});
      } else video.volume = Math.min(1, v);
      volumeText.textContent = video.muted ? "Muted" : volume.value + "%";
      mute.textContent = video.muted ? "×" : "◖))";
    }
    volume.oninput = setVolume;
    video.addEventListener("volumechange", () => {
      volumeText.textContent = video.muted ? "Muted" : volume.value + "%";
      mute.textContent = video.muted ? "×" : "◖))";
    });
    video.addEventListener("play", () => { audioContext?.resume().catch(() => {}); update(); });
    function update() {
      const loaded = !!video.getAttribute("src");
      placeholder.hidden = loaded; video.hidden = !loaded;
      elapsed.textContent = clock(video.currentTime);
      total.textContent = clock(video.duration);
      seek.value = video.duration > 0 ? Math.round(1000 * video.currentTime / video.duration) : 0;
      seek.style.setProperty("--range-fill", Number(seek.value) / 10 + "%");
      play.textContent = video.paused ? "▶" : "Ⅱ";
      play.classList.toggle("current", !video.paused);
      if (loaded) title.textContent = file.files[0]?.name || "Video";
    }
    seek.oninput = () => {
      if (Number.isFinite(video.duration)) video.currentTime = video.duration * Number(seek.value) / 1000;
    };
    ["timeupdate", "loadedmetadata", "pause", "ended", "emptied"].forEach(e => video.addEventListener(e, update));
    file.addEventListener("change", update);
    const keys = e => {
      if (!root.contains(document.activeElement) || /INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)) return;
      if (e.key.toLowerCase() === "o") { e.preventDefault(); file.click(); }
      if (e.code === "Space") { e.preventDefault(); toggle(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); skip(-10); }
      if (e.key === "ArrowRight") { e.preventDefault(); skip(10); }
    };
    document.addEventListener("keydown", keys);
    window.GnuPrograms.registerCleanup(root, () => {
      document.removeEventListener("keydown", keys);
      audioContext?.close().catch(() => {});
    });
    const bar = box("gn-vp-bar", seekRow, box("gn-vp-controls", openButton, back, forward, play, stop, speed, title, mute, volume, volumeText, full));
    root.replaceChildren(box("gn-vp", picture, bar, file));
    update();
  }
  function recorder(root) {
    const old = root.querySelector(".pane");
    if (!old) return;
    const video = old.querySelector("video"), status = old.querySelector(".sub");
    const buttons = Array.from(old.querySelectorAll("button"));
    const start = buttons.find(b => b.textContent === "Record");
    const pause = buttons.find(b => b.textContent === "Pause");
    const stop = buttons.find(b => b.textContent === "Stop");
    if (!video || !start || !pause || !stop) return;
    const result = stop.closest(".tools")?.nextElementSibling;
    const results = old.lastElementChild;
    video.controls = false;
    video.className = "gn-vr-video";
    const blank = box("gn-vr-blank", el("strong", "", "Preview is off"), el("span", "", "Right-click for preview options"));
    const preview = box("gn-vr-preview", video, blank);
    const badge = el("span", "gn-vr-badge", "IDLE");
    const settings = button("Settings", () => {
      const show = !options.hidden;
      options.hidden = show;
    });
    const exit = button("Exit", () => window.GnuDesktop.closeRoot(root));
    const head = box("gn-vr-head", el("strong", "", "GnuChan Video Recorder"), settings, exit, badge);
    const options = box("gn-vr-options");
    options.hidden = true;
    const previewToggle = button("Preview [On]", () => {
      blank.hidden = true;
      preview.classList.toggle("preview-off");
      previewToggle.textContent = preview.classList.contains("preview-off") ? "Preview [Off]" : "Preview [On]";
    });
    options.append(previewToggle, el("span", "", "Capture is selected through the browser permission dialog."));
    preview.oncontextmenu = e => { e.preventDefault(); options.hidden = !options.hidden; };
    function dock(title, ...items) { return box("gn-vr-dock", el("div", "gn-vr-dock-title", title), ...items); }
    const scene = el("div", "gn-vr-scene", "Scene");
    const source = el("div", "gn-vr-source", "Display Capture");
    const desktopLevel = el("div", "gn-vr-meter-fill");
    const desktopMeter = box("gn-vr-meter", desktopLevel);
    const desktopLabel = el("span", "", "Desktop: Off  0%");
    const meters = box("gn-vr-meters", desktopLabel, desktopMeter,
      el("span", "", "Mic: Off  0%"), box("gn-vr-meter", el("div", "gn-vr-meter-fill")));
    let audioContext, meterFrame = 0, meterStream;
    function stopMeter() {
      cancelAnimationFrame(meterFrame);
      audioContext?.close().catch(() => {});
      audioContext = null; meterStream = null;
      desktopLevel.style.width = "0%";
      desktopLabel.textContent = "Desktop: Off  0%";
    }
    function startMeter() {
      const stream = video.srcObject;
      if (!stream || stream === meterStream || !stream.getAudioTracks().length) return;
      stopMeter();
      try {
        const Context = window.AudioContext || window.webkitAudioContext;
        audioContext = new Context();
        const analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        audioContext.createMediaStreamSource(stream).connect(analyser);
        audioContext.resume().catch(() => {});
        meterStream = stream;
        const data = new Uint8Array(analyser.fftSize);
        function frame() {
          if (video.srcObject !== stream || !root.isConnected) { stopMeter(); return; }
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (const sample of data) sum += Math.pow((sample - 128) / 128, 2);
          const level = Math.min(100, Math.round(Math.sqrt(sum / data.length) * 300));
          desktopLevel.style.width = level + "%";
          desktopLabel.textContent = "Desktop: On  " + level + "%";
          meterFrame = requestAnimationFrame(frame);
        }
        frame();
      } catch (_) { stopMeter(); }
    }
    start.classList.add("gn-vr-start");
    stop.classList.add("gn-vr-stop");
    const control = dock("Controls", start, pause, stop, button("Settings", () => { options.hidden = !options.hidden; }), button("Exit", () => window.GnuDesktop.closeRoot(root)));
    const docks = box("gn-vr-docks", dock("Scenes", scene), dock("Sources", source), dock("Audio Mixer", meters), control);
    const footer = box("gn-vr-status", status, results);
    const observer = new MutationObserver(update);
    function update() {
      const recording = start.disabled;
      badge.textContent = recording ? (pause.textContent === "Resume" ? "PAUSED" : "REC") : "IDLE";
      badge.classList.toggle("recording", recording);
      blank.hidden = !!(video.srcObject || video.getAttribute("src"));
      if (video.srcObject) startMeter();
      else if (meterStream) stopMeter();
    }
    observer.observe(start, { attributes: true, attributeFilter: ["disabled"] });
    observer.observe(pause, { childList: true, subtree: true, characterData: true });
    video.addEventListener("loadedmetadata", update);
    video.addEventListener("emptied", update);
    window.GnuPrograms.registerCleanup(root, () => { observer.disconnect(); stopMeter(); });
    root.replaceChildren(box("gn-vr", head, options, preview, docks, footer));
    update();
  }
  window.GnuNativeMedia = {
    apply(id, root) {
      if (id === "video") videoPlayer(root);
      if (id === "videorecord") recorder(root);
    }
  };
})();
