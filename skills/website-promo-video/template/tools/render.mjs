// node tools/render.mjs [both|wide|tall]     Sound, then the finished films and their posters in out/.
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { ensureBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { makeSound } from "./sound.mjs"; import { HERE, makeBundle, read } from "./shared.mjs";
const shape = process.argv[2] ?? "both", ids = shape === "both" ? ["wide", "tall"] : [shape], ad = read("ad.json"), slug = ad.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "promo", t0 = Date.now();
const { film } = makeSound(ad); await ensureBrowser(); const serveUrl = await makeBundle(), dir = path.join(HERE, "out"); fs.mkdirSync(dir, { recursive: true });
for (const id of ids) { const composition = await selectComposition({ serveUrl, id }), file = path.join(dir, `${slug}-${id === "wide" ? "16x9" : "9x16"}`); let next = 25;
  await renderMedia({ composition, serveUrl, codec: "h264", crf: 17, pixelFormat: "yuv420p", colorSpace: "bt709", audioCodec: "aac", audioBitrate: "256k", jpegQuality: 95, concurrency: Math.max(1, Math.min(6, Math.floor(os.cpus().length / 2))), outputLocation: `${file}.mp4`, onProgress: ({ progress }) => { if (progress * 100 >= next) { console.log(`${id}: ${next}%`); next += 25; } } });
  await renderStill({ composition, serveUrl, frame: 0, output: `${file}.jpg`, imageFormat: "jpeg", jpegQuality: 92 }); console.log(`${file}.mp4  ${(fs.statSync(`${file}.mp4`).size / 1e6).toFixed(1)} MB, ${film.length} s`); }
console.log(`done in ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(0);
