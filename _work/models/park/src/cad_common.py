"""Primitive builders with independent closed-form mass properties.

Every expectation is accumulated from the explicit dimension arguments using
textbook formulas. No expectation is read back from an OpenCascade/build123d
shape. CAD axes are X/Y horizontal and +Z up, with millimetres throughout.
"""
from __future__ import annotations

import json
import math
from pathlib import Path

import build123d as bd
from build123d.topology import Shape


class Model:
    def __init__(self) -> None:
        self.groups: dict[str, list[Shape]] = {}
        self.volume = 0.0
        self.area = 0.0
        self.moment = [0.0, 0.0, 0.0]

    def _add(self, shape: Shape, material: str, volume: float, area: float, com) -> None:
        self.groups.setdefault(material, []).append(shape)
        self.volume += volume
        self.area += area
        for k in range(3):
            self.moment[k] += volume * com[k]

    @staticmethod
    def _rotate(shape: Shape, rot) -> Shape:
        if rot:
            for axis, angle in zip((bd.Axis.X, bd.Axis.Y, bd.Axis.Z), rot):
                if angle:
                    shape = shape.rotate(axis, angle)
        return shape

    def box(self, center, dims, material: str, rot=None) -> None:
        x, y, z = center
        sx, sy, sz = dims
        shape = bd.Box(sx, sy, sz)
        shape = self._rotate(shape, rot).translate((x, y, z))
        volume = sx * sy * sz
        area = 2.0 * (sx * sy + sx * sz + sy * sz)
        self._add(shape, material, volume, area, center)

    def cylinder(self, start, end, radius: float, material: str) -> None:
        delta = [end[k] - start[k] for k in range(3)]
        length = math.sqrt(sum(v * v for v in delta))
        direction = bd.Vector(*[v / length for v in delta])
        plane = bd.Plane(origin=bd.Vector(*start), z_dir=direction)
        shape = bd.Solid.make_cylinder(radius, length, plane=plane)
        volume = math.pi * radius * radius * length
        area = 2.0 * math.pi * radius * length + 2.0 * math.pi * radius * radius
        com = [(start[k] + end[k]) * 0.5 for k in range(3)]
        self._add(shape, material, volume, area, com)

    def cone(self, start, end, base_radius: float, top_radius: float, material: str) -> None:
        delta = [end[k] - start[k] for k in range(3)]
        length = math.sqrt(sum(v * v for v in delta))
        unit = [v / length for v in delta]
        plane = bd.Plane(origin=bd.Vector(*start), z_dir=bd.Vector(*unit))
        shape = bd.Solid.make_cone(base_radius, top_radius, length, plane=plane)
        r1, r2, h = base_radius, top_radius, length
        q = r1 * r1 + r1 * r2 + r2 * r2
        volume = math.pi * h * q / 3.0
        slant = math.sqrt(h * h + (r1 - r2) ** 2)
        area = math.pi * (r1 + r2) * slant + math.pi * (r1 * r1 + r2 * r2)
        axial = h * (r1 * r1 + 2.0 * r1 * r2 + 3.0 * r2 * r2) / (4.0 * q)
        com = [start[k] + unit[k] * axial for k in range(3)]
        self._add(shape, material, volume, area, com)

    def sphere(self, center, radius: float, material: str) -> None:
        shape = bd.Sphere(radius).translate(center)
        volume = 4.0 * math.pi * radius ** 3 / 3.0
        area = 4.0 * math.pi * radius ** 2
        self._add(shape, material, volume, area, center)

    def hemisphere(self, base_center, radius: float, material: str) -> None:
        # Solid upper hemisphere: curved surface plus its circular base.
        shape = bd.Solid.make_sphere(radius, angle1=0, angle2=90).translate(base_center)
        volume = 2.0 * math.pi * radius ** 3 / 3.0
        area = 3.0 * math.pi * radius ** 2
        com = [base_center[0], base_center[1], base_center[2] + 3.0 * radius / 8.0]
        self._add(shape, material, volume, area, com)

    def torus(self, center, major_radius: float, minor_radius: float, material: str, rot=None) -> None:
        shape = bd.Torus(major_radius, minor_radius)
        shape = self._rotate(shape, rot).translate(center)
        volume = 2.0 * math.pi ** 2 * major_radius * minor_radius ** 2
        area = 4.0 * math.pi ** 2 * major_radius * minor_radius
        self._add(shape, material, volume, area, center)

    def shape(self) -> bd.Compound:
        return bd.Compound(children=[s for shapes in self.groups.values() for s in shapes])

    def group_shape(self, material: str) -> Shape:
        shapes = self.groups[material]
        return shapes[0] if len(shapes) == 1 else bd.Compound(children=shapes)

    def expectation(self) -> dict:
        return {
            "volume_mm3": round(self.volume, 6),
            "area_mm2": round(self.area, 6),
            "com": [round(v / self.volume, 6) for v in self.moment],
        }


def save_model(name: str, model: Model) -> dict:
    root = Path(__file__).resolve().parents[1]
    step_dir = root / "STEP"
    step_dir.mkdir(parents=True, exist_ok=True)
    step = step_dir / f"{name}.step"
    bd.export_step(model.shape(), str(step))
    expectation = model.expectation()
    sidecar = step_dir / f"{name}.step.expect.json"
    sidecar.write_text(json.dumps(expectation, indent=2) + "\n", encoding="utf-8")
    result = {
        "name": name,
        "step": str(step),
        "sidecar": str(sidecar),
        "expectation": expectation,
        "solids": len(model.shape().solids()),
        "materials": {k: len(v) for k, v in model.groups.items()},
    }
    print("MODEL_BUILT " + json.dumps(result, ensure_ascii=False))
    return result
