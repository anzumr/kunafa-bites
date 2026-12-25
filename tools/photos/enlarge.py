"""Makes small photos four times larger. usage: python enlarge.py WORK_FOLDER MODELS_FOLDER name [name ...]"""
import sys
from pathlib import Path
import ncnn
import numpy as np
from PIL import Image

work, models, names = Path(sys.argv[1]), Path(sys.argv[2]), sys.argv[3:]
TILE, PAD = 160, 10
net = ncnn.Net(); net.opt.use_vulkan_compute = False
net.load_param(str(models / 'realesrgan-x4plus.param')); net.load_model(str(models / 'realesrgan-x4plus.bin'))

def run(tile):
    source = np.ascontiguousarray(tile.transpose(2, 0, 1).astype(np.float32) / 255)
    mat = ncnn.Mat(source).clone()  # ncnn only borrows the array, so keep both alive until the result is copied
    ex = net.create_extractor(); ex.input('data', mat); _, out = ex.extract('output'); big = np.array(out).copy().transpose(1, 2, 0)
    assert abs(big.mean() - tile.mean() / 255) < .06, 'the result does not look like the input'
    return big

(work / 'big').mkdir(exist_ok=True)
for name in names:
    im = np.array(Image.open(work / 'crop' / f'{name}.png').convert('RGB')); h, w, _ = im.shape
    out, padded = np.zeros((h * 4, w * 4, 3), np.float32), np.pad(im, ((PAD, PAD), (PAD, PAD), (0, 0)), 'reflect')
    for y in range(0, h, TILE):
        for x in range(0, w, TILE):
            hh, ww = min(TILE, h - y), min(TILE, w - x); big = run(padded[y:y + hh + 2 * PAD, x:x + ww + 2 * PAD])
            out[y * 4:(y + hh) * 4, x * 4:(x + ww) * 4] = big[PAD * 4:(PAD + hh) * 4, PAD * 4:(PAD + ww) * 4]
    Image.fromarray((out.clip(0, 1) * 255 + .5).astype(np.uint8)).save(work / 'big' / f'{name}.png'); print(name)
