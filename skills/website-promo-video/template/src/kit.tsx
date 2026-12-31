import { createContext, CSSProperties, FC, ReactNode, useContext, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as Lucide from "lucide-react";
import "@fontsource-variable/geist/wght.css";
import "@fontsource-variable/geist-mono/wght.css";
import "@fontsource-variable/noto-sans-devanagari/wght.css";
import { FPS } from "./timeline.mjs";

// ---------- what the film knows: the ad, and its colours
export type Theme = { paper: string; ink: string; main: string; pop: string; extra: string[]; font: string; mono: string; radius: number; motif: string; weight: number };
export const Film = createContext<{ ad: any; theme: Theme; poster: number }>(null as any);
export const useTheme = () => useContext(Film).theme;
export const useAd = () => useContext(Film).ad;

// ---------- colour
const rgb = (hex: string) => { const h = hex.replace("#", ""), f = h.length === 3 ? [...h].map((c) => c + c).join("") : h; return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16)); };
const light = (hex: string) => { const [r, g, b] = rgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
export const mix = (a: string, b: string, k: number) => { const x = rgb(a), y = rgb(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
/** Black or white words on this colour: the ink of the site if it can be read, else white or near-black. */
export const on = (bg: string, ink = "#0b0f14") => { const list = [ink, "#ffffff", "#0b0f14"]; if (contrast(bg, "#ffffff") >= 3.6 && contrast(bg, ink) < 7) return "#ffffff"; return list.sort((a, b) => contrast(bg, b) - contrast(bg, a))[0]; };
/** The ink on white cards: the site's own, or near-black when the site is dark. */
export const useCardInk = () => { const { ink } = useTheme(); return contrast("#ffffff", ink) > 6 ? ink : "#0b0f14"; };
/** A colour for words and lines on `bg`: the colour itself if it can be seen there, else the ink. */
export const seen = (colour: string, bg: string, ink: string) => (contrast(colour, bg) >= 2.6 ? colour : on(bg, ink));
/** A scene's `look`: "paper", "main", "pop", "ink", "soft", "extra1"..., or any #hex. */
export const useLook = (name = "paper") => { const t = useTheme(), bg = name.startsWith("#") ? name : name === "soft" ? mix(t.paper, t.main, 0.12) : name.startsWith("extra") ? t.extra[(+name.slice(5) || 1) - 1] ?? t.main : (t as any)[name] ?? t.paper; return { bg, fg: on(bg, t.ink) }; };

// ---------- time: everything is a function of the second we are at
export const BACK = Easing.bezier(0.34, 1.56, 0.64, 1), OUT = Easing.bezier(0.16, 1, 0.3, 1), IN = Easing.bezier(0.6, 0, 0.9, 0.3), SWAP = Easing.bezier(0.76, 0, 0.24, 1), EVEN = Easing.linear, GLIDE = Easing.bezier(0.4, 0, 0.2, 1);
/** Seconds since the film began. Frame 0 shows the poster, so that every app has a good still for the video. */
export const useT = () => { const f = useCurrentFrame(), { poster } = useContext(Film); return f === 0 ? poster : f / FPS; };
/** From one value to another, starting `at` seconds and taking `len` seconds. */
export const go = (t: number, at: number, len: number, ease: (n: number) => number = OUT, from = 0, to = 1) => interpolate(t, [at, at + len], [from, to], { easing: ease, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
export const useTall = () => { const { width, height } = useVideoConfig(); return height > width; };
/** pick(wide, tall): the value for the shape that is being drawn. */
export const usePick = () => { const tall = useTall(); return <X,>(wide: X, high: X): X => (tall ? high : wide); };
/** Where words may stand. In tall films the apps cover the top, the bottom and the lower right edge. */
export const useSafe = () => usePick()({ left: 120, top: 90, right: 1800, bottom: 990 }, { left: 80, top: 262, right: 1000, bottom: 1536 });

// ---------- words
let canvas: CanvasRenderingContext2D | null = null;
const measure = (text: string, size: number, font: string, weight: number, track: number) => { canvas ??= document.createElement("canvas").getContext("2d")!; canvas.font = `${weight} ${size}px ${font}`; return canvas.measureText(text).width + text.length * track * size + size * 0.12; };
/** The best line breaks and size for a headline: as big as fits, in as few lines as needed. "\n" forces a break. */
export const fitLines = (text: string, width: number, size: number, max: number, font: string, weight: number, track: number) => {
  const wide = (l: string) => measure(l, 100, font, weight, track) / 100;
  if (text.includes("\n")) { const lines = text.split("\n"); return { lines, size: Math.min(size, width / Math.max(...lines.map(wide))) }; }
  const w = text.split(" "); let best = { lines: [text], size: Math.min(size, width / wide(text)) };
  for (let n = 2; n <= Math.min(max, w.length); n++) {
    let options: string[][] = [[]]; // All ways to cut the words into n lines (headlines are short).
    const cut = (rest: string[], k: number): string[][] => (k === 1 ? [[rest.join(" ")]] : Array.from({ length: rest.length - k + 1 }, (_, i) => cut(rest.slice(i + 1), k - 1).map((r) => [rest.slice(0, i + 1).join(" "), ...r])).flat());
    options = w.length <= 12 ? cut(w, n) : [w.reduce<string[]>((a, x) => { const l = a[a.length - 1]; if (l && a.length <= n && wide(`${l} ${x}`) <= wide(text) / n * 1.15) a[a.length - 1] = `${l} ${x}`; else a.push(x); return a; }, [])];
    const lines = options.reduce((a, b) => (Math.max(...b.map(wide)) < Math.max(...a.map(wide)) ? b : a)), s = Math.min(size, width / Math.max(...lines.map(wide)));
    if (s > best.size * 1.12) best = { lines, size: s };
  }
  return best;
};
/** A headline: every word rises out of its own line. */
export const Rise: FC<{ text: string; at: number; size: number; width: number; max?: number; out?: number; gap?: number; align?: "left" | "center"; style?: CSSProperties }> = ({ text, at, size, width, max = 3, out, gap = 0.05, align = "left", style }) => {
  const t = useT(), { font, weight } = useTheme(), track = -0.045, f = fitLines(text, width, size, max, font, weight, track), leave = out === undefined ? 0 : go(t, out, 0.2, IN); let k = 0;
  return <div data-fit={text} style={{ fontFamily: font, fontWeight: weight, fontSize: f.size, letterSpacing: `${track}em`, lineHeight: 1.04, textAlign: align, ...style }}>{f.lines.map((line, l) => <div key={l} style={{ whiteSpace: "nowrap" }}>{line.split(" ").map((w, i, all) => { const n = k++; return (
    <span key={i} style={{ display: "inline-block", overflow: "hidden", padding: "0.1em 0.06em 0.2em", margin: "-0.1em -0.06em -0.2em", marginRight: i < all.length - 1 ? "0.16em" : "-0.06em" }}><span style={{ display: "inline-block", translate: `0 ${go(t, at + n * gap, 0.42, OUT, 130, 0) - leave * 130}%` }}>{w}</span></span>); })}</div>)}</div>;
};
/** Smaller words that slide up softly. */
export const Slide: FC<{ at: number; out?: number; size?: number; children: ReactNode; style?: CSSProperties }> = ({ at, out, size = 42, children, style }) => { const t = useT(); return <div data-fit="line" style={{ fontSize: size, fontWeight: 500, letterSpacing: "-0.02em", lineHeight: 1.25, opacity: go(t, at, 0.25) * (1 - (out === undefined ? 0 : go(t, out, 0.2))), translate: `0 ${go(t, at, 0.4, OUT, 26, 0)}px`, ...style }}>{children}</div>; };
/** **bold** in a sentence becomes heavy and takes the accent colour. */
export const Accent: FC<{ text: string; colour?: string }> = ({ text, colour }) => <>{text.split(/\*\*(.+?)\*\*/).map((x, i) => (i % 2 ? <b key={i} style={{ fontWeight: 800, color: colour }}>{x}</b> : x))}</>;

// ---------- things
/** Any icon of lucide.dev by its name, for example "briefcase" or "trending-up". */
export const Icon: FC<{ name?: string; size?: number; color?: string; stroke?: number }> = ({ name = "sparkles", size = 48, color = "currentColor", stroke = 2.2 }) => { const key = name.split(/[-_ ]/).map((p) => p[0]?.toUpperCase() + p.slice(1)).join(""), I = (Lucide as any)[key] ?? Lucide.Sparkles; return <I size={size} color={color} strokeWidth={stroke} />; };
/** The product's own logo (ad.logo, a file in public/), or its first letter. */
export const Logo: FC<{ size: number; bg?: string; style?: CSSProperties }> = ({ size, bg, style }) => { const ad = useAd(), t = useTheme(), same = bg === t.main; return ad.logo ? <Img src={staticFile(ad.logo)} style={{ width: size, height: size, boxSizing: "border-box", objectFit: "contain", flex: "none", ...(same ? { background: "#fff", padding: size * 0.1, borderRadius: size * 0.28 } : {}), ...style }} /> : <span style={{ width: size, height: size, borderRadius: size * 0.28, background: same ? on(t.main, t.ink) : t.main, color: same ? t.main : on(t.main, t.ink), display: "grid", placeItems: "center", fontSize: size * 0.6, fontWeight: 800, flex: "none", lineHeight: 1, ...style }}>{ad.name[0]}</span>; };
export const Pointer: FC<{ x: number; y: number; press: number }> = ({ x, y, press }) => { const t = useT(), p = go(t, press - 0.12, 0.12, EVEN) - go(t, press + 0.04, 0.16, EVEN); return <Lucide.MousePointer2 size={84} fill="#111214" stroke="#fff" strokeWidth={1.6} style={{ position: "absolute", left: x - 14, top: y - 14, scale: `${1 - p * 0.18}`, transformOrigin: "14px 14px", filter: "drop-shadow(0 10px 14px rgb(0 0 0/.3))", zIndex: 9 }} />; };
/** Confetti from the middle of its parent. */
export const Burst: FC<{ at: number; far?: number; n?: number }> = ({ at, far = 260, n = 24 }) => { const t = useT(), k = go(t, at, 1.1), c = useTheme(), list = [c.main, c.pop, ...c.extra]; if (t < at || k >= 1) return null; return <>{Array.from({ length: n }, (_, i) => { const a = (i * 137.5 * Math.PI) / 180, r = far * (0.6 + ((i * 97) % 60) / 100); return <i key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 18 + (i % 3) * 6, height: i % 2 ? 18 : 11, borderRadius: i % 3 ? 4 : 30, background: list[i % list.length], opacity: 1 - k ** 4, transform: `translate(${Math.cos(a) * r * 1.4 * k}px,${Math.sin(a) * r * k + 120 * k * k}px) rotate(${i * 40 + k * 420}deg)` }} />; })}</>; };
export const Button: FC<{ press?: number; children: ReactNode; look?: string; size?: number; style?: CSSProperties }> = ({ press = 1e9, children, look = "main", size = 40, style }) => { const t = useT(), l = useLook(look), hit = t >= press && t < press + 0.35; return <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", gap: size * 0.4, background: hit ? mix(l.bg, l.fg, 0.18) : l.bg, color: l.fg, borderRadius: 99, padding: `${size * 0.6}px ${size * 1.15}px`, fontSize: size, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.1, whiteSpace: "nowrap", scale: `${1 - 0.07 * (go(t, press - 0.05, 0.06) - go(t, press + 0.04, 0.3, BACK))}`, ...style }}>{children}</div>; };
/** Shows its content as large as its room allows (up to `most`), and smaller when it would not fit, so that a card can never overflow. The room is the nearest parent with data-room. */
export const Fit: FC<{ children: ReactNode; pad?: number; most?: number }> = ({ children, pad = 0, most = 1.35 }) => {
  const inner = useRef<HTMLDivElement>(null), [k, set] = useState(most), [high, setHigh] = useState(0);
  useLayoutEffect(() => { const el = inner.current!, room = el.closest<HTMLElement>("[data-room]")!.clientHeight - pad * 2; let z = most; for (; z > 0.4; z -= 0.03) { el.style.width = `${100 / z}%`; el.style.scale = `${z}`; if (el.offsetHeight * z <= room) break; } set(z); setHigh(el.offsetHeight * z); }, [most, pad]);
  return <div data-scale={k.toFixed(2)} style={{ height: high || undefined }}><div ref={inner} style={{ width: `${100 / k}%`, scale: `${k}`, transformOrigin: "0 0" }}>{children}</div></div>;
};
/** The white card that shows the product at work. `lean` tilts it a little. */
export const Panel: FC<{ at: number; lean?: number; children: ReactNode; style?: CSSProperties; bare?: boolean }> = ({ at, lean = 1.2, children, style, bare }) => { const t = useT(), P = usePick(), c = useTheme(); return <div data-card="1" style={{ boxSizing: "border-box", width: "100%", background: bare ? "transparent" : "#fff", color: useCardInk(), borderRadius: c.radius * 1.6, padding: bare ? 0 : 44, overflow: bare ? "visible" : "hidden", boxShadow: bare ? undefined : "0 50px 100px -50px rgb(0 0 0/.55)", translate: `0 ${go(t, at, 0.6, OUT, P(900, 1300), 0)}px`, rotate: `${go(t, at, 0.7, OUT, lean * 4, lean * P(1, 0.5))}deg`, ...style }}>{children}</div>; };

// ---------- grounds: the shapes behind a scene
export const Motif: FC<{ bg: string; seed?: number }> = ({ bg, seed = 0 }) => {
  const c = useTheme(), t = useT(), P = usePick(), W = P(1920, 1080), H = P(1080, 1920), dark = light(bg) < 0.35, soft = (k: number) => (dark ? `rgb(255 255 255/${k})` : bg === c.paper || contrast(bg, c.pop) > 1.25 ? c.pop : mix(bg, "#ffffff", 0.45)), flip = seed % 2;
  if (c.motif === "none") return null;
  if (c.motif === "dots") return <AbsoluteFill style={{ backgroundImage: `radial-gradient(${dark ? "rgb(255 255 255/.16)" : mix(bg, c.ink, 0.12)} 4px,transparent 5px)`, backgroundSize: "54px 54px", backgroundPosition: `${t * 14}px ${t * 9}px` }} />;
  if (c.motif === "grid") return <AbsoluteFill style={{ backgroundImage: ["to right", "to bottom"].map((d) => `linear-gradient(${d},${dark ? "rgb(255 255 255/.1)" : mix(bg, c.ink, 0.08)} 2px,transparent 2px)`).join(","), backgroundSize: "96px 96px", backgroundPosition: `0 ${t * 16}px` }} />;
  if (c.motif === "blobs") return <>{[[0.06, 0.08, 620], [0.96, 0.92, 760]].map(([x, y, r], i) => <i key={i} style={{ position: "absolute", left: W * (flip ? 1 - x : x) - r / 2, top: H * y - r / 2, width: r, height: r, background: soft(0.12), opacity: dark ? 1 : 0.55, borderRadius: `${50 + 9 * Math.sin(t + i)}% ${50 - 9 * Math.sin(t * 1.2)}% ${50 + 7 * Math.cos(t)}% ${50 - 8 * Math.cos(t * 0.8 + i)}%`, rotate: `${t * 8}deg` }} />)}</>;
  if (c.motif === "slabs") return <>{[0, 1, 2].map((i) => <i key={i} style={{ position: "absolute", left: W * (flip ? -0.1 : 0.72) + i * 130, top: -H * 0.2, width: 74, height: H * 1.5, background: soft(0.08 + i * 0.03), opacity: dark ? 1 : 0.35 + i * 0.15, rotate: "24deg", translate: `0 ${Math.sin(t * 0.7 + i) * 30}px` }} />)}</>;
  return <>{[[0.03, 0.04, 880], [0.985, 1, 880]].map(([x, y, s], i) => <svg key={i} viewBox="0 0 600 600" style={{ position: "absolute", left: W * (flip ? 1 - x : x) - s / 2, top: H * y - s / 2 + Math.sin(t * 0.9 + i) * 14, width: s, opacity: dark ? 1 : 0.8 }}><circle cx="300" cy="300" r="240" fill="none" stroke={soft(0.13)} strokeWidth="110" /><circle cx="300" cy="300" r="135" fill="none" stroke={soft(0.09)} strokeWidth="50" opacity=".5" /></svg>)}</>;
};
/** How a scene comes in over the one before: "sheet" rises with a round edge, "circle" opens from the middle, "push" comes from the side, "cut" is simply there. */
export const Enter: FC<{ s: any; look?: string; motif?: boolean; children: ReactNode }> = ({ s, look, motif = true, children }) => {
  const t = useT(), l = useLook(s.look ?? look), P = usePick(), how = s.i === 0 ? "cut" : s.enter ?? "sheet", k = how === "cut" ? 1 : go(t, s.at - 0.25, 0.42, SWAP); if (k <= 0) return null;
  const move: CSSProperties = k >= 1 ? {} : how === "circle" ? { clipPath: `circle(${k * 1150}px at 50% 50%)` } : how === "push" ? { translate: `${(1 - k) * P(1920, 1080)}px 0` } : { translate: `0 ${(1 - k) * P(1200, 2100)}px`, borderRadius: `${(1 - k) * 50}% ${(1 - k) * 50}% 0 0 / ${(1 - k) * 22}% ${(1 - k) * 22}% 0 0` };
  return <AbsoluteFill style={{ background: l.bg, color: l.fg, overflow: "hidden", ...move }}>{motif ? <Motif bg={l.bg} seed={s.i} /> : null}{children}</AbsoluteFill>;
};
/** The area where words may stand, as a column (tall) or as two halves (wide). */
export const Stage: FC<{ children: ReactNode; split?: boolean; strip?: boolean; style?: CSSProperties }> = ({ children, split, strip, style }) => { const P = usePick(), a = useSafe(), W = P(1920, 1080), H = P(1080, 1920), top = a.top + (strip ? P(60, 122) : 0); return <div style={{ position: "absolute", left: a.left, top, width: P(W - a.left * 2, split ? 860 : 920), height: H - top - (H - a.bottom), display: "flex", flexDirection: split ? P("row", "column") as any : "column", gap: P(split ? 70 : 50, 44), justifyContent: "center", ...style }}>{children}</div>; };
