import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import http from "node:http"; import { bundle } from "@remotion/bundler"; import { ensureBrowser, openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { timeline } from "../src/timeline.mjs";
export const HERE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
export const read = (f, or) => { try { return JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8")); } catch (e) { if (or !== undefined && e.code === "ENOENT") return or; throw new Error(`${f}: ${e.message}`); } };
export const film = () => timeline(read("ad.json"), read("src/voice.json", {}));
/** Builds the film for the browser; if nothing has changed since the last time, that build is used again. */
export const makeBundle = async () => {
  if (!fs.existsSync(path.join(HERE, "src/voice.json"))) fs.writeFileSync(path.join(HERE, "src/voice.json"), "{}");
  const out = path.join(HERE, "build"), note = path.join(out, "made-from.txt"), files = ["ad.json", "package.json", ...["src", "public"].flatMap((d) => fs.readdirSync(path.join(HERE, d), { recursive: true }).map((f) => path.join(d, String(f))))].sort(), now = files.map((f) => { const s = fs.statSync(path.join(HERE, f)); return s.isFile() ? `${f} ${s.size} ${Math.round(s.mtimeMs)}` : f; }).join("\n");
  if (fs.existsSync(note) && fs.readFileSync(note, "utf8") === now) return out;
  await bundle({ entryPoint: path.join(HERE, "src/index.ts"), outDir: out, publicDir: path.join(HERE, "public"), enableCaching: false }); fs.writeFileSync(note, now); return out;
};
export const chrome = async () => { const b = await ensureBrowser(); if (!b.path) throw new Error("No browser found"); return b.path; };
/** The built film on one address of its own, so that many pictures can be drawn at once. */
const serve = (dir) => new Promise((ok) => { const kind = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".css": "text/css" }, s = http.createServer((q, r) => { const f = path.join(dir, path.normalize(decodeURIComponent(new URL(q.url, "http://x").pathname))), file = f.startsWith(dir) && fs.existsSync(f) && fs.statSync(f).isFile() ? f : null; if (!file && path.extname(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": kind[path.extname(file ?? ".html")] ?? "application/octet-stream" }); fs.createReadStream(file ?? path.join(dir, "index.html")).pipe(r); }).listen(0, "127.0.0.1", () => ok({ url: `http://127.0.0.1:${s.address().port}/index.html`, close: () => { s.closeAllConnections?.(); s.close(); } })); });
/** Single frames as jpg files; `log` hears what the page prints. jobs: [{ id: "wide" | "tall", frame, file }] */
export async function stills(built, jobs, { scale = 0.5, inputProps = {}, log } = {}) {
  await ensureBrowser(); const site = await serve(path.resolve(built)), serveUrl = site.url, browser = await openBrowser("chrome"), props = { quiet: true, ...inputProps }, comps = {};
  try { for (const id of new Set(jobs.map((j) => j.id))) comps[id] = await selectComposition({ serveUrl, id, inputProps: props, puppeteerInstance: browser });
    const todo = [...jobs]; await Promise.all([0, 1, 2].map(async () => { for (let j; (j = todo.shift()); ) await renderStill({ composition: comps[j.id], serveUrl, inputProps: props, puppeteerInstance: browser, frame: Math.min(j.frame, comps[j.id].durationInFrames - 1), output: j.file, imageFormat: "jpeg", jpegQuality: 88, scale, overwrite: true, onBrowserLog: (m) => log?.(m.text, j) }); }));
  } finally { await browser.close({ silent: true }); site.close(); }
}
