# ad.json: everything you can write

```jsonc
{
  "name": "Fernly",                       // shown at the reveal and the end
  "url": "fernly.app",                    // shown at the end and in browser windows
  "tagline": "Keep every plant **alive.**", // **words** take the accent colour
  "logo": "logo.svg",                     // in public/; without it the first letter is used
  "mood": "bright",                       // music: bright | calm | bold | playful
  "theme": {
    "paper": "#f6f3ea", "ink": "#16241c", // ground and words of the site
    "main": "#1f7a4d", "pop": "#ffc83d",  // its main colour, and a second one that stands out from it
    "extra": ["#ee7b52", "#a9d8ea"],      // for icons, bars and confetti
    "motif": "blobs",                     // shapes in the ground: rings | blobs | slabs | dots | grid | none
    "radius": 32,                         // 0 (sharp) to 40 (soft): as on the site
    "weight": 800,                        // of headlines, 500 to 900
    "font": { "family": "Site Font", "file": "fonts/site.woff2" } // optional; a font you may use, in public/
  },
  "steps": ["Snap it", "Place it", "Relax"], // optional: a strip over all features that have "step": 1, 2, 3 (names of one or two words)
  "poster": 28.5,                         // optional: the second used as still; by default the end card
  "scenes": [ ... ]
}
```

## For every scene

| Key | Meaning |
| --- | --- |
| `look` | the ground: `paper`, `main`, `pop`, `ink`, `soft`, `extra1`, `extra2`... or a `#hex`. The colour of the words is chosen for you. |
| `enter` | how it comes in: `sheet` (default), `circle`, `push`, `cut` |
| `seconds` | only if you want another length than the reading time gives. Rounded up to half a second, to stay on the beat. |
| `voice` | a .wav in `public/voice/` that is spoken here. The scene becomes long enough for it. |
| `cues` | own moments for the parts, in seconds after the scene's start, for example when a narrator says each word |

Headlines are set as large as they fit and broken at the best place. `\n` forces a break.

## Scene types

**pile** — thoughts, tasks or problems fill the screen around one or two big lines; at the end all of them burst.
`{ "type": "pile", "lines": ["Is it thirsty?", "Or drowning?"], "words": ["Yellow leaf?", "Water today?", ...] }`
10 to 20 words, each at most three words long, in the viewer's own voice.

**reveal** — one strong sentence on the main colour, which then shrinks into the logo, with name and tagline.
`{ "type": "reveal", "text": "Your plants can't talk.", "line": "other tagline (optional)" }`

**typing** — something is typed and the product answers. `style`: `terminal` (default) or `prompt` (a search or chat box).
`{ "type": "typing", "title": "One command.", "command": "npx thing ship", "output": ["Built", "Tested", "Live"] }`
Up to six short answers. Commands must be real ones.

**feature** — words on one side, a white card with the product at work on the other (below, in tall films).
`{ "type": "feature", "title": "Say where it lives.", "sub": "The plan **fits its light.**", "tag": "Smart plan", "icon": "sun", "step": 2, "panel": { ... } }`
`tag` with `icon` is a small label over the headline. `step` belongs to `ad.steps`.

**screen** — a real picture of the site in a browser window that scrolls and is clicked.
`{ "type": "screen", "title": "Start here.", "image": "shots/wide.png", "ratio": 0.625, "tallImage": "shots/phone.png", "tallRatio": 2.167, "scroll": [0, 0.35], "click": [0.17, 0.68], "tallClick": [0.34, 0.6] }`
`ratio` is height ÷ width of the picture (capture writes them in `site/site.json` under `shots`). `scroll` goes from 0 (top) to 1 (bottom). `click` is a place in the window (x, y from 0 to 1) *after* scrolling: look at the frame and move it until the arrow is on the button. In a wide window about 0.47 × its width of the picture is visible at once; use `full.png` for long scrolls.

**cards** — everything it can do, at a glance: 3 to 8 items.
`{ "type": "cards", "title": "All in one place.", "items": [{ "icon": "sun", "title": "Light check", "text": "See what grows in a corner." }] }`
In tall films with more than five items the texts are left out, so the titles must do alone.

**steps** — the whole way as a line with numbers: 3 to 5 items of one or two words.
`{ "type": "steps", "title": "Three steps, zero guilt.", "items": ["Snap it", "Place it", "Relax"] }`

**end** — one sentence, one button that is pressed, the address. Always last.
`{ "type": "end", "text": "Keep every plant alive.", "button": "Add your first plant", "url": "fernly.app" }`
Use the words of the site's own main button.

**custom** — your own drawing from `src/custom.tsx`: see custom-scenes.md.

Icons are the names from lucide.dev/icons (`briefcase`, `trending-up`, `shield-check`...). An unknown name shows a small star.

## Panels for `feature`

All take `title` and `note` (small, at the right: use `"note": "Example"` for data you made up).

| `kind` | Content |
| --- | --- |
| `form` | `fields: [{ "label", "value" }]` (2 to 4) are typed in, then `button` is pressed and says `done` |
| `list` | `rows: [{ "icon", "title", "sub", "action" or "text", "done" }]` (2 to 4); `press`: the row whose action is clicked, from 0 |
| `bars` | `rows: [{ "label", "value" (0 to 1), "text" }]` (3 to 5) grow |
| `chat` | `messages: [{ "text", "me": true }]` (2 to 4) |
| `checks` | `rows: ["Tests are green", ...]` (3 to 5) are ticked one by one |
| `board` | `lanes: ["To do", "Doing", "Done"]`, `cards: [{ "title", "lane": 0, "to": 2 }]`: a card moves from `lane` to `to` |
| `number` | `value`, `prefix`, `suffix`, `label`: counts up. Only for a real number. |
| `shot` | `image` in `public/`, `focus: [x, y]` and `zoom` (it moves slowly there), `position` (CSS object-position), `click: [x, y]` optional |

Choose the panel by what the product really does at that moment, and copy the words the real screen uses. If you have a clean picture of the real screen, `shot` or `screen` is stronger than a drawn card.
