import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
const source = await readFile(new URL("../iso-download.js", import.meta.url), "utf8");
class Element {
  constructor(tag) { this.tag=tag; this.children=[]; this.open=false; }
  setAttribute(k,v) { this[k]=v; }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children=items; }
  addEventListener() {}
  showModal() { this.open=true; }
  close() { this.open=false; }
}
async function run(fetch) {
  const body=new Element("body"), window={};
  const document={body, createElement:tag=>new Element(tag), addEventListener() {}};
  runInNewContext(source, {window, document, fetch, sessionStorage:{}});
  window.GnuISO.open();
  await new Promise(resolve=>setTimeout(resolve, 0));
  const flatten=n=>[n,...n.children.flatMap(flatten)];
  return flatten(body);
}
const base="https://github.com/gnuchanos/os-gnuchan/releases/download/v1/";
const assets=["GnuchanOS-1-64bit.iso.part02","GnuchanOS-1-64bit.iso.part01","SHA256SUMS-64bit.txt","build.log"]
  .map(name=>({name, size:1048576, browser_download_url:base+name}));
const nodes=await run(async()=>({ok:true,json:async()=>({tag_name:"v1",assets})}));
const links=nodes.filter(n=>n.tag==="a");
assert.equal(links.filter(n=>n.href?.endsWith(".part01")||n.href?.endsWith(".part02")).length,2);
assert.ok(links.some(n=>n.textContent==="SHA-256 checksums"));
assert.ok(nodes.some(n=>n.tag==="pre" && n.textContent.includes("cat 'GnuchanOS-1-64bit.iso'")));
const failed=await run(async()=>{throw Error("offline");});
assert.ok(failed.some(n=>n.textContent?.includes("Could not load release details")));
console.log("ISO download tests passed.");
