"""Shared HQ assembly primitives and independent closed-form mass accounting.

Every feature is a closed primitive. Assemblies intentionally remain compounds so
STEP mass properties are the arithmetic sum of the explicit feature table; no
CAD-derived value is used to create an expectation sidecar.
"""
from __future__ import annotations

import json
import math
import sys
from dataclasses import dataclass
from pathlib import Path

import build123d as bd


@dataclass(frozen=True)
class Feature:
    kind: str
    dims: tuple[float, ...]
    center: tuple[float, float, float]
    material: int
    label: str
    rotation: tuple[float, float, float] = (0.0, 0.0, 0.0)

    def make_shape(self):
        if self.kind == "box":
            shape = bd.Box(self.dims[0], self.dims[1], self.dims[2])
        elif self.kind == "cylinder":
            shape = bd.Cylinder(self.dims[0], self.dims[1])
        elif self.kind == "frustum":
            shape = bd.Cone(self.dims[0], self.dims[1], self.dims[2])
        else:
            raise ValueError(f"unknown primitive: {self.kind}")
        for axis, angle in zip((bd.Axis.X, bd.Axis.Y, bd.Axis.Z), self.rotation):
            if angle:
                shape = shape.rotate(axis, angle)
        shape = shape.translate(self.center)
        shape.label = self.label
        return shape


def box(x: float, y: float, z: float, cx: float, cy: float, cz: float,
        material: int, label: str, rotation: tuple[float, float, float] = (0, 0, 0)) -> Feature:
    return Feature("box", (x, y, z), (cx, cy, cz), material, label, rotation)


def cylinder(radius: float, height: float, cx: float, cy: float, cz: float,
             material: int, label: str, rotation: tuple[float, float, float] = (0, 0, 0)) -> Feature:
    return Feature("cylinder", (radius, height), (cx, cy, cz), material, label, rotation)


def frustum(r1: float, r2: float, height: float, cx: float, cy: float, cz: float,
            material: int, label: str, rotation: tuple[float, float, float] = (0, 0, 0)) -> Feature:
    return Feature("frustum", (r1, r2, height), (cx, cy, cz), material, label, rotation)


def _rotate_xyz(point: tuple[float, float, float], angles: tuple[float, float, float]) -> tuple[float, float, float]:
    x, y, z = point
    rx, ry, rz = (math.radians(v) for v in angles)
    if rx:
        y, z = y * math.cos(rx) - z * math.sin(rx), y * math.sin(rx) + z * math.cos(rx)
    if ry:
        x, z = x * math.cos(ry) + z * math.sin(ry), -x * math.sin(ry) + z * math.cos(ry)
    if rz:
        x, y = x * math.cos(rz) - y * math.sin(rz), x * math.sin(rz) + y * math.cos(rz)
    return x, y, z


def primitive_metrics(feature: Feature) -> tuple[float, float, tuple[float, float, float]]:
    """Closed-form volume/area; rotation preserves both and rotates local COM (0,0,0)."""
    if feature.kind == "box":
        x, y, z = feature.dims
        volume = x * y * z
        area = 2.0 * (x * y + x * z + y * z)
    elif feature.kind == "cylinder":
        r, h = feature.dims
        volume = math.pi * r * r * h
        area = 2.0 * math.pi * r * (r + h)
    elif feature.kind == "frustum":
        r1, r2, h = feature.dims
        slant = math.hypot(r1 - r2, h)
        volume = math.pi * h * (r1 * r1 + r1 * r2 + r2 * r2) / 3.0
        area = math.pi * (r1 * r1 + r2 * r2 + (r1 + r2) * slant)
    else:
        raise ValueError(feature.kind)
    rotated_local_com = _rotate_xyz((0.0, 0.0, 0.0), feature.rotation)
    com = (
        feature.center[0] + rotated_local_com[0],
        feature.center[1] + rotated_local_com[1],
        feature.center[2] + rotated_local_com[2],
    )
    return volume, area, com


def expectation(features: list[Feature]) -> dict[str, object]:
    metrics = [primitive_metrics(f) for f in features]
    volume = sum(m[0] for m in metrics)
    area = sum(m[1] for m in metrics)
    com = [sum(m[0] * m[2][axis] for m in metrics) / volume for axis in range(3)]
    return {"volume_mm3": volume, "area_mm2": area, "com": com}


def build_compound(features: list[Feature], label: str) -> bd.Compound:
    shape = bd.Compound(children=[f.make_shape() for f in features])
    shape.label = label
    return shape


def export_component(name: str, features: list[Feature]) -> None:
    root = Path(__file__).resolve().parents[1]
    sys.path.insert(0, str(root.parent))
    from preview_util import render_shape

    shape = build_compound(features, name)
    step = root / "STEP" / f"{name}.step"
    bd.export_step(shape, step)
    expected = expectation(features)
    sidecar = root / "STEP" / f"{name}.step.expect.json"
    sidecar.write_text(json.dumps(expected, indent=2), encoding="utf-8")
    preview = render_shape(shape, root / "snapshots" / f"{name}.png")
    print(json.dumps({
        "component": name,
        "solid_primitives": len(features),
        "step_bytes": step.stat().st_size,
        "expectation_sidecar": str(sidecar),
        "preview": preview["png"],
        "preview_vertices": preview["vertices"],
        "preview_triangles": preview["triangles"],
    }, ensure_ascii=False))
