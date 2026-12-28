import { readFile, access } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import assert from "node:assert/strict";
const root = new URL("../", import.meta.url);
const context = { window:{}, localStorage:{getItem:()=>null}, structuredClone };
runInNewContext(await readFile(new URL("programs.js",root),"utf8"), context);
for (const name of ["settings-data.js", "settings-theme-data.js", "app-colors.js"]) {
  runInNewContext(await readFile(new URL(name, root), "utf8"), context);
}
const programs = context.window.GnuPrograms;
assert.equal(programs.apps.length,27);
assert.equal(new Set(programs.catalog.map(a => a.id)).size, programs.catalog.length);
assert.equal(programs.catalog.filter(a => a.launchable).length, programs.apps.length);
for (const id of ["dm", "plymouth", "wm", "lock", "saver"]) {
  const component = programs.catalog.find(a => a.id === id);
  assert.ok(component && !component.launchable && component.name, id);
}
for (const app of programs.apps) {
  assert.ok(programs.catalog.some(a => a.id === app.id && a.name === app.name && a.launchable));
}
for (const id of ["dm", "plymouth", "wm", "lock", "saver"]) assert.ok(!programs.apps.some(a => a.id === id), id + " must be a system component");
assert.equal(new Set(programs.apps.map(a=>a.id)).size,programs.apps.length);
for (const app of programs.apps) {
  assert.equal(typeof app.render,"function",app.id);
  await access(new URL(programs.icon(app).slice(2),root));
}
for (const app of programs.apps) {
  const command = programs.executables[app.id];
  assert.ok(command, "Missing executable for " + app.id);
  assert.equal(programs.resolveApplication(command)?.id, app.id, command);
  assert.equal(programs.resolveApplication(command.toLowerCase())?.id, app.id, command);
}
assert.equal(programs.resolveApplication("GnuChanFetch")?.id, "fetch");
assert.equal(programs.resolveApplication("/usr/bin/GnuChanFetch.exe")?.id, "fetch");
assert.equal(programs.resolveApplication("GCL IDE")?.id, "gcl");
const colors = context.window.GnuAppColors;
for (const app of programs.apps) {
  if (["settings", "gcl"].includes(app.id)) continue;
  for (const theme of ["Purple", "Blue", "White"]) {
    const palette = colors.palette(app.id, {theme});
    for (const role of ["back", "panel", "field", "edge", "text", "accent"]) {
      assert.match(palette[role], /^#[0-9a-f]{6}$/i, app.id + " " + theme + " " + role);
    }
  }
}
assert.equal(colors.palette("disk", {theme:"Purple"}).panel, "#32143f");
assert.equal(colors.palette("files", {theme:"Purple"}).panel, "#241033");
assert.equal(colors.palette("videorecord", {theme:"Blue"}).panel, "#10243d");
assert.equal(colors.palette("disk", {theme:"Purple",nativeSettings:{
  "GnuChanDiskManager:Panel:Palette": "#123456"
}}).panel, "#123456");
for (const file of ["index.html","native-audio.js","native-audio.css","boot.js","boot.css","assets/boot/background.png","assets/boot/logo.png","assets/boot/os.png","native-layouts.js","native-layouts.css","desktop.css","desktop.js","native-ui.js","settings-data.js","settings-theme-data.js","app-colors.js","assets/desktop.png"]) await access(new URL(file,root));
console.log("Desktop registry and assets verified.");
