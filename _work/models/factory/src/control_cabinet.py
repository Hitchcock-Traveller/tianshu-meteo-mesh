"""100 x 74 x 222 mm control cabinet and three-colour stack beacon."""
from .cad_common import box, cylinder, export_component


def cabinet_body_parts():
    p = [
        box(0, 0, 4, 100, 74, 8, "dark"),
        box(0, 0, 56, 90, 64, 112, "frame"),
        box(0, -33.5, 60, 72, 3, 88, "metal"),
        box(0, -36, 83, 38, 2, 20, "display"),
        box(28, -37, 56, 4, 4, 20, "hatch"),
    ]
    for z in (30, 36, 42, 48, 54):
        p.append(box(0, -36, z, 42, 2, 2, "dark"))
    return p


def beacon_parts():
    return [
        cylinder(0, 0, 143, 4, 62, "metal"),
        cylinder(0, 0, 182, 13, 16, "green"),
        cylinder(0, 0, 198, 13, 16, "amber"),
        cylinder(0, 0, 214, 13, 16, "red"),
    ]


def control_parts():
    return cabinet_body_parts() + beacon_parts()


if __name__ == "__main__":
    export_component("control_cabinet", control_parts(), yaw=35)
