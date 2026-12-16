"""1300 x 250 x 119 mm conveyor module; floor datum Z=0, travel +X."""
from .cad_common import box, cylinder, export_component


def conveyor_parts():
    p = [
        box(0, -62.5, 40, 1300, 10, 20, "rail"),
        box(0, 62.5, 40, 1300, 10, 20, "rail"),
        box(0, 0, 43, 1240, 104, 6, "belt"),
        cylinder(-620, 0, 43, 5, 110, "metal", "Y"),
        cylinder(620, 0, 43, 5, 110, "metal", "Y"),
        box(400, 92, 25, 90, 55, 50, "motor"),
        cylinder(400, 58, 43, 24, 24, "orange", "Y"),
    ]
    for x in range(-560, 561, 80):
        p.append(cylinder(x, 0, 42.5, 3, 104, "metal", "Y"))
    for x in (-480, 480):
        for y in (-50, 50):
            p.append(box(x, y, 22, 16, 16, 36, "frame"))
            p.append(box(x, y, 2, 50, 34, 4, "metal"))
    return p


if __name__ == "__main__":
    export_component("conveyor", conveyor_parts(), yaw=28)
