#!/usr/bin/env python3
"""
REVANOVA — procedural architectural imagery.

A small signed-distance-field raymarcher (numpy only) that renders the
grayscale brutalist scenes used across the site. Every image in
public/images/ can be regenerated with:

    python3 scripts/render-imagery.py            # all scenes
    python3 scripts/render-imagery.py corridor   # one scene
    python3 scripts/render-imagery.py --preview  # quick low-res pass

Replace any file in public/images/ with real photography at any time; the
site reads paths from src/content/*.ts, not from this script.
"""
import math
import os
import sys
import time

import numpy as np
from PIL import Image

F = np.float32
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "images")


# ---------------------------------------------------------------- primitives
def box(x, y, z, bx, by, bz):
    qx = np.abs(x) - bx
    qy = np.abs(y) - by
    qz = np.abs(z) - bz
    outside = np.sqrt(
        np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2 + np.maximum(qz, 0) ** 2
    )
    inside = np.minimum(np.maximum(qx, np.maximum(qy, qz)), 0)
    return outside + inside


def rep(v, c):
    """Domain repetition centred on 0."""
    return v - c * np.round(v / c)


def rot_y(x, z, a):
    c, s = math.cos(a), math.sin(a)
    return c * x - s * z, s * x + c * z


def hash2(ix, iz):
    h = np.sin(ix * 127.1 + iz * 311.7) * 43758.5453
    return h - np.floor(h)


def hash3(x, y, z):
    h = np.sin(x * 127.1 + y * 269.5 + z * 113.5) * 43758.5453
    return h - np.floor(h)


def vnoise(x, y, z):
    ix, iy, iz = np.floor(x), np.floor(y), np.floor(z)
    fx, fy, fz = x - ix, y - iy, z - iz
    ux, uy, uz = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy), fz * fz * (3 - 2 * fz)
    res = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (ux if dx else 1 - ux) * (uy if dy else 1 - uy) * (uz if dz else 1 - uz)
                res = res + w * hash3(ix + dx, iy + dy, iz + dz)
    return res


# -------------------------------------------------------------------- scenes
class Scene:
    sun = (0.5, 0.7, 0.3)
    sun_i = 3.2
    sky_i = 0.55
    bounce_i = 0.12
    fog = 0.012
    fog_col = 0.55
    sky_top, sky_bot = 0.35, 0.95
    exposure = 1.0
    panel = 1.6  # formwork joint spacing
    max_t = 260.0
    steps = 160
    step_clamp = 4.0
    volumetric = 0.0  # strength of light shafts
    vol_len = 80.0
    contrast = 1.15

    def sdf(self, x, y, z):
        raise NotImplementedError


class Corridor(Scene):
    """Hero: a colonnade with side slots; sun cuts diagonal blades of light."""
    cam = (0.0, 2.3, -4.0)
    look = (0.0, 2.9, 60.0)
    fov = 58
    sun = (-0.30, 0.94, 0.16)
    sun_i = 5.5
    sky_i = 0.10
    bounce_i = 0.10
    fog = 0.016
    fog_col = 0.30
    volumetric = 1.1
    vol_len = 90.0
    exposure = 1.0
    contrast = 1.35

    def sdf(self, x, y, z):
        floor = y
        ceil = 9.0 - y
        # side walls with tall slots every 6 units
        wall = np.minimum(9.6 - x, 9.6 + x)
        wall = np.maximum(wall, -(np.abs(x) - 10.6))
        wall = np.maximum(wall, y - 10.5)
        sz = rep(z - 3.0, 6.0)
        slot = box(np.abs(x) - 10.0, y - 4.4, sz, 1.4, 3.6, 0.75)
        wall = np.maximum(wall, -slot)
        # columns
        cz = rep(z, 6.0)
        cols = box(np.abs(x) - 5.2, y - 4.5, cz, 0.85, 4.5, 0.85)
        # ceiling beams + slab with central skylight slit
        beams = box(x, y - 8.35, cz, 9.7, 0.65, 0.7)
        slab = np.maximum(ceil, y - 10.5)
        slit = box(x, y - 9.0, z - 60.0, 0.9, 3.0, 120.0)
        slab = np.maximum(slab, -slit)
        # end wall with a portal
        end = np.maximum(z - 132.0, 128.0 - z)
        portal = box(x, y - 4.2, z - 130.0, 3.2, 4.2, 6.0)
        end = np.maximum(end, -portal)
        d = np.minimum(floor, cols)
        d = np.minimum(d, wall)
        d = np.minimum(d, beams)
        d = np.minimum(d, slab)
        d = np.minimum(d, end)
        return d


