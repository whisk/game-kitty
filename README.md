# Kitty Runner

A pixel-perfect clone of the classic Chromium T-Rex offline game ("Dino Runner"), but powered by kittens!

## Project Structure
- `original/`: The classic, unmodified Chromium T-Rex game.
- `kitty/`: **WIP** The Kitty Runner version, set up for custom sprite modification.

## How to Play
To run the game locally, you need a local development server:
```bash
npm install
npx serve -l 3000
```
Then visit `http://localhost:3000` to choose your runner!

## Customizing Sprites
You can easily redraw the cat sprites to make it your own:
1. Run `python3 unpack_sprites.py` to extract the individual animation frames into the `kitty/frames/` directory.
2. Edit the `.png` frames in your favorite image editor (stay within the bounds).
3. Run `python3 pack_sprites.py` to stitch them back into the game!

## License
BSD 3-Clause License (inherited from Chromium). See [LICENSE](LICENSE) for details.
