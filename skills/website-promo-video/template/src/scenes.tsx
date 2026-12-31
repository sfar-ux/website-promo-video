import { CSSProperties, FC } from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ArrowRight, Check } from "lucide-react";
import { Accent, seen, useCardInk, BACK, Burst, Button, Enter, EVEN, GLIDE, go, Icon, IN, Logo, mix, on, OUT, Pointer, Rise, Slide, Stage, SWAP, useAd, useLook, usePick, useSafe, useT, useTheme } from "./kit";
import { AnyPanel } from "./panels";

// The ready-made scenes. `s` is the scene from ad.json together with its times (see timeline.mjs): s.at, s.end, s.items, ...
type S = { s: any };

// ---------- pile: the viewer's worries (or tasks, tabs, tools) fill the screen, then all of them pop
const spots = [[0.17, 0.17], [0.83, 0.19], [0.2, 0.8], [0.79, 0.82], [0.5, 0.11], [0.53, 0.89], [0.1, 0.32], [0.9, 0.32], [0.35, 0.22], [0.67, 0.27], [0.12, 0.67], [0.89, 0.66], [0.35, 0.74], [0.67, 0.73], [0.18, 0.93], [0.68, 0.05], [0.34, 0.05], [0.87, 0.94], [0.08, 0.06], [0.92, 0.06], [0.36, 0.93], [0.74, 0.36], [0.29, 0.33], [0.29, 0.66], [0.78, 0.7], [0.51, 0.78]];
const Pile: FC<S> = ({ s }) => {
  const t = useT(), P = usePick(), c = useTheme(), W = P(1920, 1080), H = P(1080, 1920), tints = [c.main, c.pop, "#ffffff", ...c.extra], ends = [0, s.turn, s.len - 0.5], fuss = go(t, s.at + s.len * 0.5, s.len * 0.4, EVEN), at = (i: number) => s.at + s.items[i];
  return <Enter s={s} look="soft" motif={false}>
    {s.words.map((w: string, i: number) => { const a = at(i), pop = s.at + s.pop[i], [x, y] = spots[i % spots.length], bg = tints[i % tints.length], k = go(t, pop, 0.45), px = P(x, 0.5 + (x - 0.5) * 0.98) * W, py = P(y, y < 0.5 ? 0.05 + y * 0.72 : 0.62 + (y - 0.6) * 0.92) * H; const size = 50 - Math.min(16, i), half = w.length * size * 0.27 + size + 24; if (t < a) return null;
      return <div key={i} style={{ position: "absolute", left: Math.min(W - half, Math.max(half, px)) + Math.sin(t * 1.6 + i * 1.7) * 9, top: py + Math.cos(t * 1.9 + i) * 9 + Math.sin(t * 47 + i) * fuss * 3, translate: "-50% -50%", rotate: `${Math.sin(t * 1.3 + i * 2.1) * 3 + Math.sin(t * 41 + i * 3) * fuss * 1.3}deg` }}>
        {t < pop ? <div style={{ fontSize: size, fontWeight: 600, letterSpacing: "-0.03em", whiteSpace: "nowrap", padding: "0.58em 0.95em", borderRadius: ["2em 2em 2em .5em", "2em 2em .5em 2em", ".5em 2em 2em 2em", "2em .5em 2em 2em"][i % 4], background: bg, color: on(bg, c.ink), boxShadow: "0 18px 40px -20px rgb(0 0 0/.4)", scale: `${go(t, a, 0.3, BACK, 0.3, 1)}` }}>{w}</div>
          : k < 1 ? Array.from({ length: 8 }, (_, q) => <i key={q} style={{ position: "absolute", left: -11, top: -11, width: 22, height: 22, borderRadius: 20, background: tints[q % 3 === 2 ? 0 : q % 3], opacity: 1 - k ** 3, transform: `rotate(${q * 45}deg) translateX(${20 + k * 170}px) scale(${1 - k * 0.7})` }} />) : null}</div>; })}
    {s.lines.map((l: string, i: number) => { const a = s.at + (s.lines.length > 1 ? ends[i] : 0), b = s.at + (s.lines.length > 1 ? ends[i + 1] : s.len - 0.5); return t >= a && t < b + 0.25 ? <AbsoluteFill key={i} style={{ alignItems: "center", justifyContent: "center", paddingBottom: P(0, 150) }}><Rise text={l} at={a + 0.05} out={b - 0.05} size={P(196, 216)} width={P(1560, 920)} align="center" /></AbsoluteFill> : null; })}
  </Enter>;
};