class Monoliths(Scene):
    """Field of monoliths, low sun, long shadows."""
    cam = (-70.0, 46.0, -62.0)
    look = (4.0, 0.0, 6.0)
    fov = 34
    sun = (-0.55, 0.3, 0.78)
    sun_i = 4.2
    sky_i = 0.18
    fog = 0.006
    fog_col = 0.42
    sky_top, sky_bot = 0.2, 0.5
    contrast = 1.35
    step_clamp = 1.6
    steps = 240

    def sdf(self, x, y, z):
        c = 5.0
        d = y
        cx, cz = np.round(x / c), np.round(z / c)
        # evaluate the 3x3 neighbourhood so no neighbouring monolith is skipped
        for ox in (-1, 0, 1):
            for oz in (-1, 0, 1):
                ix, iz = cx + ox, cz + oz
                lx, lz = x - c * ix, z - c * iz
                h = hash2(ix, iz)
                h2 = hash2(iz + 7.0, ix - 3.0)
                height = 1.0 + h ** 3 * 14.0
                w = 0.9 + h2 * 1.0
                mask = (h2 > 0.28) & (np.abs(ix) < 9) & (np.abs(iz) < 9)
                b = box(lx, y - height, lz, w, height, w * 0.7)
                d = np.minimum(d, np.where(mask, b, 1e3))
        return d


class Stair(Scene):
    """A monumental stair rising between two blind walls toward a lintel."""
    cam = (1.2, 1.6, -9.0)
    look = (0.0, 7.5, 14.0)
    fov = 52
    sun = (0.62, 0.62, -0.48)
    sun_i = 4.6
    sky_i = 0.16
    bounce_i = 0.14
    fog = 0.006
    fog_col = 0.6
    sky_top, sky_bot = 0.62, 0.98
    step_clamp = 0.35
    steps = 320
    contrast = 1.35
    panel = 2.0

    def sdf(self, x, y, z):
        run, rise = 0.7, 0.42
        k = np.clip(np.ceil(z / run), 0, 34)
        stairs = (y - rise * k) * 0.7
        stairs = np.maximum(stairs, np.abs(x) - 3.6)
        ground = y
        walls = box(np.abs(x) - 5.0, y - 9.0, z - 8.0, 1.4, 9.0, 18.0)
        lintel = box(x, y - 17.2, z - 18.0, 6.4, 0.9, 1.2)
        d = np.minimum(np.minimum(ground, stairs), walls)
        return np.minimum(d, lintel)


class Stack(Scene):
    """Cantilevered slabs stacked crosswise, seen from below against sky."""
    cam = (16.0, 1.5, -19.0)
    look = (0.0, 11.0, 0.0)
    fov = 52
    sun = (0.55, 0.7, -0.45)
    sun_i = 4.4
    sky_i = 0.2
    fog = 0.002
    fog_col = 0.9
    sky_top, sky_bot = 0.8, 0.98
    contrast = 1.3

    def sdf(self, x, y, z):
        d = y
        offs = [(0.0, 0.0), (1.8, 0.0), (-1.0, 2.2), (2.6, -1.4), (-2.2, -0.6), (0.8, 2.8), (-0.6, -2.4)]
        for i, (ox, oz) in enumerate(offs):
            yy = 2.2 + i * 2.6
            a = (i % 2) * math.pi / 2 + (0.12 if i % 3 == 0 else -0.08)
            rx, rz = rot_y(x - ox, z - oz, a)
            d = np.minimum(d, box(rx, y - yy, rz, 7.5, 1.1, 2.0))
        core = box(x, y - 10.0, z, 1.5, 10.0, 1.5)
        return np.minimum(d, core)


