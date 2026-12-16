"""Two-link robot, 155 + 135 mm links; zero pose, shoulder pivot Z=68."""
from .cad_common import box, cylinder, export_component


def robot_base_parts():
    p = [
        cylinder(0, 0, 6, 48, 12, "dark"),
        cylinder(0, 0, 37, 30, 50, "orange"),
        cylinder(0, 0, 68, 24, 46, "dark", "Y"),
    ]
    for x in (-34, 34):
        for y in (-34, 34):
            p.append(cylinder(x, y, 16, 4, 8, "metal"))
    for y in (-25, 25):
        p.append(cylinder(0, y, 68, 15, 4, "teal", "Y"))
    return p


def robot_upper_parts():
    return [
        box(77.5, 0, 0, 155, 20, 24, "orange"),
        box(80, -12, 0, 126, 4, 34, "dark"),
        box(80, 12, 0, 126, 4, 34, "dark"),
        cylinder(0, 0, 0, 18, 40, "orange", "Y"),
        cylinder(155, 0, 0, 20, 38, "dark", "Y"),
        cylinder(155, -20.5, 0, 12, 3, "teal", "Y"),
        cylinder(155, 20.5, 0, 12, 3, "teal", "Y"),
    ]


def robot_fore_parts():
    return [
        box(67.5, 0, 0, 135, 16, 20, "teal"),
        box(68, -9.5, 0, 108, 3, 28, "dark"),
        box(68, 9.5, 0, 108, 3, 28, "dark"),
        cylinder(0, 0, 0, 19, 34, "dark", "Y"),
        cylinder(135, 0, 0, 14, 30, "hatch", "Y"),
        cylinder(135, -16.5, 0, 9, 3, "teal", "Y"),
        cylinder(135, 16.5, 0, 9, 3, "teal", "Y"),
    ]


def robot_gripper_parts():
    return [
        box(20, 0, -4, 30, 34, 14, "dark"),
        box(38, -13, -24, 12, 6, 38, "metal"),
        box(38, 13, -24, 12, 6, 38, "metal"),
        box(43, -10, -43, 18, 6, 8, "hatch"),
        box(43, 10, -43, 18, 6, 8, "hatch"),
    ]


def robot_parts():
    p = list(robot_base_parts())
    p += [v.shifted(0, 0, 68) for v in robot_upper_parts()]
    p += [v.shifted(155, 0, 68) for v in robot_fore_parts()]
    p += [v.shifted(290, 0, 68) for v in robot_gripper_parts()]
    return p


if __name__ == "__main__":
    export_component("robot_arm", robot_parts(), yaw=32)
