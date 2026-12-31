# Voice, music, languages

## Music and effects

`npm run render` makes them (or `npm run sound` alone). Everything is computed in `tools/sound.mjs`; no recordings are used, so there is nothing to license. The groove follows `mood`; key and tune come from the product's name, so each product gets its own. `"key": -5` to `6` moves it by hand.

If the user has their own track: put `sound.wav` in `public/` yourself and render with `npx remotion render src/index.ts wide out/film.mp4` (`npm run render` would overwrite it).

## A narrator

1. Write one short spoken line per scene. Spoken words add to the picture; they do not read it out. About 2.5 words a second.
2. Get one .wav per scene: the user's own recording, or a text-to-speech tool they already have and may use for this. Do not copy a real person's voice without their clear consent. Convert with `npx remotion ffmpeg -i in.mp3 public/voice/1.wav`.
3. Set `"voice": "1.wav"` on the scene. `npm run sound` measures the files, makes each scene long enough, evens out their loudness and lowers the music while someone speaks. Run it before `check` and `look`, because it changes the lengths.
4. To let parts appear with their words, set `cues` (seconds after the scene's start; the voice starts at 0.25).

Most people watch without sound: the film must be clear without the voice.

## Languages

Latin, Cyrillic and Devanagari (Hindi, Marathi, Nepali) work out of the box. For another script give a font that has it: `"font": { "family": "Noto Sans Arabic", "file": "fonts/arabic.woff2" }`, with the file in `public/fonts/`. Right-to-left lines need `dir="rtl"` in the scene code. Look closely at the pictures: letters may be taller, so shorter headlines are safer.