class Ring(Scene):
    """A square-section ring standing in fog."""
    cam = (-6.0, 3.2, -46.0)
    look = (0.0, 9.0, 0.0)
    fov = 42
    sun = (0.25, 0.3, 0.92)
    sun_i = 4.0
    sky_i = 0.14
    fog = 0.012
    fog_col = 0.5
    sky_top, sky_bot = 0.25, 0.85
    volumetric = 0.7
    contrast = 1.35
    vol_len = 70.0

    def sdf(self, x, y, z):
        # ring in the xy plane centred at y=10
        r = np.sqrt(x * x + (y - 9.0) ** 2)
        q1 = np.abs(r - 11.0) - 1.6
        q2 = np.abs(z) - 1.6
        ring = np.minimum(np.maximum(q1, q2), 0) + np.sqrt(
            np.maximum(q1, 0) ** 2 + np.maximum(q2, 0) ** 2
        )
        wall = box(x - 24.0, y - 1.5, z + 4.0, 12.0, 1.5, 0.6)
        wall2 = box(x + 26.0, y - 3.0, z - 8.0, 10.0, 3.0, 0.6)
        d = np.minimum(y, ring)
        return np.minimum(np.minimum(d, wall), wall2)


class Datafield(Scene):
    """Columns whose heights trace a wave: a landscape of data."""
    cam = (-26.0, 20.0, -24.0)
    look = (4.0, 0.0, 6.0)
    fov = 40
    sun = (0.7, 0.36, -0.45)
    sun_i = 4.4
    sky_i = 0.15
    fog = 0.016
    fog_col = 0.12
    sky_top, sky_bot = 0.05, 0.15
    contrast = 1.35
    step_clamp = 0.6
    steps = 300
    panel = 100.0

    def sdf(self, x, y, z):
        c = 1.4
        d = y
        cx, cz = np.round(x / c), np.round(z / c)
        for ox in (-1, 0, 1):
            for oz in (-1, 0, 1):
                ix, iz = cx + ox, cz + oz
                lx, lz = x - c * ix, z - c * iz
                hgt = 1.2 + 2.4 * (np.sin(ix * 0.32) * np.cos(iz * 0.27) + 1.0) + 1.6 * np.sin((ix + iz) * 0.12) ** 2
                mask = (np.abs(ix) < 26) & (np.abs(iz) < 26)
                b = box(lx, y - hgt, lz, 0.48, hgt, 0.48)
                d = np.minimum(d, np.where(mask, b, 1e3))
        return d


class Slit(Scene):
    """Thesis: a dark chamber, a single blade of light."""
    cam = (2.8, 1.7, -9.5)
    look = (0.0, 2.2, 10.0)
    fov = 55
    sun = (-0.16, 0.36, 0.92)
    sun_i = 7.0
    sky_i = 0.04
    bounce_i = 0.22
    fog = 0.0
    fog_col = 0.1
    sky_top, sky_bot = 0.9, 1.0
    volumetric = 0.5
    vol_len = 30.0
    exposure = 1.1
    contrast = 1.3

    def sdf(self, x, y, z):
        room = np.maximum(-box(x, y - 4.0, z, 9.0, 4.0, 14.0), box(x, y - 4.0, z, 9.8, 4.8, 14.8))
        slit = box(x + 0.6, y - 3.8, z - 14.0, 0.22, 3.8, 2.0)
        room = np.maximum(room, -slit)
        sky = box(x - 4.0, y - 8.0, z - 6.0, 0.5, 1.0, 0.25)  # tiny roof aperture
        room = np.maximum(room, -sky)
        plinth = box(x + 0.6, y - 0.35, z - 3.0, 1.4, 0.35, 1.4)
        return np.minimum(room, plinth)


