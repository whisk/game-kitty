import os
from PIL import Image

def unpack_sprites(scale):
    filename = f"kitty/offline-sprite-{scale}x.png"
    if not os.path.exists(filename):
        print(f"Cannot find {filename}")
        return

    img = Image.open(filename)
    os.makedirs("kitty/frames", exist_ok=True)
    
    base_x = 848 if scale == 1 else 1678
    base_y = 2
    
    # width and height of standing frames
    w = 44 * scale
    h = 47 * scale
    
    # ducking is wider
    duck_w = 59 * scale
    
    frames = {
        'jumping': (base_x + 0 * scale, base_y, w, h),
        'waiting_blinking': (base_x + 44 * scale, base_y, w, h),
        'running_1': (base_x + 88 * scale, base_y, w, h),
        'running_2': (base_x + 132 * scale, base_y, w, h),
        'crashed': (base_x + 220 * scale, base_y, w, h),
        'ducking_1': (base_x + 264 * scale, base_y, duck_w, h),
        'ducking_2': (base_x + 323 * scale, base_y, duck_w, h)
    }
    
    for name, (x, y, fw, fh) in frames.items():
        frame_img = img.crop((x, y, x + fw, y + fh))
        out_name = f"kitty/frames/{name}_{scale}x.png"
        frame_img.save(out_name)
        print(f"Extracted {out_name}")

def main():
    unpack_sprites(1)
    unpack_sprites(2)

if __name__ == "__main__":
    main()
