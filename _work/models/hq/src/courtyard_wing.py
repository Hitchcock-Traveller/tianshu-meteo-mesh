"""HQ courtyard wing: 28.0 m nominal length, 4.0 m body depth, 7.05 m crown.

CAD axes: X along the wing, Y across its depth, Z up; all dimensions are mm.
The component is a compound of closed solids so every visible applied feature is
also represented in the independent primitive-sum expectation.
"""
from hq_common import box, cylinder, export_component

FEATURES = [
    box(28000, 4400, 400, 0, 0, 500, 1, "continuous plinth"),
    box(28000, 4000, 5600, 0, 0, 3500, 0, "main wing body"),
    box(28400, 4400, 350, 0, 0, 6475, 2, "projecting cornice"),
]
for x in (-11500, -7000, -2500, 2500, 7000, 11500):
    FEATURES.append(box(1600, 3400, 300, x, 0, 150, 1, f"recessed support leg {x}"))
for y in (-1910, 1910):
    FEATURES.append(box(28000, 180, 400, 0, y, 6850, 2, f"long parapet {y}"))
for x in (-14110, 14110):
    FEATURES.append(box(180, 4000, 400, x, 0, 6850, 2, f"end parapet {x}"))

# Facade pilasters and continuous floor transoms, both sides.
for y in (-2070, 2070):
    for x in (-12600, -9000, -5400, -1800, 1800, 5400, 9000, 12600):
        FEATURES.append(box(180, 220, 5400, x, y, 3500, 2, f"vertical pilaster {x} {y}"))
    for z in (1050, 2450, 3850, 5250):
        FEATURES.append(box(28000, 90, 90, 0, y, z, 2, f"facade transom {y} {z}"))

# Twenty-four dimensioned glazing cassettes; procedural runtime windows fill the grid.
for side in (-1, 1):
    for row, z in enumerate((2000, 4500)):
        for col in range(6):
            x = -10500 + col * 4200
            FEATURES.append(box(1800, 48, 1400, x, side * 2024, z, 3,
                                f"window cassette s{side} r{row} c{col}"))

# Courtyard-facing entrance (local +Y): door, portico, paired columns and steps.
FEATURES.extend([
    box(1900, 60, 2600, 0, 2030, 2000, 3, "entrance glazed door"),
    box(3800, 1850, 220, 0, 2925, 3410, 2, "entrance canopy"),
    box(2400, 220, 250, 0, 2110, 3150, 2, "entrance lintel"),
])
for x in (-1250, 1250):
    FEATURES.append(cylinder(150, 2500, x, 3350, 1950, 2, f"portico column {x}"))
for i, (depth, height) in enumerate(((700, 150), (650, 300), (600, 450))):
    FEATURES.append(box(4400 - i * 250, depth, height, 0, 3700 - i * 300, height / 2,
                        1, f"entrance step {i + 1}"))

if __name__ == "__main__":
    export_component("courtyard_wing", FEATURES)
