#!/usr/bin/env python3
"""Make real transparent cut-outs of the CUE drink cups.

Reads  assets/img/cutouts/<name>.png          (RGBA with a baked-in cream backdrop)
       assets/img/drinks/mango.png            (source for banana-boost)
       assets/img/drinks/matcha.png           (source for matcha-banana)
Writes assets/img/cutouts/<name>.png          (real RGBA cut-outs, tight crop, ~4% pad)
       assets/img/cutouts/banana-boost.png
       assets/img/cutouts/matcha-banana.png
Backs up originals into assets/img/cutouts/_orig/ once (never overwrites existing backups).
Check composites (cut-out over coral) go to .tmp_cutout_scratch/check/ — scratch, not shipped.

No PIL, no scipy dependency: own PNG codec (8-bit RGB/RGBA) + numpy flood fill.
Usage: python3 -I make_cutouts.py <project_root>
"""
import os
import struct
import sys
import zlib

import numpy as np

try:  # optional fast path for the floods
    from scipy import ndimage as _ndi
except Exception:
    _ndi = None

ROOT = sys.argv[1] if len(sys.argv) > 1 else os.getcwd()
CUT = os.path.join(ROOT, "assets", "img", "cutouts")
CHK = os.path.join(ROOT, ".tmp_cutout_scratch", "check")

CORAL = np.array([232, 137, 122], dtype=np.float64)  # #E8897A verification backdrop

# name -> (source file, edge/backdrop tolerance, remove contact shadow)
# Backdrops come in two families: cream studio beige (mango-sunrise, berry-layers,
# blue-moon, berry-oat, peach-breeze, mango, matcha) and near-white
# (berry-blush, coffee-oat, peach-cloud). The bg colour is sampled per image from
# the border; the tolerance differs. Coffee-oat's pale body sits close to its white
# backdrop, so it needs the tightest tolerance to keep the cup wall intact.
JOBS = {
    "mango-sunrise": ("mango-sunrise.png", 24, True),
    "berry-dusk":    ("berry-layers.png",  24, True),
    "peach-cloud":   ("peach-cloud.png",   16, True),
    "berry-blush":   ("berry-blush.png",   18, True),
    "banana-boost":  ("mango.png",         24, True),
    "peach-breeze":  ("peach-breeze.png",  24, True),
    "blue-moon":     ("blue-moon.png",     24, True),
    "matcha-banana": ("matcha.png",        24, True),
    "coffee-oat":    ("coffee-oat.png",    14, True),
    "berry-oat":     ("berry-oat.png",     24, True),
}

# ---------------------------------------------------------------- PNG codec
def _paeth(a, b, c):
    p = a + b - c
    pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
    if pa <= pb and pa <= pc:
        return a
    return b if pb <= pc else c


