(function () {
  "use strict";
  const repo = "https://github.com/gnuchanos/os-gnuchan";
  const api = "https://api.github.com/repos/gnuchanos/os-gnuchan/releases/latest";
  let dialog, content, loading = false, loaded = false;
  function node(tag, text, cls) {
    const n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  }
  function link(text, url) {
    const a = node("a", text, "iso-link");
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    return a;
  }
  function assetsFor(release) {
    const assets = Array.isArray(release.assets) ? release.assets : [];
    return assets.filter(a => typeof a.name === "string" &&
      /^GnuchanOS-[a-z0-9._-]+-64bit\.iso(?:\.part\d+)?$/i.test(a.name) &&
      typeof a.browser_download_url === "string" &&
      a.browser_download_url.startsWith(repo + "/releases/download/"))
      .sort((a,b) => a.name.localeCompare(b.name, "en", {numeric:true}));
  }
  function size(bytes) {
    if (!Number.isFinite(bytes) || bytes < 0) return "";
    return bytes >= 1073741824 ? (bytes / 1073741824).toFixed(2) + " GiB" :
      (bytes / 1048576).toFixed(1) + " MiB";
  }
  async function load() {
    if (loading || loaded) return;
    loading = true;
    content.replaceChildren(node("p", "Checking the latest ISO release…"));
    try {
      const response = await fetch(api, {headers:{Accept:"application/vnd.github+json"}});
      if (!response.ok) throw Error("GitHub returned " + response.status);
      const release = await response.json();
      const assets = assetsFor(release);
      content.replaceChildren(node("strong", "Release " + (release.tag_name || "")));
      if (!assets.length) {
        content.append(node("p", "This release has no 64-bit ISO assets."));
      } else {
        const parts = assets.some(a => /\.part\d+$/i.test(a.name));
        content.append(node("p", parts ? "Download every part in order, then join them into one ISO." :
          "Download the 64-bit live ISO."));
        const list = node("div", null, "iso-assets");
        assets.forEach(a => list.append(link(a.name + " · " + size(a.size), a.browser_download_url)));
        content.append(list);
        if (parts) {
          const base = assets[0].name.replace(/\.part\d+$/i, "");
          content.append(node("p", "After downloading all parts into one folder, run on Linux:"),
            node("pre", "cat '" + base + "'.part* > '" + base + "'"));
        }
        const checks = (release.assets || []).find(a => a.name === "SHA256SUMS-64bit.txt" &&
          typeof a.browser_download_url === "string" && a.browser_download_url.startsWith(repo + "/releases/download/"));
        if (checks) content.append(link("SHA-256 checksums", checks.browser_download_url),
          node("p", "Verify downloaded files with sha256sum -c SHA256SUMS-64bit.txt."));
      }
      loaded = true;
    } catch (error) {
      const retry = node("button", "Retry");
      retry.type = "button"; retry.onclick = load;
      content.replaceChildren(node("p", "Could not load release details. Open GitHub Releases to download the ISO."), retry);
    } finally {
      loading = false;
    }
  }
  function ensure() {
    if (dialog) return;
    dialog = node("dialog", null, "iso-dialog");
    dialog.setAttribute("aria-labelledby", "iso-title");
    const header = node("header", null, "iso-header");
    const title = node("h2", "GnuChanOS ISO"); title.id = "iso-title";
    const close = node("button", "×", "iso-close"); close.type = "button";
    close.setAttribute("aria-label", "Close ISO information");
    close.onclick = () => dialog.close();
    header.append(title, close);
    const body = node("div", null, "iso-body");
    body.append(node("p", "GnuChanOS is a Debian-based live desktop with the GnuChan window manager, display manager and applications."),
      node("p", "The ISO can be tested in a virtual machine or written to a USB drive. This development distribution is intended for testing."),
      node("p", "Live session login · Username: gnuchanos · Password: gnuchanos"));
    content = node("section", null, "iso-release");
    content.setAttribute("aria-live", "polite");
    const footer = node("footer", null, "iso-footer");
    footer.append(link("All releases on GitHub", repo + "/releases"));
    const done = node("button", "Close"); done.type = "button"; done.onclick = () => dialog.close();
    footer.append(done);
    dialog.append(header, body, content, footer);
    document.body.append(dialog);
    dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  }
  function open() {
    ensure();
    if (!dialog.open) dialog.showModal();
    load();
  }
  window.GnuISO = {open, get isOpen() { return Boolean(dialog?.open); }};
  document.addEventListener("DOMContentLoaded", () => {
    try {
      if (sessionStorage.getItem("gnuchanos-iso-seen")) return;
      sessionStorage.setItem("gnuchanos-iso-seen", "1");
    } catch (_) { /* Storage may be disabled. */ }
    open();
  });
})();
