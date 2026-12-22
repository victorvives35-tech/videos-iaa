# Denoise a Cycles frame (color/albedo/normal .npy from cycles_frame.py) with Intel OIDN, tone-map exactly like three.js
# (ACESFilmicToneMapping, exposure 0.95, sRGB) and composite over the three.js frame (sky + captions overlay).
#   <venv-with-oidn>/bin/python -I blender/post_frame.py <dir>   -> <dir>/cycles.png
import sys, os, numpy as np, oidn
from PIL import Image
D = sys.argv[1]; EXPO = float(sys.argv[2]) if len(sys.argv) > 2 else 0.95
col, alb, nor = (np.load(os.path.join(D, n + '.npy')) for n in ('color', 'albedo', 'normal'))
h, w = col.shape[:2]
dev = oidn.NewDevice(); oidn.CommitDevice(dev)
flt = oidn.NewFilter(dev, 'RT'); out = np.zeros((h, w, 3), np.float32)
c3, a3, n3 = (np.ascontiguousarray(x[..., :3]) for x in (col, alb, nor))
oidn.SetSharedFilterImage(flt, 'color', c3, oidn.FORMAT_FLOAT3, w, h)
oidn.SetSharedFilterImage(flt, 'albedo', a3, oidn.FORMAT_FLOAT3, w, h)
oidn.SetSharedFilterImage(flt, 'normal', n3, oidn.FORMAT_FLOAT3, w, h)
oidn.SetSharedFilterImage(flt, 'output', out, oidn.FORMAT_FLOAT3, w, h)
import ctypes, glob  # the binding lacks oidnSetFilter1b: call the bundled OIDN 1.4 C API directly for HDR mode
lib = ctypes.CDLL(glob.glob(os.path.join(os.path.dirname(oidn.__file__), 'lib.linux.x64', 'libOpenImageDenoise.so*'))[0])
lib.oidnSetFilter1b.argtypes = [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_bool]; lib.oidnSetFilter1b(flt, b'hdr', True)
oidn.CommitFilter(flt); oidn.ExecuteFilter(flt); print('oidn', oidn.GetDeviceError(dev))
# three.js ACESFilmicToneMapping (r170)
Mi = np.array([[0.59719, 0.35458, 0.04823], [0.07600, 0.90834, 0.01566], [0.02840, 0.13383, 0.83777]])
Mo = np.array([[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]])
v = out.reshape(-1, 3) * (EXPO / 0.6) @ Mi.T
v = (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081)
v = np.clip(v @ Mo.T, 0, 1).reshape(h, w, 3)
srgb = np.where(v <= 0.0031308, v * 12.92, 1.055 * np.power(v, 1 / 2.4) - 0.055)
alpha = np.clip(col[..., 3:4], 0, 1)
bg = np.asarray(Image.open(os.path.join(D, 'three_clean.png')).convert('RGB').resize((w, h)), np.float32) / 255
img = srgb * alpha + bg * (1 - alpha)
res = Image.fromarray((np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)).resize((1080, 1920), Image.LANCZOS)
ov = Image.open(os.path.join(D, 'overlay.png')).convert('RGBA').resize((1080, 1920))
res = Image.alpha_composite(res.convert('RGBA'), ov).convert('RGB'); res.save(os.path.join(D, 'cycles.png')); print('saved', D + '/cycles.png')
