# AGENTS.md

Technical reference and invariants for AI coding agents and contributors working on **Kitty Runner** (`game-kitty`).

## Architecture Overview

This repository ports Chromium's offline `chrome://dino/` TypeScript game (`dino_game/*.ts`) to run standalone in any browser, serving two runners side-by-side from a shared engine bundle:

- `index.html` — Root chooser page linking to `original/` and `kitty/`.
- `dino_game/` — Unmodified Chromium Dino Runner TypeScript engine (`offline.ts` entry point, `trex.ts` player character, `offline_sprite_definitions.ts` coordinates & hitboxes, `horizon.ts`, `obstacle.ts`, `distance_meter.ts`, `night_mode.ts`, `game_over_panel.ts`, `generated_sound_fx.ts`).
- `build.js`, `mock_chrome.ts`, `mock_constants.ts` — `esbuild` bundler config that aliases `chrome://resources/js/*` and `../constants.js` to lightweight browser mocks, outputting `dist/bundle.js` (IIFE global `window.DinoGame.Runner`).
- `dist/bundle.js` — Tracked in git so the game runs out of the box via `python3 -m http.server` without requiring Node.js locally; also rebuilt in CI by `.github/workflows/pages.yml`.
- `original/` — Uses root `offline-sprite-{1x,2x}.png` (classic T-Rex).
- `kitty/` — Uses `kitty/offline-sprite-{1x,2x}.png` (pixel-art kitten) while loading the **exact same** `../dist/bundle.js` and `../style.css`.

---

## Sprite System & Critical Invariants

