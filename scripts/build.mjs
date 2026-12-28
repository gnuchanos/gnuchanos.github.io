import { cp, mkdir, rm } from "node:fs/promises";
const root = new URL("../", import.meta.url);
const out = new URL("dist/", root);
await rm(out, { recursive:true, force:true });
await mkdir(out, { recursive:true });
for (const name of ["index.html","boot.css","boot.js","iso-download.css","iso-download.js","assets/boot","desktop.css","native-layouts.css","native-layouts.js","native-audio.css","native-audio.js","native-media.css","native-media.js","native-system.css","native-system.js","native-workspace.css","native-workspace.js","native-editor.css","native-editor.js","native-launcher.css","native-launcher.js","native-notification.css","native-notification.js","assets/launcher","assets/gnuchan-fetch-logo.png","desktop.js","programs.js","native-ui.js","settings-data.js","settings-theme-data.js","app-colors.js","icons","assets/desktop.png","assets/gcl-bg.png","assets/gcl-logo.png"]) {
  await cp(new URL(name, root), new URL(name, out), { recursive:true });
}
console.log("Static site built in dist/");
