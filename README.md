# Kitty Runner 🐱🦖

A pixel-perfect standalone port of the classic Chromium offline game (`chrome://dino/`), featuring both the unmodified **Original Dino** and **Kitty Runner**—the exact same engine powered by a four-legged pixel-art kitten!

**Play online:** https://whisk.github.io/game-kitty/

## Project Structure
- `index.html` — Landing page to choose between **Original Dino** and **Kitty Runner**.
- `kitty/` — **Kitty Runner**, using custom `1x` and `2x` HiDPI pixel-art kitten sprite sheets.
- `original/` — **Original Dino**, using the classic unmodified Chromium T-Rex sprite sheets.
- `dino_game/` — Chromium's TypeScript Dino Runner engine, bundled into `dist/bundle.js`.

## Play Locally
No Node.js installation is needed to run the game locally—`dist/bundle.js` is pre-built:

```bash
python3 -m http.server 3000
```

Then open http://localhost:3000/ (or http://localhost:3000/kitty/ directly) in your browser. Press **Space** or **Up Arrow** to jump, and **Down Arrow** to crouch!

## Customizing Kitty Sprites
Requires Python 3 with Pillow (`pip install Pillow`). You can edit the kitten sprites in two ways:

### Option A: Edit ASCII Pixel Grids
Edit the `22×23` (upright) and `29×23` (crouching) ASCII grids in `generate_kitty_sprites.py`, then regenerate and stitch both `1x` and `2x` sheets:
```bash
python3 generate_kitty_sprites.py
python3 pack_sprites.py
```

### Option B: Edit PNG Frames in an Image Editor
1. Run `python3 unpack_sprites.py` to extract individual `1x` and `2x` animation frames into `kitty/frames/`.
2. Edit the `.png` frames in your favorite pixel-art editor (keeping the exact pixel dimensions).
3. Run `python3 pack_sprites.py` to pack them back into `kitty/offline-sprite-1x.png` and `kitty/offline-sprite-2x.png`.

## Modifying the Game Engine
If you change any TypeScript files in `dino_game/`, `mock_chrome.ts`, or `mock_constants.ts`, rebuild `dist/bundle.js` with Node.js:

```bash
npm install
npm run build
```

See [AGENTS.md](AGENTS.md) for detailed sprite sheet coordinates, hitbox maps, and engine notes.

## Publishing on GitHub Pages
This repository includes a GitHub Actions workflow (`.github/workflows/pages.yml`). To publish:
1. Push your commits to `main`.
2. In your GitHub repository, go to **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions** (or **Deploy from a branch → `main` / `/ (root)`**).
3. Your site will be live at `https://<your-username>.github.io/game-kitty/`.

## License
BSD 3-Clause License (inherited from Chromium). See [LICENSE](LICENSE) for details.
