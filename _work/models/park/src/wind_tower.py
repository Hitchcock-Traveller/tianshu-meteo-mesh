"""Wind tower with tripod, mast, live-rotor material group, vane and junction box."""
import math
from cad_common import Model, save_model

DIMENSIONS = {
    "units": "mm", "mast_height": 3850, "mast_radius": 70,
    "rotor_z": 3700, "rotor_radius": 650, "cup_radius": 160,
    "vane_z": 4100, "overall_height": 4200,
}


def build() -> Model:
    m = Model()
    m.box((0, 0, 40), (1000, 1000, 80), "base")
    for i in range(3):
        a = i * 2 * math.pi / 3
        m.cylinder((600 * math.cos(a), 600 * math.sin(a), 80),
                   (170 * math.cos(a), 170 * math.sin(a), 900), 45, "metal")
    m.cylinder((0, 0, 80), (0, 0, 3850), 70, "metal")
    m.box((0, -155, 1500), (300, 250, 380), "junction")
    m.box((0, -290, 1500), (180, 25, 90), "trim")
    # Only this material group rotates at runtime; its pivot is (0, 3700, 0).
    for i in range(3):
        a = i * 2 * math.pi / 3
        end = (650 * math.cos(a), 650 * math.sin(a), 3700)
        m.cylinder((0, 0, 3700), end, 35, "rotor")
        m.sphere(end, 160, "rotor")
    m.sphere((0, 0, 3700), 105, "rotor")
    m.cylinder((0, 0, 3850), (0, 0, 4200), 35, "metal")
    m.cylinder((-700, 0, 4100), (600, 0, 4100), 28, "vane")
    m.box((-550, 0, 4100), (300, 35, 280), "vane")
    m.cone((550, 0, 4100), (800, 0, 4100), 140, 0, "vane")
    return m


if __name__ == "__main__":
    save_model("wind_tower", build())