### 1. `1x` vs `2x` Base Coordinates (Do Not Multiply `1x` by `2`!)
In `dino_game/offline_sprite_definitions.ts`:
- `1x` (`ldpi`, `1233×100` sheet): `tRex = { x: 848, y: 2 }`
- `2x` (`hdpi`, `2446×194` sheet): `tRex = { x: 1678, y: 2 }` *(NOT `(1696, 4)` — Chromium's `2x` sheet is packed tighter horizontally and uses `y = 2`!)*

### 2. Player Frame Offsets & Dimensions (`scale` = `1` or `2`)
Relative to `(base_x, base_y)`:

| Frame Name | `x` Offset | Dimensions (`1x` / `2x`) | Engine Usage (`dino_game/trex.ts`) |
| :--- | :--- | :--- | :--- |
| `jumping` | `+0 * scale` | `44×47` / `88×94` | Shared by `Status.JUMPING` (`[0]`) **and** `Status.WAITING` eyes-open (`[44, 0]`) |
| `waiting_blinking` | `+44 * scale` | `44×47` / `88×94` | `Status.WAITING` eyes-closed blink frame |
| `running_1` | `+88 * scale` | `44×47` / `88×94` | `Status.RUNNING` frame 1 (`12 FPS`) |
| `running_2` | `+132 * scale` | `44×47` / `88×94` | `Status.RUNNING` frame 2 (`12 FPS`) |
| *(unused)* | `+176 * scale` | `44×47` / `88×94` | Unused outlined-crash slot in Chromium; cleared by `pack_sprites.py` |
| `crashed` | `+220 * scale` | `44×47` / `88×94` | `Status.CRASHED` (`[220]`) — **no outer white halo** so obstacles overlap cleanly |
| `ducking_1` | `+264 * scale` | `59×47` / `118×94` | `Status.DUCKING` frame 1 (`8 FPS`); art occupies lower rows (`y ≥ 17` at `1x`) |
| `ducking_2` | `+323 * scale` | `59×47` / `118×94` | `Status.DUCKING` frame 2 (`8 FPS`); art occupies lower rows (`y ≥ 17` at `1x`) |

Additionally, the sprite sheets contain a static offline icon on the far left (`(40, 2, 44, 47)` at `1x`; `(76, 2, 88, 94)` at `2x`), which `pack_sprites.py` populates with `jumping` over ground dashes so no T-Rex graphics remain on `kitty/offline-sprite-{1x,2x}.png`.

### 3. Art & Animation Constraints
- **Shared Frame `0`**: Because `jumping` (`+0`) is also drawn when eyes are open during `Status.WAITING`, `jumping` and `waiting_blinking` **must** keep identical body/leg/tail pixels (differing only in the eyes) to avoid leg jitter during idle blinks.
- **Texel Scale & Palette**: Classic Dino style uses `2×2` px per logical art pixel at `1x` (`4×4` px at `2x`), `#535353` (`rgb(83, 83, 83)`) silhouette, `#ffffff` interior cutouts/details, and a `1`-art-px (`2px` at `1x`, `4px` at `2x`) `#ffffff` 8-neighbor outer halo on all active frames (`halo=False` on `crashed`). Keep at least `1` art pixel of `#535353` between interior `#ffffff` details (eyes, inner ears, collar, bell) and the outer halo so white details never bleed into the background.
- **Sprite Editing Workflows**:
  1. **Code/Grid workflow (preferred for agents)**: Edit the `22×23` (upright) and `29×23` (ducking) ASCII grids in `generate_kitty_sprites.py`, then run:
     ```bash
     python3 generate_kitty_sprites.py && python3 pack_sprites.py
     ```
  2. **Image-editor workflow**: Run `python3 unpack_sprites.py`, edit `kitty/frames/*.png` (preserving exact dimensions), and run `python3 pack_sprites.py`.

---

## Engine & DOM Gotchas

1. **Preserve `<title>chrome://dino/...</title>`**:
   - `Runner.isArcadeMode()` (`dino_game/offline.ts`) checks `document.title.startsWith('chrome://dino/')`. Changing `<title>` in `kitty/index.html` or `original/index.html` to a string that does not start with `chrome://dino/` disables fullscreen arcade scaling and gamepad polling.
2. **Hardcoded Hitboxes (When Engine Is Unmodified)**:
   - `dino_game/trex.ts` defines AABB collision boxes (inset by `+1px` in `offline.ts` `checkForCollision`):
     - `running`: head `(23..39, 1..16)` (used for mid-height `yPos=75` pterodactyl hits when not ducking), torso `(2..31, 19..34)`, legs `(10..24, 35..43)`, ground baseline `y = 44`.
     - `ducking`: `(2..56, 19..43)` — keep all crouching pixels at `y ≥ 17` (`1x`) so ducking clears mid-height pterodactyls both visually and in collision bounds.
   - If custom obstacle types (e.g., yarn balls, birds, fish collectables) or custom hitboxes are ever desired for `kitty/` without affecting `original/`, Chromium's built-in `altGameMode` (`GAME_TYPE` and `SpriteDefinitionByType` in `offline_sprite_definitions.ts`) already supports per-mode sprite definitions and hitboxes.
3. **Dark Mode & Night-Mode Inversion (`.offline` Class)**:
   - `style.css` scopes OS dark-mode canvas inversion (`.offline .runner-canvas`) and 700-point night-mode inversion (`.offline.inverted`) under `.offline`, while `Runner.invert()` toggles `.inverted` on `<html>`. Adding `class="offline"` to `<html>` in `kitty/index.html` and `original/index.html` enables dark-mode and night-mode CSS color inversion.
4. **Sound Effects**:
   - `<template id="audio-resources">` in both HTML files currently contains empty `data:audio/mpeg;base64,` placeholders (silent standard SFX). Embed Chromium's base64 MP3/WAV clips there if classic jump/hit/score sounds are desired. Procedural Web Audio accessibility cues (`generated_sound_fx.ts`) work when focusing `.runner-container` before starting.
5. **High-Score Persistence (`localStorage`)**:
   - `Runner` natively syncs high scores via `window.initializeEasterEggHighScore(score)` and `window.errorPageController` (`trackEasterEgg`, `updateEasterEggHighScore`, `resetEasterEggHighScore`). Both `kitty/index.html` (`kitty-runner-high-score`) and `original/index.html` (`dino-runner-high-score`) wire this hook to `localStorage` with zero engine modifications. Clicking the `HI` score twice on Game Over resets it in `localStorage`.

---

## Common Commands

- **Serve locally (no Node required)**:
  ```bash
  python3 -m http.server 3000
  ```
- **Regenerate & pack kitty sprites** (requires Python `Pillow`):
  ```bash
  python3 generate_kitty_sprites.py && python3 pack_sprites.py
  ```
- **Rebuild `dist/bundle.js`** (only required after editing `dino_game/*.ts`, `mock_*.ts`, or `build.js`):
  ```bash
  npm install && npm run build
  ```
- **Deployment**: Pushing to `main` triggers `.github/workflows/pages.yml`, building `dist/bundle.js` and deploying the static site to GitHub Pages (`https://whisk.github.io/game-kitty/`).