def png_decode(path):
    with open(path, "rb") as f:
        data = f.read()
    if data[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError(path + ": not a PNG")
    pos, idat, w = 8, bytearray(), None
    pal, trns = None, None
    channels, bitdepth = None, None
    while pos < len(data):
        ln, typ = struct.unpack(">I4s", data[pos:pos + 8])
        chunk = data[pos + 8:pos + 8 + ln]
        crc = struct.unpack(">I", data[pos + 8 + ln:pos + 12 + ln])[0]
        if zlib.crc32(typ + chunk) & 0xFFFFFFFF != crc:
            raise ValueError(path + ": bad CRC in " + repr(typ))
        pos += 12 + ln
        if typ == b"IHDR":
            w, h, bitdepth, color, comp, filt, inter = struct.unpack(">IIBBBBB", chunk)
            if inter != 0:
                raise ValueError(path + ": interlaced PNG unsupported")
            if bitdepth != 8:
                raise ValueError(path + ": bit depth %d unsupported" % bitdepth)
            channels = {0: 1, 2: 3, 3: 1, 4: 2, 6: 4}[color]
        elif typ == b"PLTE":
            pal = np.frombuffer(chunk, np.uint8).reshape(-1, 3)
        elif typ == b"tRNS":
            trns = np.frombuffer(chunk, np.uint8)
        elif typ == b"IDAT":
            idat += chunk
        elif typ == b"IEND":
            break
    raw = zlib.decompress(bytes(idat))
    bpp = channels
    stride = w * channels
    out = np.zeros((h, stride), np.uint8)
    prev = np.zeros(stride, np.uint8)
    p = 0
    ftypes = []
    for y in range(h):
        ft = raw[p]
        p += 1
        row = np.frombuffer(raw[p:p + stride], np.uint8).copy()
        p += stride
        ftypes.append(ft)
        if ft == 0:
            pass
        elif ft == 1:
            for i in range(bpp, stride):
                row[i] = (int(row[i]) + int(row[i - bpp])) & 0xFF
        elif ft == 2:
            row = (row + prev) & 0xFF
        elif ft == 3:
            for i in range(stride):
                left = int(row[i - bpp]) if i >= bpp else 0
                row[i] = (int(row[i]) + ((left + int(prev[i])) >> 1)) & 0xFF
        elif ft == 4:
            for i in range(stride):
                left = int(row[i - bpp]) if i >= bpp else 0
                upleft = int(prev[i - bpp]) if i >= bpp else 0
                row[i] = (int(row[i]) + _paeth(left, int(prev[i]), upleft)) & 0xFF
        else:
            raise ValueError(path + ": filter %d" % ft)
        out[y] = row
        prev = row
    img = out.reshape(h, w, channels)
    if color == 0:  # gray -> rgb
        img = np.repeat(img, 3, axis=2)
        channels = 3
    elif color == 3:  # palette
        rgb = pal[img[:, :, 0]]
        img = rgb
        if trns is not None:
            a = np.full((h, w), 255, np.uint8)
            for i in range(len(trns)):
                a[img[:, :, 0] == i] = trns[i]
            img = np.dstack([rgb, a])
            channels = 4
        else:
            img = np.dstack([rgb, np.full((h, w), 255, np.uint8)])
            channels = 4
    elif color == 4:  # gray+alpha
        g = np.repeat(img[:, :, 0:1], 3, axis=2)
        img = np.dstack([g, img[:, :, 1]])
        channels = 4
    elif color == 2:  # rgb -> rgba
        img = np.dstack([img, np.full((h, w), 255, np.uint8)])
        channels = 4
    return img  # h,w,4 uint8


def png_encode(path, arr):
    """arr: h,w,4 uint8 RGBA."""
    h, w, _ = arr.shape
    raw = bytearray()
    for y in range(h):
        raw.append(0)  # filter 0
        raw += arr[y].tobytes()
    comp = zlib.compress(bytes(raw), 6)

    def chunk(typ, payload):
        c = struct.pack(">I", len(payload)) + typ + payload
        return c + struct.pack(">I", zlib.crc32(typ + payload) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0)
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n")
        f.write(chunk(b"IHDR", ihdr))
        f.write(chunk(b"IDAT", comp))
        f.write(chunk(b"IEND", b""))


# ---------------------------------------------------------------- masks
def flood4(seed, allow):
    """4-connected flood from boolean seed inside boolean allow. Returns reached mask."""
    seed = seed & allow
    if _ndi is not None:
        lab, n = _ndi.label(allow, structure=_ndi.generate_binary_structure(2, 1))
        hits = np.unique(lab[seed])
        hits = hits[hits != 0]
        return np.isin(lab, hits)
    mask = seed
    while True:
        g = mask.copy()
        g[1:, :] |= mask[:-1, :]
        g[:-1, :] |= mask[1:, :]
        g[:, 1:] |= mask[:, :-1]
        g[:, :-1] |= mask[:, 1:]
        g &= allow
        if np.array_equal(g, mask):
            return mask
        mask = g


def blur(a, r):
    """Small separable box blur (2 passes ~= gaussian, sigma ~1.2 at r=2), reflect padding."""
    k = 2 * r + 1
    for _ in range(2):
        pad = np.pad(a, ((r, r), (0, 0)), mode="edge")
        c = np.cumsum(pad, axis=0)
        a = (c[k - 1:, :] - np.concatenate([np.zeros((1,) + c.shape[1:]), c[:-k, :]], axis=0)) / k
        pad = np.pad(a, ((0, 0), (r, r)), mode="edge")
        c = np.cumsum(pad, axis=1)
        a = (c[:, k - 1:] - np.concatenate([np.zeros((a.shape[0], 1)), c[:, :-k]], axis=1)) / k
    return a


def dilate(m, it):
    out = m.copy()
    for _ in range(it):
        g = out.copy()
        g[1:, :] |= out[:-1, :]
        g[:-1, :] |= out[1:, :]
        g[:, 1:] |= out[:, :-1]
        g[:, :-1] |= out[:, 1:]
        out = g
    return out


# ---------------------------------------------------------------- pipeline
def process(src_path, tol, drop_shadow):
    img = png_decode(src_path).astype(np.float64)
    h, w, _ = img.shape
    rgb, alpha_in = img[:, :, :3], img[:, :, 3]

    # -- background colour: median of a 6 px border ring
    ring = np.zeros((h, w), bool)
    ring[:6, :] = ring[-6:, :] = ring[:, :6] = ring[:, -6:] = True
    bg = np.median(rgb[ring], axis=0)

    dist = np.sqrt(((rgb - bg) ** 2).sum(axis=2))
    near = dist < tol
    edge = np.ones((h, w), bool)
    edge[:2, :] = edge[-2:, :] = edge[:, :2] = edge[:, -2:] = True
    bgmask = flood4(edge, near)

    # -- contact shadow: darker, low-saturation (beige-grey) pixels connected to the
    #    background. Bright cream yogurt (lighter than the backdrop) never qualifies.
    if drop_shadow:
        s = rgb.max(axis=2) - rgb.min(axis=2)
        lum = rgb.mean(axis=2)
        shadowish = (dist < 80) & (s < 42) & (lum < bg.mean() - 5) & (rgb[:, :, 0] >= rgb[:, :, 1] - 2)
        cand = shadowish & dilate(bgmask, 3)
        smask = flood4(cand, shadowish)
        bgmask |= smask

    obj = ~bgmask
    # -- silhouette clean-up: cups are convex-ish, so (a) clip rows below the lid to the cup body
    #    width (kills the beige contact-shadow smear), (b) fill every row between its outermost
    #    object pixels (the translucent lid and cream label pixels that matched the backdrop colour
    #    become solid), (c) trim shadow-coloured rows under the base.
    rows = np.where(obj.any(axis=1))[0]
    y0_, y1_ = rows.min(), rows.max()
    Hh = y1_ - y0_ + 1
    minx = np.array([np.where(obj[y])[0].min() if obj[y].any() else -1 for y in range(h)])
    maxx = np.array([np.where(obj[y])[0].max() if obj[y].any() else -1 for y in range(h)])
    def robust_line(ys, xs):
        ys = np.asarray(ys, float); xs = np.asarray(xs, float)
        keep = np.ones(len(ys), bool)
        for _ in range(5):
            c = np.polyfit(ys[keep], xs[keep], 1)
            res = np.abs(np.polyval(c, ys) - xs)
            nk = res < max(4.0, np.percentile(res[keep], 80) * 1.5)
            if nk.sum() < 10:
                break
            keep = nk
        return c
    body = [y for y in range(int(y0_ + 0.5 * Hh), int(y1_ - 0.06 * Hh)) if minx[y] >= 0]
    # Fit the body sides on the flood silhouette edge itself, not on high-contrast
    # pixels: on a pale cup (coffee-oat's beige wall against a near-white backdrop)
    # the wall has no contrast, so a contrast-based fit rides the smoothie/label
    # boundary ~50 px inside the true wall and the row clip then bites a strip out
    # of the cup. Contact-shadow smear rows sit far outside the wall and the
    # robust loop rejects them as outliers.
    cl = robust_line(body, minx[body])
    cr = robust_line(body, maxx[body])
    top = [y for y in range(y0_, int(y0_ + 0.5 * Hh)) if minx[y] >= 0]
    wy = max(top, key=lambda y: maxx[y] - minx[y])
    XC = (minx[wy] + maxx[wy]) / 2.0
    for y in range(y0_, y1_ + 1):
        if minx[y] < 0:
            continue
        lx_ = int(np.polyval(cl, y)); rx_ = int(np.polyval(cr, y))
        lx_ -= 3; rx_ += 3
        lid_row = (y < y0_ + 0.5 * Hh) and (maxx[y] - minx[y] > (rx_ - lx_) + 10)
        if not lid_row:
            if y >= y0_ + 0.5 * Hh:
                obj[y, max(lx_, 0):rx_ + 1] = True   # restore wall pixels eaten by cream yogurt = backdrop colour
            obj[y, :max(lx_ - 2, 0)] = False
            obj[y, rx_ + 3:] = False
        xs_ = np.where(obj[y])[0]
        if len(xs_):
            obj[y, xs_.min():xs_.max() + 1] = True
    # trim shadow-coloured rows under the base
    lum_ = rgb.mean(axis=2); sat_ = rgb.max(axis=2) - rgb.min(axis=2)
    shadowpx = (dist < 90) & (sat_ < 50)
    yy = y1_
    while yy > y0_ + 0.5 * Hh:
        cnt = obj[yy].sum()
        if cnt == 0 or (shadowpx[yy] & obj[yy]).sum() > 0.5 * cnt:
            obj[yy] = False
            yy -= 1
        else:
            break

    # -- alpha with a soft edge, de-fringed (un-premultiply the beige spill)
    a = blur(np.where(obj, 1.0, 0.0), 2)
    a = np.clip((a - 0.2) / 0.6, 0.0, 1.0)
    # De-fringe only where there is enough coverage to invert the blend stably;
    # below that, amplify would blow noise up into hard fringe colours.
    soft = (a > 0.12) & (a < 0.9999)
    af = np.clip(a, 0.12, 1.0)[..., None]
    rgb_out = np.where(soft[..., None], np.clip((rgb - (1.0 - af) * bg) / af, 0, 255), rgb)

    # -- tight crop to alpha with ~4% padding
    solid = a > 0.02
    ys, xs = np.where(solid)
    if len(xs) == 0:
        raise ValueError(src_path + ": empty cut-out")
    pad = int(round(0.04 * max(h, w)))
    y0 = max(0, ys.min() - pad); y1 = min(h, ys.max() + 1 + pad)
    x0 = max(0, xs.min() - pad); x1 = min(w, xs.max() + 1 + pad)

    out = np.dstack([rgb_out, a * 255.0]).astype(np.uint8)[y0:y1, x0:x1]
    return out


def composite_on_coral(out):
    a = out[:, :, 3:4].astype(np.float64) / 255.0
    rgb = out[:, :, :3].astype(np.float64)
    comp = rgb * a + CORAL * (1 - a)
    comp = np.dstack([comp, np.full(comp.shape[:2], 255.0)]).astype(np.uint8)
    return comp


def main():
    os.makedirs(CHK, exist_ok=True)
    orig = os.path.join(CUT, "_orig")
    os.makedirs(orig, exist_ok=True)
    for name, (src, tol, shadow) in sorted(JOBS.items()):
        src_path = os.path.join(ROOT, "assets", "img", "drinks", src)
        dst_path = os.path.join(CUT, name + ".png")
        # Back up the original cut-out (only if no backup exists yet).
        if os.path.exists(dst_path) and not os.path.exists(os.path.join(orig, name + ".png")):
            with open(dst_path, "rb") as f:
                data = f.read()
            with open(os.path.join(orig, name + ".png"), "wb") as f:
                f.write(data)
        out = process(src_path, tol, shadow)
        png_encode(dst_path, out)
        png_encode(os.path.join(CHK, name + "-coral.png"), composite_on_coral(out))
        print("%-14s %dx%d  <- %s  tol=%d shadow=%s" % (name, out.shape[1], out.shape[0], src, tol, shadow))


if __name__ == "__main__":
    main()
