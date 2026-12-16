"""Small offline isometric preview renderer for build123d shapes / STEP files.

Usage (CLI):
    python _work/models/preview_util.py some.step out.png [--yaw 35] [--pitch 28]

Usage (module):
    from preview_util import render_shape
    render_shape(shape, "out.png")
"""
from __future__ import annotations

import argparse
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

import build123d as bd


def _as_shape(obj):
    if isinstance(obj, (str, Path)):
        p = Path(obj)
        if p.suffix.lower() in (".stp", ".step"):
            return bd.import_step(str(p))
        if p.suffix.lower() == ".stl":
            return bd.import_stl(str(p))
        raise ValueError(f"unsupported preview input: {p}")
    return obj


def render_shape(obj, out_png: str | Path, yaw_deg: float = 35.0, pitch_deg: float = 26.0,
                 size: tuple[int, int] = (960, 720), color: tuple[int, int, int] = (126, 210, 235),
                 tolerance: float = 1.0, bg: tuple[int, int, int] = (9, 16, 26)) -> dict:
    """Tessellate shape and rasterize a shaded isometric preview with PIL."""
    shape = _as_shape(obj)
    verts, tris = shape.tessellate(tolerance, 0.35)
    if not verts or not tris:
        raise ValueError("shape produced no triangles")
    P = np.array([(float(v.X), float(v.Y), float(v.Z)) for v in verts], dtype=np.float64)
    # Center at bbox center.
    center = (P.min(axis=0) + P.max(axis=0)) * 0.5
    P = P - center
    # Camera basis from yaw/pitch (view direction from eye to center).
    yaw = math.radians(yaw_deg)
    pitch = math.radians(pitch_deg)
    eye_dir = np.array([math.sin(yaw) * math.cos(pitch), -math.cos(yaw) * math.cos(pitch), math.sin(pitch)])
    fwd = -eye_dir / np.linalg.norm(eye_dir)
    up_world = np.array([0.0, 0.0, 1.0])
    right = np.cross(fwd, up_world)
    right /= np.linalg.norm(right)
    up = np.cross(right, fwd)
    sx = P @ right
    sy = P @ up
    depth = P @ fwd
    # Fit with margin.
    W, H = size
    span_x = max(1e-9, sx.max() - sx.min())
    span_y = max(1e-9, sy.max() - sy.min())
    scale = min((W * 0.78) / span_x, (H * 0.78) / span_y)
    cx, cy = (sx.min() + sx.max()) * 0.5, (sy.min() + sy.max()) * 0.5
    px = (sx - cx) * scale + W * 0.5
    py = H * 0.5 - (sy - cy) * scale
    # Face normals and lighting.
    T = np.array(tris, dtype=np.int64)
    A, B, C = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
    N = np.cross(B - A, C - A)
    ln = np.linalg.norm(N, axis=1)
    ln[ln == 0] = 1.0
    N /= ln[:, None]
    light = np.array([-0.35, -0.55, 0.75])
    light /= np.linalg.norm(light)
    shade = 0.34 + 0.66 * np.abs(N @ light)
    face_depth = (depth[T[:, 0]] + depth[T[:, 1]] + depth[T[:, 2]]) / 3.0
    order = np.argsort(-face_depth)
    im = Image.new("RGB", (W, H), bg)
    dr = ImageDraw.Draw(im)
    base = np.array(color, dtype=np.float64)
    for idx in order:
        i0, i1, i2 = T[idx]
        c = tuple(int(max(0, min(255, v * shade[idx]))) for v in base)
        pts = [(float(px[i0]), float(py[i0])), (float(px[i1]), float(py[i1])), (float(px[i2]), float(py[i2]))]
        dr.polygon(pts, fill=c, outline=tuple(int(v * 0.72) for v in c))
    out = Path(out_png)
    out.parent.mkdir(parents=True, exist_ok=True)
    im.save(out)
    return {"vertices": int(len(P)), "triangles": int(len(T)), "bbox_min": P.min(axis=0).tolist(), "bbox_max": P.max(axis=0).tolist(), "png": str(out)}


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("input", help="STEP/STL path")
    ap.add_argument("out", help="output PNG")
    ap.add_argument("--yaw", type=float, default=35.0)
    ap.add_argument("--pitch", type=float, default=26.0)
    ap.add_argument("--width", type=int, default=960)
    ap.add_argument("--height", type=int, default=720)
    args = ap.parse_args()
    info = render_shape(args.input, args.out, args.yaw, args.pitch, (args.width, args.height))
    print(info)
