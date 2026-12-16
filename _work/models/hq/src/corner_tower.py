"""HQ corner tower: 3.6 m plinth, tiered shaft, louvered crown, 18.25 m mast tip."""
from hq_common import box, cylinder, frustum, export_component

FEATURES = [
    box(3600, 3600, 400, 0, 0, 200, 1, "tower plinth"),
    box(3100, 3100, 7600, 0, 0, 4200, 0, "lower shaft 0.4-8.0m"),
    box(3400, 3400, 300, 0, 0, 8150, 2, "first setback belt"),
    box(2600, 2600, 4200, 0, 0, 10400, 0, "middle shaft 8.3-12.5m"),
    box(3000, 3000, 300, 0, 0, 12650, 2, "second setback belt"),
    box(2200, 2200, 1600, 0, 0, 13600, 0, "crown core 12.8-14.4m"),
    cylinder(1400, 250, 0, 0, 14525, 2, "beacon platform"),
    cylinder(280, 300, 0, 0, 14800, 4, "amber beacon lens"),
    frustum(450, 80, 1200, 0, 0, 15550, 2, "tapered spire"),
    cylinder(90, 2200, 0, 0, 17150, 2, "antenna mast"),
    box(1500, 100, 100, 0, 0, 16900, 2, "lower antenna crossarm"),
    box(100, 1200, 100, 0, 0, 17700, 2, "upper antenna crossarm"),
]

# Applied vertical fins and glazing strips articulate all four shaft faces.
for side in (-1, 1):
    for offset in (-1050, 0, 1050):
        FEATURES.append(box(120, 170, 7300, offset, side * 1600, 4200, 2,
                            f"lower pilaster x{offset} y{side}"))
        FEATURES.append(box(170, 120, 7300, side * 1600, offset, 4200, 2,
                            f"lower pilaster x{side} y{offset}"))
    for z in (1800, 3400, 5000, 6600):
        FEATURES.append(box(2500, 50, 700, 0, side * 1575, z, 3,
                            f"lower glazing y{side} z{z}"))
        FEATURES.append(box(50, 2500, 700, side * 1575, 0, z, 3,
                            f"lower glazing x{side} z{z}"))
    for offset in (-750, 0, 750):
        FEATURES.append(box(110, 150, 3900, offset, side * 1350, 10400, 2,
                            f"middle pilaster x{offset} y{side}"))
        FEATURES.append(box(150, 110, 3900, side * 1350, offset, 10400, 2,
                            f"middle pilaster x{side} y{offset}"))

# Crown louvers are individual closed slats rather than a normal-map illusion.
for side in (-1, 1):
    for z in (13100, 13450, 13800, 14150):
        FEATURES.append(box(2050, 100, 130, 0, side * 1140, z, 5,
                            f"crown louver y{side} z{z}"))
        FEATURES.append(box(100, 2050, 130, side * 1140, 0, z, 5,
                            f"crown louver x{side} z{z}"))

if __name__ == "__main__":
    export_component("corner_tower", FEATURES)
