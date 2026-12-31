# Contributing

New panels, scene types, motifs and moods are welcome, and so are films you made: open an issue with a link and it can go into the README.

1. `node skills/website-promo-video/scripts/new.mjs promo-video`, and work in that copy.
2. A new scene type needs a plan in `src/timeline.mjs` (when do its parts arrive, what makes a sound), a component in `src/scenes.tsx`, its required keys in `tools/check.mjs`, and an entry in `references/scenes.md`.
3. `npx tsc`, `npm run check` and `npm run look` must be clean in both shapes. Try a dark theme, long words and three to eight items.
4. Copy your changes back into `skills/website-promo-video/template/` and add a picture of the scene to the pull request.

Please add nothing that needs an account, an API key, a recording or a font with an unclear licence.
