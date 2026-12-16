"""Stevenson screen: feet, four legs, framed louvered body, door and pitched roof."""
from cad_common import Model, save_model

DIMENSIONS = {
    "units": "mm", "body": [1150, 900, 600], "leg_height": 600,
    "louver_count_per_side": 7, "roof_plan": [1450, 1600], "roof_pitch_deg": 18,
}


def build() -> Model:
    m = Model()
    for x in (-475, 475):
        for y in (-375, 375):
            m.box((x, y, 35), (220, 180, 70), "feet")
            m.box((x, y, 350), (80, 80, 600), "frame")
    m.box((0, 0, 650), (1150, 900, 60), "frame")
    for x in (-525, 525):
        for y in (-425, 425):
            m.box((x, y, 955), (70, 70, 610), "frame")
    for i in range(7):
        z = 715 + i * 75
        for y in (-435, 435):
            m.box((0, y, z), (1050, 45, 65), "louvers", rot=(20, 0, 0))
        for x in (-535, 535):
            m.box((x, 0, z), (45, 800, 65), "louvers", rot=(0, -20, 0))
    # Door centre seam and latch on the +Y face.
    m.box((0, 468, 955), (20, 20, 570), "trim")
    m.box((125, 490, 955), (55, 40, 120), "trim")
    m.box((0, 0, 1265), (1190, 940, 50), "frame")
    m.box((0, 350, 1370), (1450, 800, 60), "roof", rot=(18, 0, 0))
    m.box((0, -350, 1370), (1450, 800, 60), "roof", rot=(-18, 0, 0))
    m.box((0, 0, 1450), (1450, 90, 90), "roof")
    return m


if __name__ == "__main__":
    save_model("stevenson_screen", build())
