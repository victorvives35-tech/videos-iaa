import glob, sys
from PIL import Image
fs = sorted(glob.glob(sys.argv[1] + "/still_*.png"))
w, h = 360, 640
cols = 6
rows = (len(fs) + cols - 1) // cols
c = Image.new("RGB", (w * cols, h * rows), "white")
for k, f in enumerate(fs):
    c.paste(Image.open(f).convert("RGB").resize((w, h)), ((k % cols) * w, (k // cols) * h))
c.save(sys.argv[2])
