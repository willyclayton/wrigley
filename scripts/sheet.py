# Contact sheet of renders, two across. Usage: python3 -I scripts/sheet.py out.jpg a.png b.png ...
import sys
from PIL import Image
out, *fs = sys.argv[1:]
ims = [Image.open(f).convert('RGB').resize((800, 500)) for f in fs]
cols = 2; rows = (len(ims) + 1) // 2
o = Image.new('RGB', (800 * cols, 500 * rows))
for i, im in enumerate(ims): o.paste(im, ((i % cols) * 800, (i // cols) * 500))
o.save(out, quality=85)
