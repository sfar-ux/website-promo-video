// The one clock of the film. The pictures (src/) and the sound (tools/sound.mjs) both read their moments from here, so they can never drift apart.
// All times are seconds. Music runs at 120 beats a minute: a beat is 0.5 s, and every scene starts and ends on a beat.
export const FPS = 30, BEAT = 0.5;
const snap = (x, to = 0.125) => Math.round(x / to) * to;
/** n moments from `from` on, `gap` apart, squeezed so that the last one is not later than `to`. */
const spread = (n, from, to, gap = 0.25) => Array.from({ length: n }, (_, i) => snap(from + i * Math.min(gap, n > 1 ? (to - from) / (n - 1) : 0), 1 / 16));
const words = (...x) => x.flat(9).filter((s) => typeof s === "string").join(" ").split(/\s+/).filter(Boolean).length;
export const panelItems = (p) => (!p ? 0 : (p.rows ?? p.messages ?? p.fields ?? p.cards ?? []).length);

/** For every scene type: its shortest good length, and when its parts arrive (seconds after the scene starts). `ev` are the moments that make a sound. */
const plans = {
  pile: (s) => ({ min: 4, plan: (L) => {
    const n = s.words.length, start = Math.min(5, n), land = Array.from({ length: n }, (_, i) => (i < start ? -1 : 0.25 + ((i - start) * (L - 1.4)) / Math.max(1, n - start))), pop = Array.from({ length: n }, (_, i) => L - 0.5 + 0.125 * (i % 4)), turn = snap((L - 0.5) / 2, 0.25);
    return { items: land, pop, turn, ev: [...land.filter((t) => t > 0).map((t, i) => ["pop", t, i]), ...[0, 1, 2, 3].map((i) => ["burst", L - 0.5 + 0.125 * i, i]), ["rise", L - 1, 0]] };
  } }),
  reveal: () => ({ min: 4, plan: (L) => { const turn = snap(L / 2, 0.5); return { items: [], turn, ev: [["boom", 0, 0], ["whoosh", turn - 0.3, 0], ["ding", turn + 0.45, 0]] }; } }),
  typing: (s) => ({ min: 4, plan: (L) => {
    const rows = s.output ?? [], typed = [0.3, 0.3 + Math.min(1.1, s.command.length * 0.045)], items = spread(rows.length, typed[1] + 0.35, L - 1.1, 0.2);
    return { items, typed, ev: [["type", typed[0], s.command.length, typed[1] - typed[0]], ...items.map((t, i) => ["note", t, i])] };
  } }),
  cards: (s) => ({ min: 2.5, plan: (L) => { const items = spread(s.items.length, 0.1, L - 1.2, 0.125); return { items, ev: items.map((t, i) => ["pop", t, i]) }; } }),
  steps: (s) => ({ min: 1.5 + s.items.length * 0.5, plan: (L) => { const items = spread(s.items.length, 0.5, L - 1, 0.375); return { items, ev: items.map((t, i) => ["note", t, i * 2]) }; } }),
  screen: () => ({ min: 4, plan: (L) => ({ items: [], press: snap(L * 0.72), ev: [["whoosh", 0.7, 0], ["click", snap(L * 0.72), 0]] }) }),
  feature: (s) => ({ min: 3, plan: (L) => {
    const p = s.panel ?? {}, k = p.kind, n = panelItems(p), press = snap(L - 1, 0.25);
    const gap = { chat: 0.55, form: 0.5, board: 0.125, bars: 0.15, list: 0.15, checks: 0.3 }[k] ?? 0.25, first = k === "form" ? 0.5 : 0.35;
    const items = spread(n, first, k === "form" ? press - 0.6 : L - 1.1, gap);
    const ev = k === "form" ? [...items.map((t, i) => ["type", t, (p.fields[i].value ?? "").length, 0.3]), ["ding", press, 1]]
      : k === "board" ? [...items.map((t, i) => ["pop", t, i]), ["pop", press - 0.4, 4], ["ding", press, 2]]
      : k === "list" ? [...items.map((t, i) => ["pop", t, i]), ...(p.press === undefined ? [] : [["ding", press, 0]])]
      : k === "number" ? [["note", 0.4, 2], ["ding", 1.1, 1]] : k === "shot" ? (p.click ? [["click", press, 0]] : []) : items.map((t, i) => ["pop", t, i + 1]);
    return { items, press, ev };
  } }),
  end: () => ({ min: 4, plan: (L) => { const press = snap(Math.min(2, L / 2), 0.5); return { items: [], press, ev: [["ding", press, 3]] }; } }),
  custom: (s) => ({ min: 3, plan: () => ({ items: s.cues ?? [], ev: (s.sounds ?? []).map(([k, t, i = 0]) => [k, t, i]) }) }),
};
export const TYPES = Object.keys(plans);

/** Seconds a scene's big words need to be read once, at an easy pace. */
export const readingTime = (s) => 0.8 + 0.3 * words(s.text ?? "", s.title ?? "", s.sub ?? "", s.lines ?? [], s.line ?? "");

/** ad: the content of ad.json. voice: { "file.wav": seconds }, written by tools/sound.mjs. */
export function timeline(ad, voice = {}) {
  let at = 0;
  const scenes = ad.scenes.map((s, i) => {
    const make = plans[s.type]; if (!make) throw new Error(`Scene ${i + 1}: unknown type "${s.type}". Known: ${TYPES.join(", ")}`);
    const { min, plan } = make(s), speech = s.voice ? (voice[s.voice] ?? 0) : 0;
    const need = Math.max(s.seconds ?? Math.max(min, readingTime(s)), speech ? speech + 0.6 : 0), len = Math.ceil(need / BEAT - 1e-6) * BEAT, p = plan(len);
    if (s.cues) p.items = s.cues; // Own moments, for example the seconds at which a narrator says each word.
    const scene = { ...s, i, at, len, end: at + len, ...p, ev: undefined };
    scene.events = (s.cues && s.type !== "custom" ? [...s.cues.map((t, k) => ["pop", t, k]), ...p.ev.filter((e) => !["pop", "note", "type"].includes(e[0]))] : p.ev).map(([kind, t, n, d]) => ({ kind, t: at + t, n, d }));
    if (i) scene.events.push({ kind: "whoosh", t: at - 0.28, n: 0 });
    if (s.voice) scene.speech = [at + 0.25, at + 0.25 + speech];
    at += len; return scene;
  });
  const last = scenes[scenes.length - 1], poster = typeof ad.poster === "number" ? ad.poster : last.end - 0.7;
  return { scenes, length: at, frames: Math.round(at * FPS), poster, events: scenes.flatMap((s) => s.events) };
}
/** When a scene is complete and still: the moment to look at it. */
export const settled = (s) => (s.type === "pile" ? s.at + s.len - 0.9 : s.type === "reveal" ? s.at + s.len - 0.5 : s.end - 0.45);
