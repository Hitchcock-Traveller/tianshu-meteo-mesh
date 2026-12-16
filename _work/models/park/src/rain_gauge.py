"""Tipping-bucket rain collector with three legs, cylinder, funnel and rim."""
import math
from cad_common import Model, save_model

DIMENSIONS = {
    "units": "mm", "overall_height": 920, "body_radius": 135,
    "funnel_top_radius": 300, "funnel_height": 250, "leg_count": 3,
}


def build() -> Model:
    m = Model()
    m.box((0, 0, 25), (500, 500, 50), "base")
    for i in range(3):
        a = i * 2 * math.pi / 3
        m.cylinder((220 * math.cos(a), 220 * math.sin(a), 50),
                   (120 * math.cos(a), 120 * math.sin(a), 240), 25, "metal")
    m.cylinder((0, 0, 180), (0, 0, 650), 135, "body")
    m.cone((0, 0, 650), (0, 0, 900), 135, 300, "funnel")
    m.cylinder((0, 0, 885), (0, 0, 900), 260, "collector")
    m.torus((0, 0, 900), 300, 20, "trim")
    m.box((0, -145, 430), (110, 35, 150), "trim")
    return m


if __name__ == "__main__":
    save_model("rain_gauge", build())
