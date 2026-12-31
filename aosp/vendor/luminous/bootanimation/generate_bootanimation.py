#!/usr/bin/env python3
"""
Generates an AOSP-compliant uncompressed bootanimation.zip for LUMINOUS OS
using pure Python 3 standard library (no external dependencies).

Visual spec:
- Pure #000000 black background
- Centered luminous ring + 4-point optical prism star with soft ice-blue halo
- part0: smooth fade-in reveal
- part1: subtle continuous halo breathing loop until SystemServer completes boot
"""

import math
import os
import struct
import zipfile
import zlib

WIDTH = 1080
HEIGHT = 2400
# Render crisp 360x800 frame canvas upscaled cleanly by SurfaceFlinger to 1080x2400,
# keeping bootanimation.zip fast to decode and small in /product/media.
CANVAS_W = 360
CANVAS_H = 800


def make_png_rgb(width: int, height: int, rgb_bytes: bytes) -> bytes:
    def chunk(tag: bytes, data: bytes) -> bytes:
        return (
            struct.pack("!I", len(data))
            + tag
            + data
            + struct.pack("!I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    raw = bytearray()
    stride = width * 3
    for y in range(height):
        raw.append(0)
        start = y * stride
        raw.extend(rgb_bytes[start : start + stride])

    ihdr = struct.pack("!IIBBBBB", width, height, 8, 2, 0, 0, 0)
    idat = zlib.compress(bytes(raw), level=6)
    return (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", ihdr)
        + chunk(b"IDAT", idat)
        + chunk(b"IEND", b"")
    )


def render_luminous_frame(opacity: float, halo_strength: float) -> bytes:
    buf = bytearray(CANVAS_W * CANVAS_H * 3)
    cx = CANVAS_W / 2.0
    cy = CANVAS_H / 2.0 - 24.0
    ring_r = 52.0
    star_r = 40.0

    # Bounding box around emblem for fast pure-Python rendering
    min_x = max(0, int(cx - 110))
    max_x = min(CANVAS_W, int(cx + 110))
    min_y = max(0, int(cy - 110))
    max_y = min(CANVAS_H, int(cy + 110))

    for y in range(min_y, max_y):
        dy = y - cy
        row_off = y * CANVAS_W * 3
        for x in range(min_x, max_x):
            dx = x - cx
            dist = math.hypot(dx, dy)

            # Soft radial halo
            halo = math.exp(-(dist * dist) / (2.0 * 44.0 * 44.0)) * 0.28 * halo_strength

            # Crisp thin outer ring
            ring_dist = abs(dist - ring_r)
            ring = max(0.0, 1.0 - ring_dist / 1.8) * 0.85

            # 4-point optical prism star (hyperbolic diamond envelope)
            adx = abs(dx) / star_r
            ady = abs(dy) / star_r
            star_val = 0.0
            if adx + ady < 1.15:
                envelope = math.sqrt(adx + 0.002) + math.sqrt(ady + 0.002)
                if envelope < 1.0:
                    star_val = min(1.0, (1.0 - envelope) * 4.5)

            intensity = min(1.0, max(ring, star_val) + halo) * opacity
            if intensity > 0.004:
                r = min(255, int(intensity * 240))
                g = min(255, int(intensity * 246))
                b = min(255, int(min(1.0, intensity * 1.06) * 255))
                idx = row_off + x * 3
                buf[idx] = r
                buf[idx + 1] = g
                buf[idx + 2] = b

    return make_png_rgb(CANVAS_W, CANVAS_H, bytes(buf))


def main() -> None:
    out_dir = os.path.dirname(os.path.abspath(__file__))
    out_zip = os.path.join(out_dir, "bootanimation.zip")
    desc = f"{WIDTH} {HEIGHT} 30\np 1 0 part0\np 0 0 part1\n".encode("utf-8")

    # Android bootanimation requires ZIP_STORED (uncompressed)
    with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_STORED) as zf:
        zf.writestr("desc.txt", desc)

        # part0: 15-frame fade-in
        for i in range(15):
            t = (i + 1) / 15.0
            ease = 1.0 - (1.0 - t) ** 3
            png = render_luminous_frame(opacity=ease, halo_strength=0.55 + 0.35 * ease)
            zf.writestr(f"part0/{i:04d}.png", png)

        # part1: 24-frame smooth breathing loop
        for i in range(24):
            phase = math.sin((i / 24.0) * math.pi * 2.0) * 0.5 + 0.5
            png = render_luminous_frame(opacity=1.0, halo_strength=0.65 + 0.35 * phase)
            zf.writestr(f"part1/{i:04d}.png", png)

    print(f"Generated AOSP bootanimation.zip ({os.path.getsize(out_zip)} bytes) at {out_zip}")


if __name__ == "__main__":
    main()
