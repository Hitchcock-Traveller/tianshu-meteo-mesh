"""Shared millimetre CAD specs; expectations come only from these dimensions."""
from __future__ import annotations

from dataclasses import dataclass
import json
import math
from pathlib import Path
import sys

import build123d as bd

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT.parent))
from preview_util import render_shape

# Scene-linear RGB plus emissive strength. Geometry is authored in millimetres.
MATERIALS = {
    "frame": (0.075, 0.16, 0.145, 0.0),
    "rail": (0.30, 0.52, 0.39, 0.04),
    "belt": (0.065, 0.15, 0.14, 0.0),
    "metal": (0.24, 0.34, 0.31, 0.0),
    "motor": (0.15, 0.25, 0.22, 0.0),
    "pod": (0.42, 0.63, 0.43, 0.02),
    "hatch": (0.76, 0.86, 0.72, 0.05),
    "signal": (0.20, 0.90, 0.55, 0.80),
    "orange": (0.78, 0.55, 0.16, 0.02),
    "teal": (0.32, 0.65, 0.51, 0.04),
    "dark": (0.12, 0.19, 0.18, 0.0),
    "red": (1.00, 0.26, 0.06, 0.65),
    "amber": (1.00, 0.55, 0.08, 0.70),
    "green": (0.20, 0.90, 0.55, 0.65),
    "display": (0.30, 0.90, 0.60, 0.35),
}


@dataclass(frozen=True)
class Spec:
    kind: str
    center: tuple[float, float, float]
    values: tuple[float, ...]
    axis: str = "Z"

    @property
    def volume(self) -> float:
        if self.kind == "box":
            x, y, z = self.values
            return x * y * z
        if self.kind == "cylinder":
            r, h = self.values
            return math.pi * r * r * h
        if self.kind == "bevel_box":
            x, y, z, c = self.values
            return (x * y - 2.0 * c * c) * z
        raise ValueError(self.kind)

    @property
    def area(self) -> float:
        if self.kind == "box":
            x, y, z = self.values
            return 2.0 * (x * y + x * z + y * z)
        if self.kind == "cylinder":
            r, h = self.values
            return 2.0 * math.pi * r * (r + h)
        if self.kind == "bevel_box":
            x, y, z, c = self.values
            top = x * y - 2.0 * c * c
            perimeter = 2.0 * (x + y) - 8.0 * c + 4.0 * math.sqrt(2.0) * c
            return 2.0 * top + perimeter * z
        raise ValueError(self.kind)

    def shape(self):
        if self.kind == "box":
            shape = bd.Box(length=self.values[0], width=self.values[1], height=self.values[2])
        elif self.kind == "cylinder":
            r, h = self.values
            shape = bd.Cylinder(radius=r, height=h)
            if self.axis == "Y":
                shape = bd.Rot(X=90) * shape
            elif self.axis == "X":
                shape = bd.Rot(Y=90) * shape
        elif self.kind == "bevel_box":
            x, y, z, c = self.values
            shape = bd.Box(x, y, z)
            shape = bd.chamfer(shape.edges().filter_by(bd.Axis.Z), length=c)
        else:
            raise ValueError(self.kind)
        return bd.Pos(*self.center) * shape

    def shifted(self, dx: float, dy: float, dz: float) -> "Spec":
        x, y, z = self.center
        return Spec(self.kind, (x + dx, y + dy, z + dz), self.values, self.axis)


@dataclass(frozen=True)
class Part:
    spec: Spec
    material: str

    def shifted(self, dx: float, dy: float, dz: float) -> "Part":
        return Part(self.spec.shifted(dx, dy, dz), self.material)


def box(x: float, y: float, z: float, sx: float, sy: float, sz: float, material: str) -> Part:
    return Part(Spec("box", (x, y, z), (sx, sy, sz)), material)


def cylinder(x: float, y: float, z: float, r: float, h: float, material: str, axis: str = "Z") -> Part:
    return Part(Spec("cylinder", (x, y, z), (r, h), axis), material)


def bevel_box(x: float, y: float, z: float, sx: float, sy: float, sz: float, c: float, material: str) -> Part:
    return Part(Spec("bevel_box", (x, y, z), (sx, sy, sz, c)), material)


def compound(parts: list[Part]) -> bd.Compound:
    return bd.Compound(children=[p.spec.shape() for p in parts])


def expectation(parts: list[Part]) -> dict[str, object]:
    """Sum per-part closed forms; the compound is intentionally not boolean-fused."""
    volume = sum(p.spec.volume for p in parts)
    area = sum(p.spec.area for p in parts)
    com = [sum(p.spec.volume * p.spec.center[i] for p in parts) / volume for i in range(3)]
    return {"volume_mm3": volume, "area_mm2": area, "com": com}


def export_component(name: str, parts: list[Part], yaw: float = 35.0) -> dict[str, object]:
    expected = expectation(parts)
    shape = compound(parts)
    step = ROOT / "STEP" / f"{name}.step"
    bd.export_step(shape, str(step))
    sidecar = step.with_suffix(step.suffix + ".expect.json")
    sidecar.write_text(json.dumps(expected, indent=2) + "\n", encoding="utf-8")
    png = ROOT / "snapshots" / f"{name}.png"
    preview = render_shape(shape, png, yaw_deg=yaw, tolerance=0.8)
    result = {"component": name, "parts": len(parts), "step": str(step), "expect": expected, "preview": preview}
    print(json.dumps(result, ensure_ascii=False))
    return result
