# MOMUS adversarial final review — 2026-12-16

- Reviewer: Kimi, adversarial release review of lead-integrated/deepseek-orchestrated deliverables
- modelID: `kimi-coding/k3.1-pro`
- Verdict: **SHIP**
- Blocking findings: **0 BLOCKER / 0 MAJOR**; remaining findings are MINOR evidence-scope or polish items.
- Open items: post-deployment HTTP/browser smoke; real-GPU performance remains unmeasured; Oracle review is still provisional and must not be represented as completed.
- Conditions: deploy exactly the reviewed `index.html` SHA-256 below; after push, check the Pages URL at 1920×1080 and 1600×900 with console/network inspection. Do not claim real-GPU FPS, every possible viewport, or universal freedom from intentional ellipsis based on this pack.

## Reviewed inputs — measured SHA-256

Paths are relative to `.\` unless absolute.

```text
index.html  758982 bytes  33d23a6a9007830be7437830573ed1e79a862942863528f3f7a65c0e3c2fa8f9
_work/verify/FINAL-QA-20261216.md  26e85ba80fb0a763684452103588e136f91a26110058ddde8b1bf684e9043e21
_work/verify/LAYOUT-QA-20261216.md  c8d060281bab96ce1bdb5f0f26f6e1628a65cc35f01a8a4165393c223cbc1cfb
_work/verify/FACTORY-CAD-20261216.md  42bfea4c451666fe474466046eb1fbe621f38c44ae68626a3b7c5cfb2fbc46bc
_work/verify/PARK-CAD-20261216.md  d44bf9acdbf0beadda41837ddbeac76b278252065a8e6a37a707751340c029e0
_work/verify/HQ-CAD-20261216.md  0d2e71c2af0d246d3b8270f53d7049065c8605fce0dc0828e9aae8d36ec111c9
_work/verify/layout-summary.json  43828bee0e0e110a5a6f2d1bec5d3c6e381cc625e0791ee83504c7b4f2716d32
_work/verify/layout-capture-results.json  8eb0b318c2a18ffbf441ae51b3ff0430c9e3f1ac8555c490c417493e3a1b03ec
_work/verify/hq-cad-check.json  bbc5ccb34d6eaafa05e2e2ae00744d139f532fe6ba3960b108d2ff590b33bc27
_work/verify/round-2-summary.json  2ca1cf4d0bd812da9e0c69c662c89aa17f9b1a49a387cd1db40b81bef8551acb
_work/verify/REPORT.md  6b6841e733f7aecbc5d72842471b3ffdedc114db98b77e3cccd63de20c492c76
_work/verify/layout-audit.mjs  4ee0c093a3ce6cbec79207cfd320aaa60e75c2ee80a9506740696021b1aae9f0
_work/verify/ORACLE-REVIEW-20261216.md  6db83cd5162cc938e4c8be4beef5f55f7d4a5a305634dd417c238ca4f02e1bea
_work/assemble.mjs  fc8dfbbdcff83c4097a4400f8ea74a58964e0ed9b792b3c760ba5003b70f75a5
README.md  8c01bc998d5ec05fa1599dcff84ecd4f0f00d97c8250de4f19a1fbab1758372e
_work/shots2/layout-ops-1920.png  78153b93d66f822c4f3dceb1bcc7601e31a47f3c3867e853b2c8507a2afa64c0
_work/shots2/layout-ops-1680.png  b0bc982570fb6383bc5ee665d26fdd5348f52921fca8f8039a9b64382a70b3e1
_work/shots2/layout-ops-1600.png  8a279e4589c4f0b8281ff1df08db105cf14ef2ee37c2bb927691ceb4b29164b3
_work/shots2/cad-factory-1920.png  c4e5ee02fc35302c223c4fe3a59c35a6952257cf95d578931d79bbca9a78d3be
_work/shots2/cad-park-1920.png  2bbea72e58433b8157b159007e70af06db0ea5cc69bb0f39f834eed0a5dfa429
_work/shots2/cad-hq-1920.png  6a6894afe2a1b1f056863bffa3e69adce5745339e5a31354ab381ec38a3d4f40
_work/shots2/cad-factory-1600.png  8144f466fd131710a4bcd615959b6854520dbdff9ca05e0b4e331a25d3305932
_work/shots2/cad-park-1600.png  0cd23791ccda920fce437a1b7d774c62fa2ba33038cf4fa8c02e570ed3dab4a9
_work/shots2/cad-hq-1600.png  f378c2f5ce85fa43e563b46e2cbc1e64c9876606085a84390fb7ebe2329a0096
_work/shots/ops.png  3e7b59fb3dfd2454b6dd1fc0d15b7fcc76013a337c172df5fb6fd20626b2ef46
_work/shots/factory.png  70fc83d8a52ca2b2d07cd7dcbb04579a1cdda4d2157925ca78615a0364a0178a
_work/shots/park.png  59ba5611280fd94bb004071e9d02855860d6d8f519543d9ec525195f0082cd46
_work/shots/hq.png  58ba7711763ddc5ba0ba0c4a5c8fee348e2d8893ca39979439995f627c781f6e
_work/shots/paper.png  ef1fc77ac3699f1b0d47eaba4d59c6bd467faf1647c5c483a217b72eea3aaafd
_work/shots/spider.png  e11f7ff3bba97b4a4df7026cc4f329034000ab6b42ae5b1fca9db8081300a232
_work/shots/neural.png  2abc07bed9aa27969ca8b4892cd86e5705a25f6ffd570ae3af95aaf359de1e3d
_work/shots/forge.png  fec0d39f8dc1cbdd4b6ed8501c56bc48ee5a5d5433f9673ad099c1ce756a2238
_work/shots/loom.png  e0c6a6a7b1074a63996c649d155f33bddc4aef04669daa1d50a2d6ebfa1ec23a
_work/shots/ion.png  379c6f1806f5a8b0d725e942b2504c8c492615bb7ae5cb31ed628df8d36b2440
```

## Requirement 1 — themes 4/8/9 precise component-level single-object modeling

**Satisfied for the requested visual/component-modeling scope.**

- Final `index.html` contains the actual inline CAD blocks and mount paths: factory at lines 1394–1400, park at 2940–2952 and 3031–3142, HQ at 3688–3729; theme registration names are correct at 4733–4738.
- Thirteen actual gate JSON files—not merely report prose—were found across factory/park/HQ. Every one reports `overall=PASS`, `valid=true`; solid counts match the reports. Thirteen corresponding production `.step.expect.json` sidecars exist (the fourteenth glob hit is an unrelated smoke box).
- Visible renders support the claim: factory shows separate conveyors, pods, articulated arms and cabinets; park shows the louvered screen, wind tower/rotor, radome, hut and rain gauge; HQ shows four courtyard wings, towers, central core and roof equipment.
- The models remain compounds of closed solids, not boolean-fused manufacturing parts. That is acceptable here because the request is component-level visual modeling, not a watertight single-solid manufacturing deliverable. Browser meshes are disclosed visual LODs of the STEP geometry.
- HQ uses a close, partially cropped cinematic camera composition rather than a full-building overview. The courtyard and component detail remain visible and zoom/orbit controls exist; this is not an overlap defect.

## Requirement 2 — theme 0 must remove eerie green and become clearer

**Satisfied.**

- `layout-ops-1920.png`, `layout-ops-1680.png`, `layout-ops-1600.png`, and final `shots/ops.png` visibly use navy/blue-gray surfaces with ice-blue primary information, amber warnings and coral errors. The former green terminal field is gone.
- Text hierarchy, grid labels, KPI values, logs, axes and footer are materially clearer. The previously painted-over waterfall footer is visible in the 1600 capture.
- `layout-capture-results.json:49-99` records contrast ratios from 5.97:1 to 17.04:1 and `greenDominantColors=[]`.
- The green `● 真实数据 LIVE` badge remains in the shared shell. It is visibly global on every theme and is not part of the OPS internal palette; I accept the disclosed interpretation. If the user intended absolutely no green pixel anywhere on OPS, that broader wording would need a separate global-shell change.

## Requirement 3 — OPS/LIVE collision and other overlap/incomplete display

**Satisfied for the evidenced target sizes; no remaining blocking overlap found.**

- The OPS button and LIVE region have clear visual separation in all three OPS layout screenshots. `layout-summary.json` records zero clipped/under-right/text-clipped buttons at all six viewports.
- The corrected OPS canvas code is present at `index.html:4117-4135`; waterfall height is capped from the waveform position rather than the old fixed fraction.
- `layout-capture-results.json:16-46` gives footer clearance 27.54/22.44/19.00 px and last-row clearance 55.86/50.12/42.11 px at 1920/1680/1600, all passing.
- `layout-summary.json:347-443` records empty clip/panelIssue/overlap arrays for factory, park and HQ at every audited viewport, including 1366×768 and 1280×720.
- I visually inspected all ten final 1920×1080 `shots/<theme>.png` files. None shows an obvious panel-on-panel collision or viewport truncation. Long Spider warning text is intentionally ellipsized; Forge has a few awkward narrow-card wraps. Neither hides controls or makes a region unreachable.
- Short-height panels use internal scrolling. Reachable scrolling is not the prohibited “cannot fully display” case; hidden, unreachable clipping would be.

## Q1 — actual user-visible result

The three explicit requests are visible in the assembled result, not merely asserted in reports. No release-blocking gap remains. Residual visual awkwardness is limited to cinematic model cropping, intentional text ellipsis/wrapping, and transient toast placement described below.

## Q2 — evidence consistency and trustworthiness

**Substantially trustworthy; no material fabricated result found, with scoped caveats.**

- Final size is exactly 758,982 bytes and its measured hash is recorded above. Round 2 raw JSON reports 14/14 PASS, exit 0, zero console errors/warnings/page errors (`round-2-summary.json:5-27`). `REPORT.md:13-20` records both clean rounds. I directly parsed round 2; round 1 was cross-checked through the final reports rather than separately parsing its raw summary.
- The final screenshots postdate the final HTML modification (11:37) and were captured around 11:41–11:42. They are not the stale December 15 images.
- The “5,547 lines” number is the assembler’s `out.split('\n').length` (`assemble.mjs:22-24`), which includes the trailing empty field. A line reader reports 5,546 logical/content lines. This is a terminology discrepancy, not a different artifact or evidence of fabrication.
- Older CAD-specific evidence is not universally final-build evidence: `hq-cad-check.json:4` says `indexBytes=758645`. Later final verification and final screenshots cover the integrated 758,982-byte file, so this does not invalidate the release, but the older JSON must not be cited alone as final-build proof.
- `ORACLE-REVIEW-20261216.md:3-14,30-54` is explicitly provisional/unchecked. It supplies zero independent corroboration until completed. This Momus review does not rely on it.

## Q3 — acceptability of remaining caveats

- **Scrollable/stacked short-height panels: acceptable.** Content remains reachable; the layout summary specifically clears hidden clipping and overlap.
- **SwiftShader FPS/auto-downgrade: acceptable for SHIP.** It is a software-renderer measurement, not a hardware promise. Final round-2 values are above the suite threshold; true GPU performance remains open.
- **Shared green LIVE badge: acceptable.** It is shell-level status UI, not the removed OPS palette.
- **Compound STEP solids and visual LOD meshes: acceptable.** They match the visualization deliverable and are disclosed.
- **Missing HTML/TS/Biome LSP: acceptable.** Browser execution, syntax checks, runtime gates and CAD gates provide relevant evidence; LSP absence is not a user-visible defect.
- **Transient toasts: acceptable but worth polishing.** Captures such as `cad-park-1600.png` and `cad-hq-1920.png` show downgrade toasts crossing the bottom help/ticker strip. `index.html:5286-5299` dismisses them after 2.6 s plus fade; final `shots/park.png` and `shots/hq.png` are clean. They do not permanently hide or disable content, so they do not cross my blocking bar.

## Findings

### BLOCKER

None.

### MAJOR

None.

### MINOR

1. **M1 — Layout success is not a universal all-theme/all-content proof.** `layout-audit.mjs:7-15` visits ten themes/six viewports, but `:8,203-209` makes only four “owned” themes fail the summary and only at 1600/1440. The selector table at `:104-113` has no neural/loom panel selectors. Factory/park/HQ are separately clean in `layout-summary.json`, and the requested OPS/topbar defects have direct evidence, so this does not block this release. Future audits should gate every theme and add missing selectors.
2. **M2 — Older CAD metadata is stale relative to final integration.** `hq-cad-check.json:4` identifies the 758,645-byte build. Keep it labeled as component/runtime evidence; rely on final `shots/` and two-round verification for final-build claims.
3. **M3 — Transient downgrade toast can visually cross bottom-strip content.** See `cad-park-1600.png`, `cad-hq-1920.png`, and `index.html:5286-5299`. It disappears automatically and final captures are clean; non-blocking, but moving notifications above the strip would better satisfy a literal zero-overlap preference.
4. **M4 — Minor presentation/evidence wording.** The 5,547 count is split-field count rather than logical-line count; Forge narrow-card wrapping is inelegant; Oracle remains provisional. None affects function or the three requested fixes.

## Falsification paths

1. **Final artifact identity and line-count challenge:** measured the actual HTML byte size and SHA-256, read its tail, and inspected assembler counting logic. This confirmed size/integration while exposing the 5,546-versus-5,547 counting convention instead of accepting it blindly.
2. **Source-to-claim challenge for CAD:** searched final `index.html` for all three embedded mesh/mount paths, globbed independent expectation sidecars, and scanned actual gate JSON. A missing mesh, missing sidecar, failed/invalid gate, or wrong solid count would have falsified requirement 1; none did.
3. **Visual collision challenge:** directly read OPS at 1920/1680/1600, CAD-specific factory/park/HQ at 1920/1600, and every final 1920 theme screenshot. This could have exposed stale green styling, tab/LIVE collision, hidden canvas footer, blank models, or panel truncation. It instead confirmed the requested fixes and found only transient toast/ellipsis/wrapping polish.
4. **Raw-evidence versus summary challenge:** read round-2 JSON, layout-capture JSON, HQ CAD JSON and layout-summary arrays rather than trusting FINAL-QA. This confirmed clearances and clean deferred panels, while revealing older HQ `indexBytes` and the provisional Oracle report.
5. **Audit-code adversarial inspection:** read `layout-audit.mjs` through its exit-code logic. This established what “PASS” actually proves and identified the owned-only gating and absent neural/loom selectors; therefore I deliberately do not overclaim universal coverage.

## Q4 — release recommendation

**Push to GitHub Pages now: SHIP.** No product change is required before deployment. Deploy the exact hashed HTML, perform the post-push smoke condition, preserve the disclosed performance/viewport limits, and finish/replace the provisional Oracle review rather than presenting it as completed.

MOMUS_VERDICT_20261216: SHIP
