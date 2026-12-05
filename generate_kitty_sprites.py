"""Generate all 1x and 2x monochrome pixel-art kitty frames into kitty/frames/.

Usage:
    python3 generate_kitty_sprites.py
    python3 pack_sprites.py
"""

import os
from PIL import Image, ImageDraw

DARK = (83, 83, 83, 255)      # #535353 classic Chromium Dino dark grey
WHITE = (255, 255, 255, 255)  # #ffffff interior details & active-frame halo
TRANSP = (0, 0, 0, 0)

# Legend:
#   '.' = transparent (receives 1-art-px white halo on active frames)
#   '#' = #535353 dark grey silhouette / pupils
#   'W' = #ffffff interior details (inner ears, eyes, collar, bell, 'X' eyes)
#
# Upright grid: 22 cols x 23 rows -> 44x46 px at 1x (y_offset=1 inside 44x47), 88x92 px at 2x (y_offset=2 inside 88x94).
# Ducking grid: 29 cols x 23 rows -> 58x46 px at 1x (y_offset=1 inside 59x47), 116x92 px at 2x (y_offset=2 inside 118x94).

STANDING_OPEN = [
    "......................",  # 00 (top halo)
    "......................",  # 01
    "..........#......#....",  # 02 ear tips
    ".........###....###...",  # 03 upper ears
    ".##.....##W######W##..",  # 04 S-tail tip + inner ears (W)
    "..##....############..",  # 05 tail curve + forehead
    "..##....#############.",  # 06 tail shaft + brow
    "..##....##WWW###WWW##.",  # 07 eyes top
    "...##...##WW#W##WW#W#.",  # 08 eyes mid 1 (vertical slit pupils)
    "...###..##WW#W##WW#W#.",  # 09 eyes mid 2
    "...#######WWW###WWW##.",  # 10 rump joins neck + eyes bottom
    "..#####W#############.",  # 11 horizontal back + collar top + cheeks
    "..######W##########...",  # 12 back + collar mid + chin overhang
    "..#######WWWWW###.....",  # 13 torso + neck collar strap
    "..###############.....",  # 14 horizontal torso
    "..##########WW###.....",  # 15 chest + 2x2 bell top
    "..##########WW###.....",  # 16 chest + 2x2 bell bottom
    "..###############.....",  # 17 lower horizontal belly
    "..##..##...##..##.....",  # 18 4 kitten legs aligned under body
    "..##..##...##..##.....",  # 19 mid legs
    "..##..###..##..###....",  # 20 far pair staggered 1px higher in 3/4 depth
    "..###......###........",  # 21 near pair grounded at y=43..44 (1x)
    "......................",  # 22 (bottom halo)
]

WAITING_BLINKING = [
    "......................",  # 00
    "......................",  # 01
    "..........#......#....",  # 02
    ".........###....###...",  # 03
    ".##.....##W######W##..",  # 04
    "..##....############..",  # 05
    "..##....#############.",  # 06
    "..##....#############.",  # 07 closed upper lid
    "...##...#############.",  # 08 closed mid lid
    "...###..##WWWW##WWWW#.",  # 09 horizontal blink lines
    "...##################.",  # 10
    "..#####W#############.",  # 11
    "..######W##########...",  # 12
    "..#######WWWWW###.....",  # 13
    "..###############.....",  # 14
    "..##########WW###.....",  # 15
    "..##########WW###.....",  # 16
    "..###############.....",  # 17
    "..##..##...##..##.....",  # 18
    "..##..##...##..##.....",  # 19
    "..##..###..##..###....",  # 20
    "..###......###........",  # 21
    "......................",  # 22
]