class Vault(Scene):
    """Stacked horizontal planes — a parking-structure abstraction."""
    cam = (-18.0, 6.5, -22.0)
    look = (8.0, 6.0, 20.0)
    fov = 50
    sun = (0.7, 0.32, 0.6)
    sun_i = 4.6
    sky_i = 0.14
    fog = 0.010
    fog_col = 0.55
    contrast = 1.35

    def sdf(self, x, y, z):
        ly = rep(y - 2.0, 4.0)
        slabs = box(x - 10.0, ly, z - 30.0, 18.0, 0.35, 30.0)
        slabs = np.maximum(slabs, y - 18.5)
        slabs = np.maximum(slabs, -y + 1.0)
        cx, cz = rep(x - 10.0, 6.0), rep(z - 30.0, 6.0)
        cols = box(cx, y - 9.0, cz, 0.45, 9.5, 0.45)
        cols = np.maximum(cols, box(x - 10.0, y - 9.0, z - 30.0, 17.5, 9.5, 29.5))
        ramp_y = y - (z - 6.0) * 0.12 - 2.0
        ramp = np.maximum(np.abs(ramp_y) - 0.3, box(x + 9.0, y - 4.0, z - 20.0, 3.0, 8.0, 18.0))
        return np.minimum(np.minimum(np.minimum(y, slabs), cols), ramp)


SCENES = {
    "corridor": (Corridor, [("hero-portal", 2560, 1600), ("hero-portal-portrait", 1170, 2080)]),
    "monoliths": (Monoliths, [("system-monoliths", 1600, 1200)]),
    "stair": (Stair, [("system-stair", 1600, 1200)]),
    "stack": (Stack, [("system-stack", 1600, 1200)]),
    "ring": (Ring, [("system-ring", 1600, 1200)]),
    "datafield": (Datafield, [("system-datafield", 1600, 1200)]),
    "vault": (Vault, [("system-vault", 1600, 1200)]),
    "slit": (Slit, [("thesis-slit", 1400, 1750)]),
}


# ------------------------------------------------------------------ renderer
def camera_rays(sc, w, h):
    ro = np.array(sc.cam, F)
    ta = np.array(sc.look, F)
    fw = ta - ro
    fw /= np.linalg.norm(fw)
    rt = np.cross(np.array([0, 1, 0], F), fw)
    rt /= np.linalg.norm(rt)
    up = np.cross(fw, rt)
    aspect = w / h
    # fov is the horizontal fov for landscape, vertical for portrait
    if aspect >= 1:
        hx = math.tan(math.radians(sc.fov) / 2)
        hy = hx / aspect
    else:
        hy = math.tan(math.radians(sc.fov) / 2) * 1.25
        hx = hy * aspect
    u = (np.arange(w, dtype=F) + 0.5) / w * 2 - 1
    v = 1 - (np.arange(h, dtype=F) + 0.5) / h * 2
    uu, vv = np.meshgrid(u * hx, v * hy)
    d = fw[None, None, :] + uu[..., None] * rt + vv[..., None] * up
    d /= np.linalg.norm(d, axis=-1, keepdims=True)
    return ro, d.reshape(-1, 3).astype(F)


def march(sc, ox, oy, oz, dx, dy, dz):
    n = dx.shape[0]
    t = np.full(n, 0.05, F)
    hit = np.zeros(n, bool)
    active = np.arange(n)
    for _ in range(sc.steps):
        if active.size == 0:
            break
        ta = t[active]
        d = sc.sdf(ox[active] + dx[active] * ta, oy[active] + dy[active] * ta, oz[active] + dz[active] * ta)
        ok = d < 0.0015 * ta + 0.001
        hit[active[ok]] = True
        t[active] = ta + np.minimum(d * 0.92, sc.step_clamp)
        alive = (~ok) & (t[active] < sc.max_t)
        active = active[alive]
    return t, hit


