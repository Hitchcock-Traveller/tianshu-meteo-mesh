"""Central command core: 20 m stepped plaza, pedestal and 7.34 m mast."""
from hq_common import box, cylinder, frustum, export_component

FEATURES = [
    cylinder(10000, 180, 0, 0, 90, 6, "plaza outer step"),
    cylinder(8200, 180, 0, 0, 270, 6, "plaza middle step"),
    cylinder(6400, 180, 0, 0, 450, 6, "plaza inner step"),
    box(4200, 4200, 800, 0, 0, 940, 1, "command podium"),
    cylinder(1800, 500, 0, 0, 1590, 2, "holographic core pedestal"),
    cylinder(320, 4600, 0, 0, 4140, 2, "central command mast"),
    frustum(650, 180, 800, 0, 0, 6940, 3, "faceted command crown"),
]
for z in (2400, 4000, 5600):
    FEATURES.append(cylinder(700, 160, 0, 0, z, 3, f"emissive mast collar {z}"))
# Four radial approaches and their shallow stair treads.
for sign in (-1, 1):
    FEATURES.append(box(1800, 4800, 120, 0, sign * 6900, 600, 2, f"north-south approach {sign}"))
    FEATURES.append(box(4800, 1800, 120, sign * 6900, 0, 600, 2, f"east-west approach {sign}"))
    for i in range(3):
        y = sign * (4700 + i * 320)
        x = sign * (4700 + i * 320)
        FEATURES.append(box(2100, 300, 80 + i * 40, 0, y, (80 + i * 40) / 2 + 540, 6,
                            f"NS stair {sign} {i}"))
        FEATURES.append(box(300, 2100, 80 + i * 40, x, 0, (80 + i * 40) / 2 + 540, 6,
                            f"EW stair {sign} {i}"))
# Four low signal pylons leave the central shards/rings visually unobstructed.
for x, y in ((-3000, -3000), (3000, -3000), (3000, 3000), (-3000, 3000)):
    FEATURES.append(box(420, 420, 1500, x, y, 1290, 0, f"signal pylon {x} {y}"))
    FEATURES.append(box(620, 620, 120, x, y, 2100, 3, f"pylon luminous cap {x} {y}"))

if __name__ == "__main__":
    export_component("command_core", FEATURES)
