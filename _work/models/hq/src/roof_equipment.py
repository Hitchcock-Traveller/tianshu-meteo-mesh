"""HQ roof equipment module: HVAC, tilted solar, dish and 3.58 m antenna.

The shallow closed frustum is a stylized solid dish/radome; its 32 degree tilt is
explicitly represented in both the B-rep and the analytic center-of-mass transform.
"""
from hq_common import box, cylinder, frustum, export_component

FEATURES = [
    box(6000, 3200, 180, 0, 0, 90, 1, "roof equipment curb"),
    box(1500, 1400, 900, -1750, -650, 630, 0, "HVAC unit A"),
    box(1500, 1400, 900, -1750, 950, 630, 0, "HVAC unit B"),
    cylinder(70, 3400, -2650, 1150, 1880, 2, "antenna mast"),
    box(1100, 80, 80, -2650, 1150, 2850, 2, "antenna crossarm lower"),
    box(80, 900, 80, -2650, 1150, 3250, 2, "antenna crossarm upper"),
    cylinder(180, 180, -2650, 1150, 3670, 4, "mast warning cap"),
    cylinder(110, 1000, 2350, 700, 680, 2, "dish pedestal"),
    frustum(680, 130, 240, 2350, 700, 1320, 3, "tilted solid dish", (32, 0, 0)),
    cylinder(55, 650, 2350, 410, 1580, 2, "dish feed stem", (32, 0, 0)),
    box(160, 160, 160, 2350, 145, 1740, 4, "dish feed receiver"),
]
for y in (-650, 950):
    FEATURES.append(cylinder(460, 120, -1750, y, 1140, 5, f"HVAC fan housing {y}"))
    for i in range(5):
        FEATURES.append(box(1100, 55, 65, -1750, y - 710, 390 + i * 130, 5,
                            f"HVAC louver {y} {i}"))
# Two 12-degree solar panels and their explicit support rails.
for x in (200, 1450):
    FEATURES.append(box(1120, 1250, 70, x, -700, 650, 3, f"solar panel {x}", (12, 0, 0)))
    for y in (-1100, -300):
        FEATURES.append(box(80, 100, 460, x, y, 410, 2, f"solar support {x} {y}"))
for y in (-1300, 1300):
    FEATURES.append(box(5600, 90, 120, 0, y, 240, 2, f"equipment guard rail {y}"))

if __name__ == "__main__":
    export_component("roof_equipment", FEATURES)