def normals(sc, x, y, z):
    e = 0.004
    k = [(1, -1, -1), (-1, -1, 1), (-1, 1, -1), (1, 1, 1)]
    nx = ny = nz = 0
    for a, b, c in k:
        d = sc.sdf(x + a * e, y + b * e, z + c * e)
        nx = nx + a * d
        ny = ny + b * d
        nz = nz + c * d
    l = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-9
    return nx / l, ny / l, nz / l


def soft_shadow(sc, x, y, z, L, k=22.0, steps=72):
    n = x.shape[0]
    res = np.ones(n, F)
    t = np.full(n, 0.03, F)
    active = np.arange(n)
    for _ in range(steps):
        if active.size == 0:
            break
        ta = t[active]
        d = sc.sdf(x[active] + L[0] * ta, y[active] + L[1] * ta, z[active] + L[2] * ta)
        res[active] = np.minimum(res[active], k * d / ta)
        t[active] = ta + np.clip(d, 0.02, sc.step_clamp)
        keep = (res[active] > 0.002) & (t[active] < 120)
        active = active[keep]
    return np.clip(res, 0, 1)


def ambient_occlusion(sc, x, y, z, nx, ny, nz):
    occ = 0
    sca = 1.0
    for i in range(5):
        h = 0.03 + 0.28 * i
        d = sc.sdf(x + nx * h, y + ny * h, z + nz * h)
        occ = occ + (h - d) * sca
        sca *= 0.72
    return np.clip(1 - 1.6 * occ, 0, 1)


def concrete(sc, x, y, z, nx, ny, nz):
    n1 = vnoise(x * 1.7, y * 1.7, z * 1.7)
    n2 = vnoise(x * 7.0, y * 7.0, z * 7.0)
    n3 = vnoise(x * 0.35, y * 0.35, z * 0.35)
    alb = 0.50 + 0.10 * (n1 - 0.5) + 0.05 * (n2 - 0.5) + 0.12 * (n3 - 0.5)
    # formwork joints
    p = sc.panel
    joint = np.ones_like(x)
    for c, nc in ((x, nx), (y, ny), (z, nz)):
        f = np.abs(c / p - np.round(c / p)) * p
        line = np.clip(f / 0.03, 0, 1)
        joint = np.where(np.abs(nc) < 0.5, joint * (0.72 + 0.28 * line), joint)
    return alb * joint


def volumetric(sc, ro, dirs, tmax, L, w, h):
    """Single-scatter sun shafts at reduced resolution."""
    n = dirs.shape[0]
    steps = 40
    acc = np.zeros(n, F)
    tm = np.minimum(tmax, sc.vol_len)
    rng = np.random.default_rng(3)
    jitter = rng.random(n).astype(F)
    for i in range(steps):
        tt = (i + jitter) / steps * tm
        px = ro[0] + dirs[:, 0] * tt
        py = ro[1] + dirs[:, 1] * tt
        pz = ro[2] + dirs[:, 2] * tt
        vis = soft_shadow(sc, px, py, pz, L, k=60.0, steps=36)
        acc += vis * (tm / steps)
    return acc / sc.vol_len


def box_blur(a, r):
    for axis in (0, 1):
        for _ in range(2):
            c = np.cumsum(np.pad(a, [(r + 1, r) if i == axis else (0, 0) for i in range(2)], mode="edge"), axis=axis)
            a = (np.take(c, range(2 * r + 1, c.shape[axis]), axis=axis) - np.take(c, range(0, c.shape[axis] - 2 * r - 1), axis=axis)) / (2 * r + 1)
    return a


