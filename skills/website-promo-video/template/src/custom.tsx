import { FC } from "react";
import { BACK, Enter, go, Rise, Stage, usePick, useT, useTheme } from "./kit";

// Your own scenes. In ad.json: { "type": "custom", "component": "Hello", "seconds": 3, "text": "...", "cues": [0.5, 1], "sounds": [["pop", 0.5], ["ding", 1]] }
// `s` is that object, plus s.at and s.end (seconds in the film). Rules: move only with useT() and go(); put words in <Rise> or an element with data-fit; keep them inside <Stage>.
const Hello: FC<{ s: any }> = ({ s }) => {
  const t = useT(), P = usePick(), c = useTheme();
  return <Enter s={s}><Stage style={{ alignItems: "center" }}>
    <Rise text={s.text} at={s.at + 0.05} size={P(170, 160)} width={P(1600, 900)} align="center" />
    <i style={{ width: 160, height: 160, borderRadius: 99, background: c.main, scale: `${go(t, s.at + 0.5, 0.4, BACK)}` }} />
  </Stage></Enter>;
};
export const custom: Record<string, FC<{ s: any }>> = { Hello };