RUNNING_1 = [
    "......................",  # 00
    "......................",  # 01
    "..........#......#....",  # 02
    ".##......###....###...",  # 03 tail lifted
    "..##....##W######W##..",  # 04
    "...##...############..",  # 05
    "...##...#############.",  # 06
    "...##...##WWW###WWW##.",  # 07
    "....##..##WW#W##WW#W#.",  # 08
    "...#######WW#W##WW#W#.",  # 09
    "...#######WWW###WWW##.",  # 10
    "..#####W#############.",  # 11
    "..######W##########...",  # 12
    "..#######WWWWW###.....",  # 13
    "..###############.....",  # 14
    "..###########WW##.....",  # 15 bell swings 1px forward
    "..###########WW##.....",  # 16
    "..###############.....",  # 17
    "..##..##...##..##.....",  # 18 shoulders/hips anchored under body
    "..##...##..##...##....",  # 19 diagonal trot phase 1
    "..##...###.##...###...",  # 20 pair B lifted 1px forward
    "..###......###........",  # 21 pair A planted
    "......................",  # 22
]

RUNNING_2 = [
    "......................",  # 00
    "......................",  # 01
    "..........#......#....",  # 02
    ".........###....###...",  # 03
    "........##W######W##..",  # 04
    ".###....############..",  # 05 tail dips gently
    "..###...#############.",  # 06
    "...##...##WWW###WWW##.",  # 07
    "...###..##WW#W##WW#W#.",  # 08
    "...#######WW#W##WW#W#.",  # 09
    "...#######WWW###WWW##.",  # 10
    "..#####W#############.",  # 11
    "..######W##########...",  # 12
    "..#######WWWWW###.....",  # 13
    "..###############.....",  # 14
    "..#########WW####.....",  # 15 bell swings 1px back
    "..#########WW####.....",  # 16
    "..###############.....",  # 17
    "..##..##...##..##.....",  # 18 shoulders/hips anchored under body
    "...##.##....##.##.....",  # 19 diagonal trot phase 2
    "...##.##....##.##.....",  # 20 pair A lifted 1px forward
    "......###......###....",  # 21 pair B planted
    "......................",  # 22
]

CRASHED = [
    "......................",  # 00
    "......................",  # 01
    "......................",  # 02 ears flattened
    "..##....###......###..",  # 03 bristled tail tip + flattened sideways ears
    ".####..####W####W####.",  # 04 flattened inner ears
    "..###...############..",  # 05
    ".####...#############.",  # 06 zigzag puffed tail + brow
    "...##...##W##W##W##W#.",  # 07 dizzy 'X' eyes row 1
    "...###..###WW####WW##.",  # 08 dizzy 'X' eyes row 2
    "...########WW####WW##.",  # 09 dizzy 'X' eyes row 3
    "...#######W##W##W##W#.",  # 10 dizzy 'X' eyes row 4
    "..#####W#############.",  # 11
    "..######W##########...",  # 12
    "..#######WWWWW###.....",  # 13
    "..###############.....",  # 14
    "..##########WW###.....",  # 15
    "..##########WW###.....",  # 16
    "..###############.....",  # 17
    "..##..##...##..##.....",  # 18 all 4 legs splayed in recoil
    ".###..##...##..###....",  # 19
    ".##...###..###..##....",  # 20
    ".###............###...",  # 21
    "......................",  # 22
]

DUCKING_1 = [
    ".............................",  # 00
    ".............................",  # 01
    ".............................",  # 02
    ".............................",  # 03
    ".............................",  # 04
    ".............................",  # 05
    ".............................",  # 06
    ".............................",  # 07
    ".............................",  # 08 (top halo -> y=17..18)
    "................###....###...",  # 09 low stealth ears
    ".#####.........##W######W##..",  # 10 outstretched tail + inner ears
    "..#######.....#############..",  # 11 tail + low forehead
    "....######...####WWW###WWW##.",  # 12 tail joins low back + eyes top
    "......######W####WW#W##WW#W#.",  # 13 neck collar + eyes mid 1
    ".......#####W####WW#W##WW#W#.",  # 14 neck collar + eyes mid 2
    ".......#####W####WWW###WWW##.",  # 15 neck collar + eyes bottom
    ".......######WW############..",  # 16 collar curve + cheeks
    ".......#########WW########...",  # 17 chest + 2x2 bell top + chin
    ".......#########WW#####......",  # 18 chest + 2x2 bell bottom
    ".......###############.......",  # 19 horizontal low belly
    ".......##..###.##..###.......",  # 20 4-leg scurry phase 1
    ".......###.....###...........",  # 21 planted paws at ground
    ".............................",  # 22 (bottom halo -> y=45..46)
]

