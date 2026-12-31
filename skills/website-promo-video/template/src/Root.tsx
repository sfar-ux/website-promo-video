import { FC, useEffect, useState } from "react";
import { Composition, continueRender, delayRender, staticFile } from "remotion";
import { Ad, ad, film } from "./Ad";
import { FPS } from "./timeline.mjs";

/** Letters first: headlines are measured, so every font must be there before the first picture. */
const Page: FC = () => {
  const [wait] = useState(() => delayRender("fonts")), [ready, set] = useState(false);
  useEffect(() => { (async () => {
    const f = ad.theme.font; if (f && typeof f === "object") document.fonts.add(await new FontFace(f.family, `url(${staticFile(f.file)})`, { weight: f.weight ?? "100 900" }).load());
    const words = JSON.stringify(ad); await Promise.all([["Geist Variable", 800], ["Geist Variable", 500], ["Geist Mono Variable", 500], ["Noto Sans Devanagari Variable", 800], ["Noto Sans Devanagari Variable", 500]].map(([n, w]) => document.fonts.load(`${w} 40px "${n}"`, words))); set(true); continueRender(wait);
  })(); }, [wait]);
  return ready ? <Ad /> : null;
};
export const Root: FC = () => <>
  <Composition id="wide" component={Page} durationInFrames={film.frames} fps={FPS} width={1920} height={1080} />
  <Composition id="tall" component={Page} durationInFrames={film.frames} fps={FPS} width={1080} height={1920} />
</>;
