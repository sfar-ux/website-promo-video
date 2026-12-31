# Website Promo Video

[![test](https://github.com/sfar-ux/website-promo-video/actions/workflows/test.yml/badge.svg)](https://github.com/sfar-ux/website-promo-video/actions/workflows/test.yml) [![licence: MIT](https://img.shields.io/badge/licence-MIT-1f7a4d)](LICENSE)

**Give your coding agent a URL. Get an animated ad for your website, for YouTube and for Reels.**

An open agent skill for **Claude Code, Codex, Antigravity**, Cursor, Gemini CLI, GitHub Copilot and every other agent that reads `SKILL.md`. It looks at your site, writes the story in your own words and colours, animates it in code, makes the music, checks every frame and renders the mp4s.

<p align="center"><img src="media/fernly-wide.webp" width="66%" alt="Animated ad for the example site Fernly, wide"> <img src="media/fernly-tall.webp" width="21%" alt="The same ad as a 9:16 reel"></p>

<p align="center"><sub>Made by this skill for a <a href="examples/fernly">made-up example site</a>. With sound: <a href="https://github.com/sfar-ux/website-promo-video/releases/latest">download the films</a>.</sub></p>

- **16:9 and 9:16 from one file.** YouTube, X and LinkedIn; Instagram Reels, Shorts and TikTok. Words stay clear of the apps' buttons and captions.
- **Music and effects in sync.** Computed on your machine, no recordings or samples, so there is no music to license.
- **No API keys, no accounts, no credits.** Node.js 20 or newer is all you install.
- **Checked, not guessed.** A tool finds words that overflow, overlap, are too small or fall under app buttons, and numbers that are not on your site.
- **Yours to change.** The film is one small `ad.json`, plus React if you want to draw your own scene.

## Install

**Any agent** (Claude Code, Codex, Antigravity, Cursor, Copilot, Gemini CLI, OpenCode...)

```bash
npx skills add sfar-ux/website-promo-video
```

<details><summary><b>Claude Code</b>, as a plugin</summary>

```
/plugin marketplace add sfar-ux/website-promo-video
/plugin install website-promo-video@website-promo-video
```
</details>

<details><summary><b>Codex</b></summary>

```bash
npx skills add sfar-ux/website-promo-video -a codex -g
```

or as a plugin, see [Commands](#commands). Call it with `$website-promo-video`.
</details>

<details><summary><b>Antigravity</b></summary>

```bash
npx skills add sfar-ux/website-promo-video -a antigravity -g
```

Call it with `/website-promo-video`, or just ask for a promo video.
</details>

<details><summary><b>By hand</b></summary>

Copy the folder [`skills/website-promo-video`](skills/website-promo-video) to where your agent looks for skills:

| Agent | For you, everywhere | For one project |
| --- | --- | --- |
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| Codex | `~/.agents/skills/` | `.agents/skills/` |
| Antigravity | `~/.gemini/config/skills/` | `.agents/skills/` |
</details>

## Commands

`-g` installs for all your projects. Leave it out, and run the command in a project's folder, to install for that project only.

| | Claude Code | Codex | Antigravity |
| --- | --- | --- | --- |
| **Install** | `npx skills add sfar-ux/website-promo-video -a claude-code -g` | `npx skills add sfar-ux/website-promo-video -a codex -g` | `npx skills add sfar-ux/website-promo-video -a antigravity -g` |
| **Call it** | `/website-promo-video` | `$website-promo-video` | `/website-promo-video` |

The same for every agent:

| To | Run |
| --- | --- |
| check Node.js (20 or newer) | `node --version` |
| see installed skills | `npx skills list -g` |
| update | `npx skills update website-promo-video -g` |
| remove | `npx skills remove website-promo-video -g` |

As a plugin:

| | Claude Code (type it inside) | Codex (in a terminal) |
| --- | --- | --- |
| **1** | `/plugin marketplace add sfar-ux/website-promo-video` | `codex plugin marketplace add sfar-ux/website-promo-video` |
| **2** | `/plugin install website-promo-video@website-promo-video` | `codex plugin add website-promo-video@website-promo-video` |

Inside a film's folder (`promo-video/`), your agent runs these for you, and you can too:

| Command | What it does |
| --- | --- |
| `npm run capture -- https://my-site.com` | reads colours, fonts, words, logo and screenshots from the site |
| `npm run check` | finds words that do not fit, overlap or are too small |
| `npm run look` | puts all scenes in one picture; `npm run look -- tall 3.5,7` shows exact seconds |
| `npm run sound` | makes the music and effects |
| `npm run studio` | opens the film to watch and change live |
| `npm run render` | makes both films; `npm run render -- tall` or `-- wide` makes one |

## Use

Say it in your own words, in any language:

> Make a promo video for https://my-site.com

> Make a 20 second reel for this project. Playful, start with the problem.

> Mere website ka ad banao, reel aur YouTube dono ke liye.

> Make a 45 second "how it works" video with these four steps, and leave room for my voice.

The first run installs Remotion and a headless Chrome (about 700 MB). Your agent then shows you the story, looks at its own frames, fixes what is wrong and hands you `out/your-site-16x9.mp4`, `out/your-site-9x16.mp4` and a poster picture for each.

## What a film is made of

<img src="media/scenes.png" alt="Contact sheet with the ready-made scenes">

| Scene | What happens |
| --- | --- |
| `pile` | the viewer's worries fill the screen, then burst |
| `reveal` | one strong sentence shrinks into your logo |
| `screen` | your real page in a browser window, scrolled and clicked |
| `feature` | words beside a card at work: form, list, bars, chat, checks, board, number or screenshot |
| `typing` | a terminal or a prompt box, and the answers |
| `steps`, `cards` | the whole way on one line; everything at a glance |
| `end` | one sentence, one button, one address |
| `custom` | the scene only your product can have; your agent draws it |

```json
{ "type": "feature", "title": "One short list a day.", "look": "main",
  "panel": { "kind": "list", "press": 0, "rows": [
    { "icon": "droplets", "title": "Water the fern", "sub": "Kitchen window", "action": "Now", "done": "Done" }] } }
```

All of it: [scenes](skills/website-promo-video/references/scenes.md) · [own scenes](skills/website-promo-video/references/custom-scenes.md) · [voice, music, languages](skills/website-promo-video/references/voice-and-sound.md)

## Without an agent

```bash
git clone https://github.com/sfar-ux/website-promo-video && cd website-promo-video
node skills/website-promo-video/scripts/new.mjs promo-video && cd promo-video
npm run capture -- https://my-site.com   # colours, fonts, words, logo, screenshots
npm run studio                            # edit ad.json and watch it change
npm run check && npm run look             # find mistakes, see all scenes
npm run render                            # the finished films
```

## Good to know

- **Honest by design.** The skill tells the agent to use only claims from your site, to mark drawn data as an example, and never to invent users, ratings or reviews. Please keep it that way, and make ads only for things you may advertise.
- **It cannot hear.** The sound's loudness and timing are measured, but listen once before you post.
- **Where it comes from.** It grew out of the ads for [TechPath AI](https://techpath-ai-seven.vercel.app/), a free career guide for engineering students in India.
- **Tested** by [this workflow](.github/workflows/test.yml) on Windows, macOS and Linux.

## Licence

MIT for everything in this repository. The films you make are yours. Rendering uses [Remotion](https://remotion.dev/license), which is free for individuals and companies of up to three people; larger companies need a Remotion licence. Fonts (Geist, Noto Sans Devanagari: OFL) and icons (Lucide: ISC) are installed from npm.

If it made you a film, a star helps others find it. Films, ideas and problems: [open an issue](https://github.com/sfar-ux/website-promo-video/issues).
