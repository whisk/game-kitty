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
    
    base_x = 848 if scale == 1 else 1678
    base_y = 2
    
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

    # Clear unused T-Rex slot (+176 * scale, between running_2 and crashed)
    unused_slot = (base_x + 176 * scale, base_y)
    img.paste(Image.new("RGBA", (w, h), (0, 0, 0, 0)), unused_slot)

    # Replace far-left static offline icon slot with standing/jumping frame (plus ground dashes)
    icon_x = 40 if scale == 1 else 76
    icon_y = 2
    img.paste(Image.new("RGBA", (w, h), (0, 0, 0, 0)), (icon_x, icon_y))
    jumping_file = f"kitty/frames/jumping_{scale}x.png"
    if os.path.exists(jumping_file):
        icon_img = Image.open(jumping_file).convert("RGBA")
        if icon_img.size == (w, h):
            ground = Image.new("RGBA", (w, h), (0, 0, 0, 0))
            for gx in range(0, 8 * scale):
                for gy in range(39 * scale, 40 * scale):
                    ground.putpixel((gx, gy), (83, 83, 83, 255))
            for gx in range(28 * scale, 43 * scale):
                for gy in range(39 * scale, 40 * scale):
                    ground.putpixel((gx, gy), (83, 83, 83, 255))
            for gx in range(0, 4 * scale):
                for gy in range(45 * scale, 46 * scale):
                    ground.putpixel((gx, gy), (83, 83, 83, 255))
            img.paste(ground, (icon_x, icon_y), ground)
            img.paste(icon_img, (icon_x, icon_y), icon_img)
    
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