DUCKING_2 = [
    ".............................",  # 00
    ".............................",  # 01
    ".............................",  # 02
    ".............................",  # 03
    ".............................",  # 04
    ".............................",  # 05
    ".............................",  # 06
    ".............................",  # 07
    ".............................",  # 08 (top halo -> y=17..18)
    "................###....###...",  # 09
    "...............##W######W##..",  # 10
    ".#####........#############..",  # 11 tail wave
    "..########...####WWW###WWW##.",  # 12
    ".....#######W####WW#W##WW#W#.",  # 13
    ".......#####W####WW#W##WW#W#.",  # 14
    ".......#####W####WWW###WWW##.",  # 15
    ".......######WW############..",  # 16
    ".......########WW#########...",  # 17 bell shifts 1px back
    ".......########WW######......",  # 18
    ".......###############.......",  # 19 low belly
    "........##.##...##.##........",  # 20 4-leg scurry phase 2
    "...........###.....###.......",  # 21 planted paws at ground
    ".............................",  # 22 (bottom halo -> y=45..46)
]


def add_halo(grid):
    rows, cols = len(grid), len(grid[0])
    out = [list(r) for r in grid]
    dirs = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == ".":
                for dr, dc in dirs:
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] in ("#", "W"):
                        out[r][c] = "H"
                        break
    return ["".join(r) for r in out]


def render_frame(grid, target_w, target_h, scale, use_halo=True):
    processed = add_halo(grid) if use_halo else grid
    cell = 2 * scale
    y_off = 1 * scale
    img = Image.new("RGBA", (target_w * scale, target_h * scale), TRANSP)
    draw = ImageDraw.Draw(img)
    for r, row in enumerate(processed):
        for c, ch in enumerate(row):
            if ch == ".":
                continue
            color = DARK if ch == "#" else WHITE
            x0 = c * cell
            y0 = y_off + r * cell
            draw.rectangle([x0, y0, x0 + cell - 1, y0 + cell - 1], fill=color)
    return img


def main():
    specs = [
        ("jumping", STANDING_OPEN, 44, 47, True),
        ("waiting_blinking", WAITING_BLINKING, 44, 47, True),
        ("running_1", RUNNING_1, 44, 47, True),
        ("running_2", RUNNING_2, 44, 47, True),
        ("crashed", CRASHED, 44, 47, False),
        ("ducking_1", DUCKING_1, 59, 47, True),
        ("ducking_2", DUCKING_2, 59, 47, True),
    ]
    os.makedirs("kitty/frames", exist_ok=True)
    for name, grid, tw, th, halo in specs:
        assert len(grid) == 23, f"{name} must have 23 rows"
        expected_cols = 22 if tw == 44 else 29
        for i, row in enumerate(grid):
            assert len(row) == expected_cols, f"{name} row {i} length {len(row)} != {expected_cols}"
            if halo:
                assert row[0] == "." and row[-1] == ".", f"{name} row {i} touches outer halo column"
        for scale in (1, 2):
            im = render_frame(grid, tw, th, scale=scale, use_halo=halo)
            out_file = f"kitty/frames/{name}_{scale}x.png"
            im.save(out_file)
            print(f"Generated {out_file} ({im.size[0]}x{im.size[1]})")


if __name__ == "__main__":
    main()
