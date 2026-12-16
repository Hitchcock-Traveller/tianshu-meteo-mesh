"""Stepped radar pedestal, solid hemisphere radome, ribs, base ring and ladder."""
import math
from cad_common import Model, save_model

DIMENSIONS = {
    "units": "mm", "radome_radius": 1050, "radome_base_z": 780,
    "pedestal": [[820, 450], [700, 330]], "horizontal_rib_offsets": [250, 500, 750],
    "vertical_seams": 4, "ladder_width": 500,
}


def build() -> Model:
    m = Model()
    m.cylinder((0, 0, 0), (0, 0, 450), 820, "pedestal")
    m.cylinder((0, 0, 450), (0, 0, 780), 700, "pedestal")
    m.hemisphere((0, 0, 780), 1050, "radome")
    m.torus((0, 0, 780), 1080, 45, "trim")
    for offset in (250, 500, 750):
        major = math.sqrt(1050 ** 2 - offset ** 2) + 8
        m.torus((0, 0, 780 + offset), major, 12, "seams")
    for j in range(4):
        phi = j * math.pi / 2
        for k in range(5):
            t0 = 0.12 + k * 0.265
            t1 = t0 + 0.265
            def point(t):
                radial = 1062 * math.sin(t)
                return (radial * math.cos(phi), radial * math.sin(phi), 780 + 1062 * math.cos(t))
            m.cylinder(point(t0), point(t1), 10, "seams")
    for y in (-250, 250):
        m.cylinder((-1180, y, 40), (-1180, y, 1040), 25, "ladder")
    for z in range(150, 1000, 140):
        m.cylinder((-1180, -250, z), (-1180, 250, z), 22, "ladder")
    return m


if __name__ == "__main__":
    save_model("radar_radome", build())
