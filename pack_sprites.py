import os
from PIL import Image

def pack_sprites(scale):
    filename = f"kitty/offline-sprite-{scale}x.png"
    if not os.path.exists(filename):
        print(f"Cannot find {filename}")
        return

    img = Image.open(filename)
    # create a copy to draw on
    img = img.convert("RGBA")
    
    base_x = 848 if scale == 1 else 1696
    base_y = 2 if scale == 1 else 4
    
    w = 44 * scale
    h = 47 * scale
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
        frame_file = f"kitty/frames/{name}_{scale}x.png"
        if os.path.exists(frame_file):
            frame_img = Image.open(frame_file).convert("RGBA")
            
            # verify dimensions
            if frame_img.size != (fw, fh):
                print(f"Warning: {frame_file} has size {frame_img.size}, expected ({fw}, {fh}). Skipping.")
                continue
                
            # Clear the area first
            clear_img = Image.new("RGBA", (fw, fh), (0, 0, 0, 0))
            img.paste(clear_img, (x, y))
            
            # Paste new frame
            # if the frame image has an alpha channel, use it as the mask
            img.paste(frame_img, (x, y), frame_img)
            print(f"Packed {frame_file} into spritesheet.")
        else:
            print(f"Did not find {frame_file}, leaving original sprite.")

    img.save(filename)
    print(f"Updated {filename}")

def main():
    pack_sprites(1)
    pack_sprites(2)

if __name__ == "__main__":
    main()