// ---------- reveal: one strong sentence on the brand's colour; the colour shrinks and becomes the logo
const Reveal: FC<S> = ({ s }) => {
  const t = useT(), P = usePick(), ad = useAd(), c = useTheme(), turn = s.at + s.turn, k = go(t, turn - 0.3, 0.55, SWAP), W0 = P(1920, 1080), H0 = P(1080, 1920), end = P(230, 280), mixed = (a: number, b: number) => a + (b - a) * k, cy = mixed(H0 / 2, P(370, 560)), bump = 1 + 0.09 * (go(t, turn + 0.2, 0.1) - go(t, turn + 0.3, 0.3));
  return <Enter s={{ enter: "circle", ...s }} look={s.look && k <= 0 ? s.look : k > 0 ? "paper" : "main"} motif={k > 0}>
    <div style={{ position: "absolute", left: W0 / 2 - mixed(W0, end) / 2, top: cy - mixed(H0, end) / 2, width: mixed(W0, end), height: mixed(H0, end), borderRadius: end * 0.28 * k, background: c.main, scale: `${bump}`, opacity: ad.logo ? 1 - go(t, turn + 0.12, 0.12) : 1 }} />
    {k > 0 ? <div style={{ position: "absolute", left: W0 / 2 - end / 2, top: P(370, 560) - end / 2, scale: `${bump}`, opacity: go(t, turn + 0.1, 0.12) }}><Logo size={end} /></div> : null}
    {t < turn ? <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", color: on(c.main, c.ink), paddingBottom: P(0, 150) }}><Rise text={s.text} at={s.at + 0.05} out={turn - 0.4} size={P(190, 200)} width={P(1600, 900)} max={P(3, 5)} align="center" /></AbsoluteFill> : null}
    {t >= turn ? <div style={{ position: "absolute", left: 0, right: 0, top: P(540, 770), display: "grid", justifyItems: "center", gap: P(26, 34) }}><Rise text={s.name ?? ad.name} at={turn + 0.12} size={P(190, 170)} width={P(1560, 900)} max={1} align="center" />{s.line ?? ad.tagline ? <Slide at={turn + 0.5} size={P(54, 50)} style={{ textAlign: "center", maxWidth: P(1400, 880) }}><Accent text={s.line ?? ad.tagline} colour={seen(c.main, c.paper, c.ink)} /></Slide> : null}</div> : null}
  </Enter>;
};

// ---------- typing: something is typed, and the product answers
const Typing: FC<S> = ({ s }) => {
  const t = useT(), P = usePick(), c = useTheme(), [a, b] = s.typed, n = Math.floor(go(t, s.at + a, b - a, EVEN) * s.command.length), term = s.style !== "prompt", bg = term ? "#0d1420" : "#ffffff", fg = term ? "#eef2f7" : on("#ffffff", c.ink), up = go(t, s.at - 0.1, 0.55), rows = s.output ?? [];
  return <Enter s={s}><Stage>
    {s.title ? <Rise text={s.title} at={s.at} size={P(116, 122)} width={P(1680, 900)} max={P(1, 3)} align={P("center", "left") as any} /> : null}
    <div style={{ borderRadius: c.radius * 1.7, border: `14px solid ${c.pop}`, background: bg, color: fg, fontFamily: term ? c.mono : c.font, translate: `0 ${(1 - up) * P(900, 1400)}px`, rotate: `${(1 - up) * 3}deg`, boxShadow: "0 60px 120px -60px rgb(0 0 0/.6)", overflow: "hidden", width: P(1500, "100%" as any), alignSelf: "center", boxSizing: "border-box" }}>
      {term ? <div style={{ display: "flex", gap: 14, padding: "26px 34px", borderBottom: "2px solid rgb(255 255 255/.1)" }}>{["#ff5f57", "#febc2e", "#28c840"].map((q) => <i key={q} style={{ width: 22, height: 22, borderRadius: 22, background: q }} />)}</div> : null}
      <div style={{ padding: P("40px 52px 48px", "36px 40px 44px"), fontSize: P(term ? 36 : 44, term ? 33 : 42), lineHeight: 1.35, fontWeight: 500, minHeight: P(440, 560) }}>
        <div data-fit={s.command} style={term ? undefined : { border: `3px solid ${c.main}`, borderRadius: 34, padding: "26px 32px", minHeight: 60, letterSpacing: "-0.02em" }}>{term ? <span style={{ color: c.pop }}>$ </span> : null}{s.command.slice(0, n)}<i style={{ display: "inline-block", width: term ? 18 : 5, height: "1.05em", verticalAlign: "-0.16em", marginLeft: 4, background: term ? c.pop : c.main, opacity: t < s.at + b + 0.2 ? 1 : 0 }} /></div>
        <div style={{ display: "grid", gridTemplateColumns: P(rows.length > 4 ? "1fr 1fr" : "1fr", "1fr"), gap: P("16px 40px", "15px"), marginTop: 30 }}>{rows.map((r: string, i: number) => { const at = s.at + s.items[i]; return <div key={i} style={{ display: "flex", gap: 20, alignItems: "baseline", opacity: go(t, at, 0.12), translate: `${go(t, at, 0.3, OUT, -24, 0)}px 0` }}><Check size={34} strokeWidth={3.4} color={term ? seen(c.pop, bg, "#ffffff") : seen(c.main, bg, c.ink)} style={{ flex: "none", alignSelf: "center" }} /><span data-fit={r}>{r}</span></div>; })}</div>
      </div></div></Stage></Enter>;
};

// ---------- cards: everything it can do, at a glance
const Cards: FC<S> = ({ s }) => {
  const t = useT(), P = usePick(), c = useTheme(), card = useCardInk(), n = s.items.length, list = s.cards ?? s.data, tints = [c.main, c.pop, ...c.extra], cols = P(n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : 4, n > 5 ? 1 : 1);
  return <Enter s={s}><Stage>
    <Rise text={s.title} at={s.at} size={P(112, 112)} width={P(1680, 900)} max={P(1, 2)} align={P("center", "left") as any} />
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols},1fr)`, gap: P(26, 18) }}>{list.map((x: any, i: number) => { const at = s.at + s.items[i], tint = tints[i % tints.length]; return (
      <div key={i} data-card="1" style={{ background: "#fff", color: on("#ffffff", c.ink), border: `3px solid ${mix("#ffffff", card, 0.1)}`, borderRadius: c.radius * 1.3, padding: P("32px 34px", n > 6 ? "16px 24px" : "24px 28px"), display: "flex", flexDirection: P("column", "row") as any, alignItems: P("flex-start", "center"), gap: P(20, 24), scale: `${go(t, at, 0.4, BACK, 0.5, 1)}`, opacity: go(t, at, 0.1), translate: `0 ${go(t, at, 0.4, OUT, 90, 0)}px` }}>
        <i style={{ display: "grid", placeItems: "center", width: P(84, n > 6 ? 70 : 88), height: P(84, n > 6 ? 70 : 88), borderRadius: 60, background: tint, color: on(tint, c.ink), flex: "none" }}><Icon name={x.icon} size={P(42, 40)} /></i>
        <div style={{ display: "grid", gap: 10 }}><b data-fit={x.title} style={{ fontSize: P(38, 40), fontWeight: 700, letterSpacing: "-0.035em", lineHeight: 1.1 }}>{x.title}</b>{x.text && (P(true, n <= 5)) ? <span data-fit={x.text} style={{ fontSize: 30, lineHeight: 1.3, color: mix("#ffffff", card, 0.66), letterSpacing: "-0.01em" }}>{x.text}</span> : null}</div></div>); })}</div>
  </Stage></Enter>;
};

// ---------- steps: the whole way on one line
const Steps: FC<S> = ({ s }) => {
  const t = useT(), P = usePick(), c = useTheme(), n = s.items.length, list: string[] = s.steps, draw = go(t, s.at + 0.35, Math.max(0.6, s.items[n - 1] - 0.1), GLIDE), l = useLook(s.look), W = P(1920, 1080);
  const at = (i: number) => P([260 + (i * 1400) / Math.max(1, n - 1), 760 - (i % 2 ? 110 : 0) - i * 26], [250 + (i % 2) * 120, 830 + (i * 620) / Math.max(1, n - 1)]), pts = list.map((_, i) => at(i));
  const d = pts.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [a, b] = pts[i - 1]; return P(`C${(a + x) / 2} ${b} ${(a + x) / 2} ${y} ${x} ${y}`, `C${a} ${(b + y) / 2} ${x} ${(b + y) / 2} ${x} ${y}`); }).join(" "), line = l.bg === c.main ? l.fg : c.main;
  return <Enter s={s}>
    <div style={{ position: "absolute", left: 0, right: 0, top: P(130, 280), display: "grid", justifyItems: "center", gap: P(30, 34) }}><Logo bg={l.bg} size={P(110, 116)} style={{ scale: `${go(t, s.at + 0.02, 0.4, BACK)}` }} /><Rise text={s.title} at={s.at + 0.1} size={P(134, 134)} width={P(1660, 900)} max={P(2, 2)} align="center" /></div>
    <svg viewBox={P("0 0 1920 1080", "0 0 1080 1920")} style={{ position: "absolute", inset: 0 }}><path d={d} fill="none" stroke={line} strokeWidth={42} strokeLinecap="round" pathLength={1} strokeDasharray="1 2" strokeDashoffset={1 - draw} opacity={draw > 0.002 ? 1 : 0} /></svg>
    {list.map((x, i) => <div key={i} style={{ position: "absolute", left: pts[i][0], top: pts[i][1] }}><i style={{ position: "absolute", left: -60, top: -60, width: 120, height: 120, boxSizing: "border-box", borderRadius: 99, background: c.pop, color: on(c.pop, c.ink), border: `12px solid ${line}`, display: "grid", placeItems: "center", fontStyle: "normal", fontSize: 56, fontWeight: 800, scale: `${go(t, s.at + s.items[i], 0.4, BACK)}` }}>{i + 1}</i>
      <span data-fit={x} style={{ position: "absolute", top: P(82, -36), left: P(0, 92), translate: P("-50% 0", "0 0"), whiteSpace: P(n > 4 ? "normal" : "nowrap", "nowrap") as any, width: P(n > 4 ? 270 : undefined, undefined), textAlign: P("center", "left") as any, fontSize: P(44, 56), lineHeight: 1.1, fontWeight: 700, letterSpacing: "-0.03em", opacity: go(t, s.at + s.items[i] + 0.1, 0.2) }}>{x}</span></div>)}
  </Enter>;
};

// ---------- feature: words on one side, the product at work on the other
const Feature: FC<S> = ({ s }) => {
  const t = useT(), P = usePick(), ad = useAd(), l = useLook(s.look), c = useTheme(), strip = Boolean(ad.steps && s.step), pill = s.tag || (s.step && !strip);
  return <Enter s={s}><Stage split strip={strip}>
    <div style={{ flex: P("1 1 0", "none"), minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: P(38, 24) }}>
      {pill ? <span style={{ alignSelf: "flex-start", display: "flex", alignItems: "center", gap: 16, background: "#fff", color: on("#ffffff", c.ink), borderRadius: 99, padding: "9px 32px 9px 9px", fontSize: 34, fontWeight: 600, letterSpacing: "-0.02em", whiteSpace: "nowrap", scale: `${go(t, s.at + 0.02, 0.35, BACK)}`, transformOrigin: "0 50%" }}><i style={{ display: "grid", placeItems: "center", width: 62, height: 62, borderRadius: 40, background: c.pop, color: on(c.pop, c.ink), fontStyle: "normal", fontWeight: 800, fontSize: 36 }}>{s.icon || !strip ? <Icon name={s.icon} size={34} /> : s.step}</i>{s.tag ?? `Step ${s.step}`}</span> : null}
      <Rise text={s.title} at={s.at + 0.05} size={P(130, 122)} width={P(820, 860)} max={P(4, 3)} />
      {s.sub ? <Slide at={s.at + 0.35} size={P(42, 41)}><Accent text={s.sub} colour={l.bg === c.paper ? seen(c.main, l.bg, c.ink) : undefined} /></Slide> : null}</div>
    <div data-room="1" style={{ flex: P("0 0 790px", "1 1 0"), minHeight: 0, alignSelf: P("center", "stretch"), height: P(s.panel.kind === "shot" ? 680 : 760, undefined), display: "flex", flexDirection: "column", justifyContent: P("center", "flex-start") }}><AnyPanel s={s} /></div>
  </Stage></Enter>;
};
/** ad.steps: a strip that always shows which step the film is at. */
export const Strip: FC<{ scenes: any[] }> = ({ scenes }) => {
  const t = useT(), P = usePick(), ad = useAd(), c = useTheme(), card = useCardInk(), mine = scenes.filter((s) => s.type === "feature" && s.step); if (!ad.steps || !mine.length) return null;
  const from = (n: number) => mine.find((s) => s.step === n)?.at ?? 1e9, last = mine[mine.length - 1].end, show = go(t, mine[0].at - 0.1, 0.4, BACK) - go(t, last - 0.3, 0.25, IN), grey = mix("#ffffff", card, 0.12), dim = mix("#ffffff", card, 0.6), ink = on("#ffffff", c.ink), small = P(32, ad.steps.length > 3 ? 26 : 30);
  return <div style={{ position: "absolute", left: P(120, 80), right: P(120, 80), top: P(44, 256), display: "flex", alignItems: "center", gap: P(20, 12), background: "#fff", color: ink, borderRadius: 99, padding: "11px 28px 11px 11px", boxShadow: "0 24px 50px -34px rgb(0 0 0/.6)", translate: `0 ${(1 - show) * -420}px` }}>{ad.steps.map((name: string, i: number) => { const at = from(i + 1), next = i + 1 < ad.steps.length ? from(i + 2) : last, lit = t >= at, done = t >= next; return <div key={i} style={{ display: "contents" }}>
    {i ? <i style={{ flex: 1, height: 8, borderRadius: 8, background: grey }}><i style={{ display: "block", height: "100%", borderRadius: 8, background: c.main, width: `${go(t, at - 0.2, 0.4) * 100}%` }} /></i> : null}
    <i style={{ display: "grid", placeItems: "center", width: P(56, 48), height: P(56, 48), flex: "none", borderRadius: 40, fontStyle: "normal", fontWeight: 800, fontSize: P(32, 27), background: done ? c.pop : lit ? c.main : grey, color: done ? on(c.pop, c.ink) : lit ? on(c.main, c.ink) : dim, scale: `${1 + 0.25 * (go(t, at, 0.12) - go(t, at + 0.12, 0.35))}` }}>{done ? <Check size={30} strokeWidth={3.4} /> : i + 1}</i><span data-fit={name} style={{ fontSize: small, fontWeight: 700, letterSpacing: "-0.03em", whiteSpace: "nowrap", color: lit ? ink : dim }}>{name}</span></div>; })}</div>;
};

// ---------- screen: the real site in a window, scrolled and clicked
const Screen: FC<S> = ({ s }) => {
  const t = useT(), P = usePick(), c = useTheme(), card = useCardInk(), ad = useAd(), press = s.at + s.press, up = go(t, s.at - 0.1, 0.6), k = go(t, s.at + 0.7, s.press - 1.5, GLIDE), [a, b] = s.scroll ?? [0, 0.3], W = P(1500, 900), H = P(700, 900), bar = 66, m = go(t, press - 0.7, 0.55, GLIDE), [x, y] = P(s.click, s.tallClick ?? s.click) ?? [0.5, 0.5], ratio = P(s.ratio ?? 0.625, s.tallRatio ?? s.ratio ?? 2), high = W * ratio, move = -(a + (b - a) * k) * Math.max(0, high - H);
  return <Enter s={s}><Stage>
    <Rise text={s.title} at={s.at} size={P(108, 116)} width={P(1680, 900)} max={P(1, 2)} align={P("center", "left") as any} />
    <div style={{ alignSelf: "center", width: W, height: H + bar, borderRadius: 36, overflow: "hidden", background: "#fff", boxShadow: "0 70px 130px -60px rgb(0 0 0/.65)", border: `3px solid ${mix("#ffffff", card, 0.14)}`, translate: `0 ${(1 - up) * 1300}px`, rotate: `${(1 - up) * 3}deg`, position: "relative", flex: "none" }}>
      <div style={{ height: bar, display: "flex", alignItems: "center", gap: 12, padding: "0 26px", background: mix("#ffffff", card, 0.06), color: on("#ffffff", c.ink) }}>{["#ff5f57", "#febc2e", "#28c840"].map((q) => <i key={q} style={{ width: 20, height: 20, borderRadius: 20, background: q }} />)}<span style={{ margin: "0 auto", background: "#fff", borderRadius: 30, padding: "7px 34px", fontSize: 25, fontWeight: 500 }}>{ad.url}</span></div>
      <div style={{ position: "relative", height: H, overflow: "hidden" }}><Img src={staticFile(P(s.image, s.tallImage ?? s.image))} style={{ position: "absolute", left: 0, top: move, width: W }} />
        {s.click ? <div style={{ position: "absolute", left: x * W, top: y * H }}><i style={{ position: "absolute", left: -70, top: -70, width: 140, height: 140, boxSizing: "border-box", borderRadius: 99, border: `8px solid ${c.main}`, scale: `${go(t, press, 0.5, OUT, 0.2, 1.3)}`, opacity: t < press ? 0 : 1 - go(t, press, 0.6) }} /><Pointer x={(1 - m) * 420} y={(1 - m) * 420} press={press} /></div> : null}</div></div>
  </Stage></Enter>;
};

// ---------- end: one sentence, one button, one address
const End: FC<S> = ({ s }) => {
  const t = useT(), P = usePick(), ad = useAd(), press = s.at + s.press, l = useLook(s.look ?? "pop"), c = useTheme(), move = go(t, press - 0.75, 0.6, GLIDE), leave = go(t, press + 0.35, 0.5, IN), show = (d: number): CSSProperties => ({ opacity: go(t, s.at + d, 0.15), translate: `0 ${go(t, s.at + d, 0.45, OUT, 50, 0)}px` });
  return <Enter s={s} look="pop"><Stage style={{ alignItems: "center", textAlign: "center", gap: P(52, 62), left: 80, width: P(1760, 920) }}>
    <div style={{ display: "flex", alignItems: "center", gap: 24, ...show(0.05) }}><Logo bg={l.bg} size={96} /><b style={{ fontSize: 66, fontWeight: 800, letterSpacing: "-0.04em" }}>{ad.name}</b></div>
    <Rise text={s.text} at={s.at + 0.05} size={P(184, 166)} width={P(1700, 900)} max={P(2, 4)} align="center" />
    <div style={{ position: "relative", ...show(0.5) }}><Button press={press} look={l.bg === c.main ? "paper" : "main"} size={56}>{s.button}<ArrowRight size={58} strokeWidth={2.6} /></Button><Burst at={press} far={420} n={34} /><Pointer x={420 + (1 - move) * 420 + leave * 300} y={92 + (1 - move) * 500 + leave * 420} press={press} /></div>
    <div data-fit={s.url ?? ad.url} style={{ fontSize: P(52, 50), fontWeight: 600, letterSpacing: "-0.02em", ...show(0.75) }}>{s.url ?? ad.url}</div>
  </Stage></Enter>;
};

export const scenes: Record<string, FC<S>> = { pile: Pile, reveal: Reveal, typing: Typing, cards: Cards, steps: Steps, feature: Feature, screen: Screen, end: End };
