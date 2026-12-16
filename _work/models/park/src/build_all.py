"""Deterministically rebuild all park STEP files, sidecars and preview PNGs."""
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(ROOT.parent))

from preview_util import render_shape
import stevenson_screen
import wind_tower
import radar_radome
import observation_hut
import rain_gauge
from cad_common import save_model

MODULES = [stevenson_screen, wind_tower, radar_radome, observation_hut, rain_gauge]


def main() -> None:
    snapshots = ROOT / "snapshots"
    snapshots.mkdir(parents=True, exist_ok=True)
    for module in MODULES:
        name = module.__name__
        model = module.build()
        save_model(name, model)
        png = snapshots / f"{name}.png"
        info = render_shape(model.shape(), png, tolerance=2.0)
        print("PREVIEW " + str(info))


if __name__ == "__main__":
    main()
