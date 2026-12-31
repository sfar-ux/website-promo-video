import { FC, useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, getInputProps, staticFile, useCurrentFrame } from "remotion";
import raw from "../ad.json";
import { custom } from "./custom";
import { Film, Theme, useT, useTall } from "./kit";
import { scenes as ready, Strip } from "./scenes";
import { timeline } from "./timeline.mjs";
import voice from "./voice.json";

export const ad: any = raw, film: any = timeline(ad, voice);
const f = ad.theme.font, own = f && typeof f === "object";
const theme: Theme = { paper: "#fafaf7", ink: "#101318", main: "#1f6bff", pop: "#ffd84d", extra: ["#ff8a5c", "#7c6cf2", "#bfe3ff"], radius: 34, motif: "rings", weight: 800, ...ad.theme,
  font: `${own ? `"${f.family}", ` : f ? `"${f}", ` : ""}"Geist Variable", "Noto Sans Devanagari Variable", system-ui, sans-serif`, mono: `"Geist Mono Variable", "Noto Sans Devanagari Variable", monospace` };

/** `npm run check` turns this on: it reports words that leave their card or the safe area, and words that lie on each other. */
const Checker: FC = () => {
  const f = useCurrentFrame(), tall = useTall(), [wait] = useState(() => delayRender("check"));
  useEffect(() => { const run = async () => {
    await new Promise((r) => setTimeout(r, 120));
    const W = tall ? 1080 : 1920, H = tall ? 1920 : 1080, k = document.querySelector("[data-film]")!.getBoundingClientRect().width / W, safe = tall ? { l: 40, r: 1040, t: 240, b: 1545 } : { l: 60, r: 1860, t: 36, b: 1044 }, say: string[] = [];
    const seen = [...document.querySelectorAll<HTMLElement>("[data-fit]")].map((el) => { const range = document.createRange(); range.selectNodeContents(el); const rects = [...range.getClientRects()].filter((r) => r.width > 1); if (!rects.length) return null; const l = Math.min(...rects.map((r) => r.left)) / k, r = Math.max(...rects.map((q) => q.right)) / k, t = Math.min(...rects.map((q) => q.top)) / k, b = Math.max(...rects.map((q) => q.bottom)) / k; let o = 1; for (let e: HTMLElement | null = el; e; e = e.parentElement) o *= +getComputedStyle(e).opacity; return { el, l, r, t, b, o, text: (el.textContent ?? "").slice(0, 40) }; }).filter((x) => x && x.o > 0.5 && x.b > 0 && x.t < H) as any[];
    for (const x of seen) { if (x.l < safe.l || x.r > safe.r || x.t < safe.t - 20 || x.b > safe.b + 20) say.push(`"${x.text}" leaves the safe area (${Math.round(x.l)},${Math.round(x.t)} to ${Math.round(x.r)},${Math.round(x.b)})`); const card = x.el.closest("[data-card]"); if (card) { const c = card.getBoundingClientRect(); if (x.l < c.left / k - 4 || x.r > c.right / k + 4 || x.t < c.top / k - 14 || x.b > c.bottom / k + 14) say.push(`"${x.text}" leaves its card`); } if (x.r - x.l > 0 && parseFloat(getComputedStyle(x.el).fontSize) < (tall ? 24 : 22)) say.push(`"${x.text}" is too small to read`); }
    seen.forEach((a, i) => seen.slice(i + 1).forEach((b) => { if (a.el.contains(b.el) || b.el.contains(a.el)) return; const w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t); if (w > 12 && h > Math.min(a.b - a.t, b.b - b.t) * 0.35) say.push(`"${a.text}" and "${b.text}" lie on each other`); }));
    document.querySelectorAll<HTMLElement>("[data-scale]").forEach((e) => { if (+e.dataset.scale! < 0.72) say.push(`a card had to shrink to ${e.dataset.scale}: put less in it`); });
    console.log("CHECK " + JSON.stringify({ frame: f, tall, say })); continueRender(wait);
  }; run(); }, [f, tall, wait]);
  return null;
};
const Scenes: FC = () => { const t = useT(); return <>{film.scenes.map((s: any, i: number) => { const next = film.scenes[i + 1]; if (t < s.at - 0.26 || t >= (next ? s.end + 0.2 : 1e9)) return null; const Part = s.type === "custom" ? custom[s.component] : ready[s.type]; if (!Part) throw new Error(`Scene ${i + 1}: no component "${s.component ?? s.type}"`); const data = ad.scenes[i]; return <Part key={i} s={s.type === "cards" ? { ...s, cards: data.items } : s.type === "steps" ? { ...s, steps: data.items } : s} />; })}</>; };
export const Ad: FC = () => {
  const value = useMemo(() => ({ ad, theme, poster: film.poster }), []), quiet = Boolean((getInputProps() as any).quiet);
  return <Film.Provider value={value}><AbsoluteFill data-film="1" style={{ background: theme.paper, color: theme.ink, fontFamily: theme.font, overflow: "hidden" }}><Scenes /><Strip scenes={film.scenes} /></AbsoluteFill>{quiet ? null : <Audio src={staticFile("sound.wav")} />}{(getInputProps() as any).check ? <Checker /> : null}</Film.Provider>;
};
