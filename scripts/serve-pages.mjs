// Zero-dependency static server for the GitHub Pages export (out/) under /ai-contractor-dashboards/.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const BASE = "/ai-contractor-dashboards";
const PORT = Number(process.env.PORT || 3200);
const ROOT = resolve(fileURLToPath(new URL("../out", import.meta.url)));
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon",
  ".webp": "image/webp", ".avif": "image/avif", ".woff": "font/woff", ".woff2": "font/woff2", ".pdf": "application/pdf",
  ".map": "application/json", ".xml": "application/xml",
};

async function isFile(p) { try { return (await stat(p)).isFile(); } catch { return false; } }

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { res.writeHead(400).end("Bad request"); return; }
  if (pathname === "/") { res.writeHead(302, { Location: BASE + "/" }).end(); return; }
  if (pathname !== BASE && !pathname.startsWith(BASE + "/")) { res.writeHead(404).end("Not found"); return; }
  const rel = normalize(pathname.slice(BASE.length)).replace(/^([/\\])+/, "");
  let file = join(ROOT, rel);
  if (!file.startsWith(ROOT)) { res.writeHead(403).end("Forbidden"); return; }
  if (!(await isFile(file))) file = join(file, "index.html");
  if (!(await isFile(file))) {
    const nf = join(ROOT, "404.html");
    const body = (await isFile(nf)) ? await readFile(nf) : "Not found";
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" }).end(body);
    return;
  }
  res.writeHead(200, { "Content-Type": TYPES[extname(file).toLowerCase()] ?? "application/octet-stream" });
  res.end(await readFile(file));
}).listen(PORT, () => console.log(`Serving out/ at http://localhost:${PORT}${BASE}/`));
