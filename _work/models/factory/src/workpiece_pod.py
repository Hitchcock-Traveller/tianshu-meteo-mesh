"""64 x 58 x 56 mm bevelled data pod; base datum Z=0, connector +Z."""
from .cad_common import bevel_box, box, cylinder, export_component


def pod_parts():
    p = [
        bevel_box(0, 0, 21, 64, 58, 42, 6, "pod"),
        box(0, 0, 45, 26, 24, 6, "hatch"),
        cylinder(14, 0, 52, 6, 8, "metal"),
        box(33, 0, 22, 2, 34, 5, "signal"),
    ]
    for x in (-23, 23):
        for y in (-20, 20):
            p.append(cylinder(x, y, 44, 2.2, 4, "metal"))
    for y in (-20, -10, 0, 10, 20):
        p.append(box(-33, y, 22, 3, 4, 24, "dark"))
    return p


if __name__ == "__main__":
    export_component("workpiece_pod", pod_parts(), yaw=38)
