# Park component CAD notes

## Units, coordinates and runtime mapping

- Every source model is authored in **millimetres**, with `+Z` up and the local origin at the centre of the ground-contact plane. These are deliberately enlarged miniature-display instruments, not claims about full-size instrument standards.
- Runtime conversion is exactly `scene = (CAD_X, CAD_Z, CAD_Y) * 0.001`; thus 1000 mm becomes one scene unit and CAD up becomes scene `+Y`.
- Scene placements: Stevenson screen `(-3,0,1.8)`, wind tower `(3,0,2.3)`, radar radome `(3,0,-2.2)`, observation hut `(0,0,1.1)`, rain gauge `(-4.8,0,-0.6)`.
- The wind-tower `rotor` material is the only moving CAD group. It rotates about scene Y at local pivot `(0,3.7,0)`; its angular speed remains driven by live `current.wind` in the theme.
- `src/cad_common.py` accumulates volume, surface area and volume-weighted centre of mass from explicit primitive dimensions. It never reads a CAD mass property to create an expectation. Each component is a compound of closed solids; touching/overlapping mechanical joints are represented as separate closed solids, so the analytic totals and the delivery gate both sum the same solids.

## Dimension table

| Component | Principal authored dimensions (mm) | Detail / assumption |
|---|---|---|
| `stevenson_screen` | body frame 1150×900×600; legs 600 high; feet 220×180×70; roof slabs 1450×800×60 at ±18° | Seven 65-high louver slats on each of four sides, four corner posts, floor/top frames, centre door seam, latch and overhanging pitched roof. |
| `wind_tower` | base 1000×1000×80; mast R70, Z80…3850; rotor Z3700, arm radius 650; cup envelope R160; vane Z4100; antenna top Z4200 | Three tripod struts, three rotor arms/cups, junction box and vane arrow/tail. Cups are closed spherical display envelopes rather than thin spun-metal shells. |
| `radar_radome` | solid hemisphere R1050, base Z780; pedestal R820×450 plus R700×330; base ring R1080/r45 | Three latitude ribs, four segmented meridian seams and an external ladder. Radome is a solid display solid, not a hollow structural laminate. |
| `observation_hut` | platform 4600×2400×120; walls 4200×2000×1150; front door opening 700×950; side window opening 800×500; roof slabs 4500×1400×100 at ±12° | Wall segments create actual door/window voids without boolean cuts. Includes glazing, frames, threshold, eaves, 1200×800×45 solar panel and antenna to Z2200. |
| `rain_gauge` | overall Z920; body R135, Z180…650; funnel Z650…900 from R135 to R300; rim R300/r20 | Three splayed legs, base, collector body, funnel, dark collector disk, rim and access latch. The collector is a closed visual solid, not a hollow calibrated vessel. |

## Independent closed-form expectations

The sidecars use these formulas, applied to the dimensions above and summed per solid:

- Box: `V=xyz`, `A=2(xy+xz+yz)`, COM at its authored centre; rotation does not change volume/area.
- Cylinder between two points: `V=πr²L`, `A=2πrL+2πr²`, COM at the segment midpoint.
- Truncated cone: `V=πh(r1²+r1r2+r2²)/3`, `A=π(r1+r2)sqrt(h²+(r1-r2)²)+π(r1²+r2²)`; COM is computed from the linearly varying radius.
- Sphere: `V=4πr³/3`, `A=4πr²`.
- Solid upper hemisphere: `V=2πr³/3`, `A=3πr²` (curved surface plus base), COM `3r/8` above its base.
- Torus: `V=2π²Rr²`, `A=4π²Rr`, COM at its centre.

Sidecars are `STEP/<component>.step.expect.json`. Gate reports are `GATE/<component>.gate.json`; all five were run with explicit `--expect-volume-mm3 --expect-area-mm2 --expect-com --require-closed --json-out` and passed. Preview images are `snapshots/<component>.png`; all five were rendered and visually reviewed for roof/louver readability, mast/rotor/vane structure, radome seams/ladder, hut openings and rain-gauge silhouette.

## Rebuild

```powershell
python _work/models/park/src/build_all.py
python _work/models/park/export_meshes.py
```

The browser never loads STEP files. `export_meshes.py` deterministically tessellates the same source shapes, converts axes/scale, quantizes positions and indices, and updates only the marked generated block in `_work/themes/park.html`.
