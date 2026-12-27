import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { resolve, extname, sep } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL(".", import.meta.url));
const types = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8",
  ".js":"text/javascript; charset=utf-8", ".svg":"image/svg+xml", ".png":"image/png" };
createServer((req,res) => {
  let path;
  try { path = decodeURIComponent(new URL(req.url,"http://localhost").pathname); }
  catch { res.writeHead(400).end(); return; }
  const file = resolve(root, "." + (path === "/" ? "/index.html" : path));
  if (!file.startsWith(resolve(root) + sep) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404).end("Not found"); return;
  }
  if (!["GET","HEAD"].includes(req.method)) { res.writeHead(405).end(); return; }
  res.writeHead(200, { "Content-Type":types[extname(file)] || "application/octet-stream" });
  if (req.method === "HEAD") res.end(); else createReadStream(file).pipe(res);
}).listen(Number(process.env.PORT || 3000), "127.0.0.1", () => console.log("GnuChanOS: http://127.0.0.1:" + (process.env.PORT || 3000)));
