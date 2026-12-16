"""Deterministically tessellate HQ CAD features into the theme's generated JS block.

Wire format per vertex (little endian, 8 bytes): three int16 positions in scene
milli-units, one uint8 quantized outward-normal code, one uint8 material id.
Indices are uint16. Base64 is the only transport encoding; no runtime dependency.
"""
from __future__ import annotations

import base64
import hashlib
import json
import math
import re
import struct
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "src"))
import courtyard_wing, corner_tower, command_core, roof_equipment  # type: ignore[import-not-found]  # noqa: E402

MODULES = {
    "wing": courtyard_wing.FEATURES,
    "tower": corner_tower.FEATURES,
    "core": command_core.FEATURES,
    "roof": roof_equipment.FEATURES,
}


def normal_code(n: tuple[float, float, float]) -> int:
    """24 azimuths x horizontal/positive/negative slope, plus exact up/down."""
    x, y, z = n
    if z > 0.92:
        return 72
    if z < -0.92:
        return 73
    sector = round(math.atan2(y, x) / (2.0 * math.pi) * 24.0) % 24
    band = 1 if z > 0.2 else 2 if z < -0.2 else 0
    return band * 24 + sector


def encode(features) -> dict[str, object]:
    vertices = bytearray()
    indices: list[int] = []
    lookup: dict[tuple[int, ...], int] = {}
    for feature in features:
        verts, tris = feature.make_shape().tessellate(1.0, 0.35)
        points = [(v.X * 0.001, v.Z * 0.001, v.Y * 0.001) for v in verts]
        for a, b, c in tris:
            # X,Z,Y axis exchange is a reflection: reverse winding to stay outward.
            pa, pb, pc = points[a], points[c], points[b]
            ux, uy, uz = (pb[i] - pa[i] for i in range(3))
            vx, vy, vz = (pc[i] - pa[i] for i in range(3))
            normal = (uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx)
            length = math.sqrt(sum(v * v for v in normal))
            if length < 1e-12:
                continue
            normal_id = normal_code(tuple(v / length for v in normal))
            tri = []
            for point in (pa, pb, pc):
                q = tuple(round(max(-32.767, min(32.767, v)) * 1000) for v in point)
                key = (*q, normal_id, feature.material)
                index = lookup.get(key)
                if index is None:
                    index = len(lookup)
                    lookup[key] = index
                    vertices.extend(struct.pack("<hhhBB", *q, normal_id, feature.material))
                tri.append(index)
            indices.extend(tri)
    if len(lookup) > 65535:
        raise ValueError("uint16 index budget exceeded")
    return {
        "n": len(lookup),
        "v": base64.b64encode(vertices).decode("ascii"),
        "i": base64.b64encode(struct.pack("<" + "H" * len(indices), *indices)).decode("ascii"),
        "triangles": len(indices) // 3,
    }


def main() -> None:
    meshes = {name: encode(features) for name, features in MODULES.items()}
    lines = ["// @@CAD_MESH_BEGIN@@", "const HQ_CAD_MESHES={"]
    for name, mesh in meshes.items():
        lines.append(f'{name}:{{n:{mesh["n"]},v:"{mesh["v"]}",i:"{mesh["i"]}"}},')
    lines.append("};")
    lines.append("// @@CAD_MESH_END@@")
    block = "\n".join(lines)
    theme = ROOT.parents[1] / "themes" / "hq.html"
    source = theme.read_text(encoding="utf-8")
    pattern = re.compile(r"// @@CAD_MESH_BEGIN@@[\s\S]*?// @@CAD_MESH_END@@")
    if len(pattern.findall(source)) != 1:
        raise RuntimeError("hq.html must contain exactly one CAD mesh marker pair")
    theme.write_text(pattern.sub(lambda _: block, source), encoding="utf-8", newline="\n")
    summary = {
        "block_utf8_bytes": len(block.encode("utf-8")),
        "block_sha256": hashlib.sha256(block.encode("utf-8")).hexdigest(),
        "meshes": {name: {"vertices": m["n"], "triangles": m["triangles"]} for name, m in meshes.items()},
    }
    (ROOT / "mesh-manifest.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
