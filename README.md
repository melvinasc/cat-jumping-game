# 🐱 Orange Cat Runner

A Christmas-themed endless runner game — like Chrome's offline dinosaur, but with an **orange tabby cat**, **Christmas tree obstacles**, **dog enemies**, and **double jump**!

## Play it

Open `index.html` in any modern browser. No build tools, no dependencies — pure HTML, CSS, and Canvas.

## Features

- 🐈 **Orange tabby cat** with stripes, whiskers, and animated running legs
- 🎄 **Christmas trees** as ground obstacles (with star & ornaments)
- 🐕 **Dogs** as alternate obstacles (wagging tail, panting tongue)
- 🦘 **Double jump** — press Space or tap twice mid-air
- 🔊 **8-bit sound effects** (jump, double-jump, and death)
- ❄️ Falling snowflakes and cloud background
- 🐢 **Gentle start** — speed stays low until score 100, then ramps up
- 📱 **Mobile friendly** — tap to jump, responsive canvas

## Controls

| Action | Input |
|---|---|
| Jump | `Space` or tap/click |
| Double jump | Press `Space` / tap again while airborne |
| Restart | `Space` / tap after dying |

## File structure

```
cat-runner/
├── index.html       # Entry point
├── css/
│   └── style.css    # Layout & theming (dark mode supported)
└── js/
    ├── audio.js     # Web Audio API sound effects
    ├── draw.js      # All canvas drawing (cat, tree, dog, sky)
    └── game.js      # Game loop, physics, collision, scoring
```

## Speed curve

| Score | Speed |
|---|---|
| 0 – 99 | Fixed slow (3.2) — learn the game comfortably |
| 100 | Short fanfare 🎉 speed begins to ramp up |
| 200 | Medium |
| 500+ | Fast (capped at 9.5) |

## Hosting on GitHub Pages

1. Push this repo to GitHub
2. Go to **Settings → Pages**
3. Set source to `main` branch, `/ (root)` folder
4. Your game is live at `https://<you>.github.io/<repo>/`

## License

MIT — do whatever you want with it.
