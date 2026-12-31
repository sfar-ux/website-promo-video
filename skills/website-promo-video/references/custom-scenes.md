# Your own scene

Put a component in `src/custom.tsx` and export it in `custom`. In `ad.json`:

```json
{ "type": "custom", "component": "Rain", "seconds": 4, "text": "Rain today?", "cues": [0.5, 1, 1.5], "sounds": [["pop", 0.5, 0], ["ding", 1.5, 2]] }
```

`s` in the component is this object plus `s.at` and `s.end`, the scene's start and end in the film, in seconds.

```tsx
const Rain: FC<{ s: any }> = ({ s }) => {
  const t = useT(), P = usePick(), c = useTheme();       // t: seconds in the film. P(wide, tall): the value for the shape being drawn
  return <Enter s={s}><Stage style={{ alignItems: "center" }}>
    <Rise text={s.text} at={s.at + 0.05} size={P(170, 160)} width={P(1600, 900)} align="center" />
    {s.cues.map((q: number, i: number) => <i key={i} style={{ width: 120, height: 120, borderRadius: 60, background: c.main, scale: `${go(t, s.at + q, 0.4, BACK)}` }} />)}
  </Stage></Enter>;
};
export const custom = { Hello, Rain };
```

## The kit (`src/kit.tsx`)

- `go(t, start, length, ease?, from?, to?)`: a number that moves from 0 to 1 (or `from` to `to`). Eases: `OUT` (default: quick, then soft), `BACK` (a small overshoot, for things that pop), `GLIDE` (for a pointer or a camera), `SWAP` (for scene changes), `IN` (for leaving), `EVEN`.
- `Enter` (ground and entrance), `Stage` (the area where words are safe, in both shapes), `Rise` (headline), `Slide` (softer line), `Panel` + `Fit` (white card whose content always fits; its parent needs a height and `data-room="1"`), `Button`, `Pointer`, `Burst`, `Icon`, `Logo`.
- `useTheme()` for colours; `on(background)` gives the colour of words on it; `mix(a, b, 0.2)`; `seen(colour, background, ink)` when a colour must be visible as a line or a word.

## Rules

- A picture depends only on `t`. No CSS transitions or animations, no timers, no `Math.random()`: frames are drawn in any order. For variety use the index, for example `Math.sin(i * 1.7)`.
- Move `translate`, `scale`, `rotate` and `opacity`. Start fast, end soft: 0.3 to 0.6 s. Then hold still, so that it can be read.
- Wide is 1920 × 1080, tall is 1080 × 1920. Words in tall films stay between y 250 and 1536 and between x 60 and 1000.
- Words need at least 28 px. Put `data-fit={text}` on every element with words: `npm run check` then watches it.
- Every visible hit gets a sound at the same second (`sounds`), and every sound has something to see. Kinds: `pop`, `burst`, `note`, `click`, `ding`, `whoosh`, `rise`, `boom`. The third value is the pitch, 0 to 8.

## Ideas that carry a scene

Think of the one moment in which the product helps, and show exactly that: the messy thing sorts itself; the long thing becomes short; two things meet; a counter stops; a map draws a route; the same screen before and after. One movement the viewer remembers is better than ten that decorate.
