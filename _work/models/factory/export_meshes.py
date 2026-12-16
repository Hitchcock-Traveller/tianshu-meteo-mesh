"""Deterministically tessellate factory CAD parts into the theme's generated JS block.

No CAD/STEP file or network resource is needed by the browser. Positions are signed
int16 values in 0.1 mm; material indices are uint8. Both use little-endian base64.
"""
from __future__ import annotations

from array import array
import base64
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent
from src.cad_common import MATERIALS
from src.conveyor import conveyor_parts
from src.workpiece_pod import pod_parts
from src.robot_arm import robot_base_parts, robot_fore_parts, robot_gripper_parts, robot_upper_parts
from src.control_cabinet import cabinet_body_parts, control_parts

THEME = ROOT.parent.parent / "themes" / "factory.html"
BEGIN = "// @@CAD_MESH_BEGIN@@"
END = "// @@CAD_MESH_END@@"


def b64(values: array) -> str:
    if sys.byteorder != "little":
        values.byteswap()
    return base64.b64encode(values.tobytes()).decode("ascii")


def tessellate(parts):
    positions = array("h")
    materials = array("B")
    palette = list(MATERIALS)
    triangle_count = 0
    for part in parts:
        verts, tris = part.spec.shape().tessellate(0.8, 0.8)
        material = palette.index(part.material)
        for tri in tris:
            for index in tri:
                v = verts[index]
                positions.extend((round(v.X * 10), round(v.Y * 10), round(v.Z * 10)))
            materials.append(material)
            triangle_count += 1
    if not triangle_count:
        raise ValueError("empty component")
    return {"p": b64(positions), "m": b64(materials)}, triangle_count


def main():
    sources = {
        "conveyor": conveyor_parts(),
        "pod": pod_parts(),
        "robot_base": robot_base_parts(),
        "robot_upper": robot_upper_parts(),
        "robot_fore": robot_fore_parts(),
        "robot_gripper": robot_gripper_parts(),
        "cabinet": control_parts(),
        "cabinet_body": cabinet_body_parts(),
    }
    data = {}
    counts = {}
    for name, parts in sources.items():
        data[name], counts[name] = tessellate(parts)
    block = (
        BEGIN + "\n"
        + "const CAD_PALETTE="
        + json.dumps([MATERIALS[k] for k in MATERIALS], separators=(",", ":"))
        + ";\nconst CAD_DATA="
        + json.dumps(data, separators=(",", ":"))
        + ";\n" + END
    )
    text = THEME.read_text(encoding="utf-8")
    pattern = re.escape(BEGIN) + r".*?" + re.escape(END)
    updated, replacements = re.subn(pattern, lambda _: block, text, count=1, flags=re.S)
    if replacements != 1:
        raise RuntimeError("factory CAD markers missing")
    THEME.write_text(updated, encoding="utf-8", newline="\n")
    manifest = {
        "units": "int16 positions: 0.1 mm; uint8 material per triangle",
        "tessellation": {"linear_mm": 0.8, "angular_rad": 0.8},
        "triangles": counts,
        "total_unique_triangles": sum(counts.values()),
        "theme_utf8_bytes": THEME.stat().st_size,
        "block_utf8_bytes": len(block.encode("utf-8")),
    }
    (ROOT / "mesh-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest))


if __name__ == "__main__":
    main()
