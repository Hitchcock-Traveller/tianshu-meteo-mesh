"""Tessellate park CAD sources into compact inline WebGL mesh data.

Positions are signed int16 in 0.2 mm, triangle indices uint16 and material
indices uint8, all little-endian base64. No browser-side external files/libs.
"""
from __future__ import annotations

from array import array
import base64
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT / "src"))
import stevenson_screen
import wind_tower
import radar_radome
import observation_hut
import rain_gauge

THEME = ROOT.parent.parent / "themes" / "park.html"
BEGIN = "// @@CAD_MESH_BEGIN@@"
END = "// @@CAD_MESH_END@@"
SOURCES = {
    "stevenson_screen": stevenson_screen.build,
    "wind_tower": wind_tower.build,
    "radar_radome": radar_radome.build,
    "observation_hut": observation_hut.build,
    "rain_gauge": rain_gauge.build,
}
# RGB, emissive multiplier, dynamic-rotor flag.
MATERIALS = {
    "feet": (.35, .40, .32, 0, 0), "frame": (.72, .80, .69, 0, 0),
    "louvers": (.90, .94, .82, 0, 0), "trim": (.22, .75, .72, .08, 0),
    "roof": (.52, .66, .57, 0, 0), "base": (.28, .38, .35, 0, 0),
    "metal": (.46, .59, .53, 0, 0), "junction": (.19, .29, .27, 0, 0),
    "rotor": (.75, .86, .73, .05, 1), "vane": (.80, .87, .72, .08, 0),
    "pedestal": (.28, .38, .35, 0, 0), "radome": (.36, .53, .58, .03, 0),
    "seams": (.22, .75, .72, .05, 0), "ladder": (.46, .59, .53, 0, 0),
    "platform": (.12, .24, .22, 0, 0), "walls": (.19, .29, .27, 0, 0),
    "glass": (.20, .65, .72, .18, 0), "solar": (.08, .18, .28, .04, 0),
    "body": (.52, .66, .57, 0, 0), "funnel": (.72, .80, .69, 0, 0),
    "collector": (.08, .15, .16, 0, 0),
}
PALETTE = list(MATERIALS)


def b64(values: array) -> str:
    if sys.byteorder != "little":
        values.byteswap()
    return base64.b64encode(values.tobytes()).decode("ascii")


def tessellate(model) -> tuple[dict, dict]:
    positions = array("h")
    indices = array("H")
    materials = array("B")
    counts = {}
    for material, shapes in model.groups.items():
        shape = shapes[0] if len(shapes) == 1 else model.group_shape(material)
        verts, tris = shape.tessellate(30.0, 0.9)
        offset = len(positions) // 3
        if offset + len(verts) > 65535:
            raise ValueError("uint16 vertex limit exceeded")
        for v in verts:
            # 0.2 mm quantization; CAD->scene conversion happens in addMesh.
            positions.extend((round(v.X * 5), round(v.Y * 5), round(v.Z * 5)))
        material_index = PALETTE.index(material)
        for tri in tris:
            indices.extend((offset + tri[0], offset + tri[1], offset + tri[2]))
            materials.append(material_index)
        counts[material] = len(tris)
    if not indices:
        raise ValueError("empty CAD mesh")
    return {"p": b64(positions), "i": b64(indices), "m": b64(materials)}, {
        "vertices": len(positions) // 3, "triangles": len(indices) // 3, "by_material": counts,
    }


def main() -> None:
    data = {}
    counts = {}
    for name, factory in SOURCES.items():
        data[name], counts[name] = tessellate(factory())
    block = (
        BEGIN + "\nconst CAD_Q=.0002;const CAD_MATERIALS="
        + json.dumps([MATERIALS[k] for k in PALETTE], separators=(",", ":"))
        + ";const CAD_DATA=" + json.dumps(data, separators=(",", ":")) + ";\n" + END
    )
    text = THEME.read_text(encoding="utf-8")
    pattern = re.escape(BEGIN) + r".*?" + re.escape(END)
    updated, replacements = re.subn(pattern, lambda _: block, text, count=1, flags=re.S)
    if replacements != 1:
        raise RuntimeError("park CAD markers missing")
    THEME.write_text(updated, encoding="utf-8", newline="\n")
    manifest = {
        "units": "int16 positions 0.2 mm; uint16 triangle indices; uint8 material/triangle",
        "cad_to_scene": "(X,Z,Y)*0.001 with reversed triangle winding",
        "tessellation": {"linear_mm": 30.0, "angular_rad": 0.9},
        "components": counts,
        "total_vertices": sum(v["vertices"] for v in counts.values()),
        "total_triangles": sum(v["triangles"] for v in counts.values()),
        "theme_utf8_bytes": THEME.stat().st_size,
        "block_utf8_bytes": len(block.encode("utf-8")),
    }
    (ROOT / "mesh-manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(manifest))


if __name__ == "__main__":
    main()
