"""Observation hut with real door/window wall openings, eaves, solar and antenna."""
from cad_common import Model, save_model

DIMENSIONS = {
    "units": "mm", "platform": [4600, 2400, 120], "walls": [4200, 2000, 1150],
    "door": [700, 950], "side_window": [800, 500], "roof_overhang": 150,
    "solar_panel": [1200, 800, 45], "antenna_top_z": 2200,
}


def build() -> Model:
    m = Model()
    m.box((0, 0, 60), (4600, 2400, 120), "platform")
    # Rear and closed side walls, base Z=120 and top Z=1270.
    m.box((0, -940, 695), (4200, 120, 1150), "walls")
    m.box((-2040, 0, 695), (120, 2000, 1150), "walls")
    # +Y front wall around a 700 x 950 door opening.
    for x in (-1225, 1225):
        m.box((x, 940, 695), (1750, 120, 1150), "walls")
    m.box((0, 940, 1170), (700, 120, 200), "walls")
    m.box((0, 980, 135), (780, 260, 30), "trim")
    # +X side wall around an 800 (Y) x 500 (Z) window opening.
    for y in (-700, 700):
        m.box((2040, y, 695), (120, 600, 1150), "walls")
    m.box((2040, 0, 335), (120, 800, 430), "walls")
    m.box((2040, 0, 1160), (120, 800, 220), "walls")
    m.box((2045, 0, 800), (25, 760, 460), "glass")
    for y in (-400, 400):
        m.box((2070, y, 800), (35, 35, 540), "trim")
    for z in (550, 1050):
        m.box((2070, 0, z), (35, 835, 35), "trim")
    # Door architrave and handle; the central doorway itself remains open.
    for x in (-375, 375):
        m.box((x, 1010, 595), (45, 35, 990), "trim")
    m.box((0, 1010, 1095), (795, 35, 45), "trim")
    m.box((245, 890, 580), (45, 45, 110), "trim")
    m.box((0, 350, 1400), (4500, 1400, 100), "roof", rot=(12, 0, 0))
    m.box((0, -350, 1400), (4500, 1400, 100), "roof", rot=(-12, 0, 0))
    m.box((0, 0, 1500), (4500, 100, 100), "roof")
    m.box((850, -150, 1600), (1200, 800, 45), "solar", rot=(20, 0, 0))
    m.cylinder((850, -150, 1450), (850, -150, 1580), 35, "metal")
    m.cylinder((-1500, 0, 1480), (-1500, 0, 2200), 28, "metal")
    m.cylinder((-1750, 0, 1950), (-1250, 0, 1950), 18, "metal")
    return m


if __name__ == "__main__":
    save_model("observation_hut", build())