def render(sc, w, h, ss=1.0, name="img"):
    t0 = time.time()
    rw, rh = int(w * ss), int(h * ss)
    ro, dirs = camera_rays(sc, rw, rh)
    dx, dy, dz = dirs[:, 0], dirs[:, 1], dirs[:, 2]
    n = dx.shape[0]
    ox, oy, oz = (np.full(n, ro[i], F) for i in range(3))
    t, hit = march(sc, ox, oy, oz, dx, dy, dz)
    L = np.array(sc.sun, F)
    L /= np.linalg.norm(L)

    # sky
    sky = sc.sky_bot + (sc.sky_top - sc.sky_bot) * np.clip(dy, 0, 1) ** 0.6
    sundot = np.clip(dx * L[0] + dy * L[1] + dz * L[2], 0, 1)
    sky = sky + 0.35 * sundot ** 64
    col = sky.astype(F)

    idx = np.nonzero(hit)[0]
    th = t[idx]
    px, py, pz = ox[idx] + dx[idx] * th, oy[idx] + dy[idx] * th, oz[idx] + dz[idx] * th
    nx, ny, nz = normals(sc, px, py, pz)
    eps = 0.01
    sx, sy, sz = px + nx * eps, py + ny * eps, pz + nz * eps
    dif = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
    shd = soft_shadow(sc, sx, sy, sz, L)
    ao = ambient_occlusion(sc, px, py, pz, nx, ny, nz)
    skyl = 0.5 + 0.5 * ny
    bounce = np.clip(-ny, 0, 1) * 0.6 + 0.4 * np.clip(1 - np.abs(ny), 0, 1)
    alb = concrete(sc, px, py, pz, nx, ny, nz)
    lit = sc.sun_i * dif * shd + sc.sky_i * skyl * ao + sc.bounce_i * bounce * ao
    c = alb * lit
    fogf = 1 - np.exp(-th * sc.fog)
    c = c * (1 - fogf) + sc.fog_col * fogf
    col[idx] = c

    img = col.reshape(rh, rw)

    if sc.volumetric > 0:
        vw, vh = max(rw // 4, 1), max(rh // 4, 1)
        _, vd = camera_rays(sc, vw, vh)
        tsmall = np.array(
            Image.fromarray(np.where(hit, t, sc.max_t).reshape(rh, rw).astype(np.float32)).resize((vw, vh), Image.NEAREST)
        ).reshape(-1)
        vol = volumetric(sc, ro, vd, tsmall, L, vw, vh)
        vimg = Image.fromarray((vol.reshape(vh, vw)).astype(np.float32))
        vimg = np.array(vimg.resize((rw, rh), Image.BILINEAR))
        img = img + sc.volumetric * box_blur(vimg, max(int(3 * ss), 1))

    # tone map, contrast, grain, vignette
    img = 1 - np.exp(-img * sc.exposure * 1.25)
    img = np.clip(img, 0, 1) ** (1 / 1.6)
    img = 0.5 + (img - 0.5) * sc.contrast
    yy, xx = np.mgrid[0:rh, 0:rw].astype(F)
    vig = 1 - 0.28 * (((xx / rw - 0.5) * 1.6) ** 2 + ((yy / rh - 0.5) * 1.6) ** 2)
    img = img * vig
    rng = np.random.default_rng(7)
    img = img + rng.normal(0, 0.018, img.shape).astype(F)
    img = np.clip(img, 0, 1)
    out = Image.fromarray((img * 255).astype(np.uint8), "L")
    if ss != 1.0:
        out = out.resize((w, h), Image.LANCZOS)
    print(f"  {name}: {w}x{h} in {time.time() - t0:.1f}s", flush=True)
    return out


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    preview = "--preview" in sys.argv
    os.makedirs(OUT, exist_ok=True)
    names = args or list(SCENES)
    for key in names:
        cls, outputs = SCENES[key]
        sc = cls()
        for fname, w, h in outputs:
            if preview:
                img = render(sc, w // 4, h // 4, 1.0, fname)
                img.save(os.path.join(OUT, f"_preview-{fname}.jpg"), quality=85)
            else:
                ss = 1.0 if w * h > 3_000_000 else 1.5
                img = render(sc, w, h, ss, fname)
                img.save(os.path.join(OUT, f"{fname}.jpg"), quality=88, optimize=True, progressive=True)


if __name__ == "__main__":
    main()
