#!/usr/bin/env node
// node new.mjs FOLDER     Puts a fresh copy of the video project into FOLDER and installs what it needs. Never overwrites a folder that has something in it.
import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const from = path.join(path.dirname(fileURLToPath(import.meta.url)), "../template"), to = path.resolve(process.argv[2] ?? "promo-video");
if (+process.versions.node.split(".")[0] < 20) { console.error(`Node 20 or newer is needed; this is ${process.version}.`); process.exit(1); }
if (fs.existsSync(to) && fs.readdirSync(to).length) { console.error(`${to} is not empty. Choose another folder, or work in that one.`); process.exit(1); }
fs.cpSync(from, to, { recursive: true, filter: (f) => !/[\\/](node_modules|out|build)$/.test(f) }); fs.renameSync(path.join(to, "gitignore.txt"), path.join(to, ".gitignore")); fs.mkdirSync(path.join(to, "public/voice"), { recursive: true });
console.log(`copied to ${to}\ninstalling...`); const r = spawnSync("npm", ["install", "--no-audit", "--no-fund", "--loglevel=error"], { cwd: to, stdio: "inherit", shell: process.platform === "win32" });
if (r.status) { console.error("npm install failed; run it again in that folder."); process.exit(1); } console.log("ready"); 
