# ORACLE DELTA REVIEW — haloflux polish round 2026-12-16 (unit U-20261216-15, after-fix pass)

## 0. Header

- Reviewer: Oracle — cross-family read-only delta review (GLM family) of the fixes applied after `ORACLE-REVIEW-20261216.md` (REVISE, 5 MAJOR).
- modelID: `zhipu-coding/glm-5.4`
- Mode: read-only. No product, test, model or docs file was modified; only this report was written. Helper scripts live outside the repo (`%USERPROFILE%\AppData\Local\Temp\opencode\oracle_*.mjs`) and write nothing.
- Budget: 5/35 read·grep·shell calls used; 0/4 questions.
- **Verdict: PASS** — 0 BLOCKER, 0 MAJOR, 7 residual MINOR. M1–M5 from the first review are met; the first-review MINORs m1–m5 and m10 are closed.
- Open items: publish sync not yet performed (expected); this reviewer cannot view images (no image input), so visual statements rest on numeric probes plus the lead's and Momus's screenshot reviews; Momus delta = SHIP.
- Conditions for the publish step (non-blocking): §5.

### Reviewed inputs (sha256 measured by reviewer)

| Input | sha256 | Bytes |
|---|---|---|
| `index.html` | `e590ea39be8b4d7db7f0268143d8ba31958389724987a93b157ec2b1276ece84` | 760,128 |
| `_work/verify/ORACLE-REVIEW-20261216.md` | `f848f52cf0b3e87fedf7260011bce92ca6a9eae2e46f50c403af386ff126dcfd` | 21,015 |
| `_work/verify/FINAL-QA-20261216.md` | `f077295167545de70375b5d3065c739b236d477d56c918774a10b5fbcd28bb83` | 10,802 |
| `_work/verify/results.json` | `1bf5b7a2df2b5434c4e90c122e6254154db77dc905206a902ce3432a7ba89153` | 383,488 |
| `_work/verify/round-1-summary.json` | `7b8360f13931491f6df3833e45a54057423dfa37ca8a7cb320cc1e9b88f00689` | 2,201 |
| `_work/verify/round-2-summary.json` | `b2b58be9b966700e3f3bd0ec13eeb6ea36563fdffd18d89525c3ed6fd3403433` | 2,201 |
| `_work/verify/run-round1.log` | `6ce236ad83554e64792b26495fda11401547854e24d4a7384b6c45cb1feed29e` | 8,162 |
| `_work/verify/run-round2.log` | `c257d31a5a918026fee2393d5562cbe396aec1adf3c6acf2668d0e37be2fd60d` | 8,160 |
| `_work/verify/REPORT.md` | `3ed728fe2c60af411b6d6cee964d253997ae6ec011e2122cfe52526380434986` | 34,067 |
| `_work/verify/layout-audit-results.json` | `1d042b11e2bc32fff93f46ac59a1cfe931f3b76af4ee5b8b67634982b3e7311e` | 225,312 |
| `_work/verify/layout-summary.json` | `58b9ff3329f70975a908fa19b0cd70967bbfc657e6abfd9c9532e4a0697f04b9` | 33,842 |
| `_work/verify/layout-capture-results.json` | `d36c10ac3ac648182fe211d50170b603d5ec8da786934bacb1e7aa9730f9cb51` | 1,853 |
| `_work/verify/width-shots-results.json` | `db7ec8fe0b0c0dae61a5c6537b3edb9fde3a4bf2d47dc1a4849340e3c244951c` | 2,020 |
| `_work/verify/factory-cad-results.json` | `0111dc655c535d85a066060ab2decad37b4ddc45bcb74c21d0150e7547cc46b7` | 5,564 |
| `_work/verify/park-cad-check.json` | `a73c708d10974c577d5c0ef845abf589128db18b92b22fa6100157754528b369` | 2,924 |
| `_work/verify/hq-cad-check.json` | `8bf786b734f6c2a3f4d44217bcbe3a1538d2e3c89349b003f51ef6963cd021b2` | 4,964 |
| `_work/models/PROVENANCE.json` | `5fa424d5504b1b9f97462bed02aa2a9eba08b3f0580a20401750c5084106f0be` | 9,313 |
| `_work/PLAN-20261216-polish.md` | `cd2cbe0c54506dcc140966b3f78248d76e0be461c1e0b16c5521beb19453502b` | 2,735 |
| `HANDOFF-20261216-tianshu.md` | `8b5b3b4d04513284af0cd0aed79eaad90e6957e249632f592eeca9534d8a79fa` | 12,817 |
| `README.md` | `4a479187d61ad9a4b81f9db4823a30700871ceaeafc8ed3fa76a08bdd3dd7eb3` | 31,664 |
| `_work/verify/MOMUS-REVIEW-20261216.md` | `60bca53dbf2fdd864f0758ff80e53e6447d19fea494800d4cf6af4e8a200979c` | 13,984 |

Also inspected: `_work/core.html`, `_work/themes/*.html`, `_work/models/**` (STEP, sidecars, gate JSON, manifests, `regate_all.py`, `make_provenance.py`), `_work/verify/{layout-audit.mjs, run-verify-round.mjs, embed-run-logs.mjs, verify.mjs}`, `MOMUS-REVIEW-DELTA-20261216.md`, publish repo `%USERPROFILE%\tianshu-meteo-mesh`.
Grading: ✅ verified by Oracle · 🔶 inference · ⚠️ not checked.

### Timeline (UTC, verified)

core.html + forge.html 04:23:18 → loom.html 04:25:08 → **`index.html` 04:25:13.300** → layout audit 04:25:13.668→04:26:19 → width shots 04:28:36 → STEP rebuilt 04:29:08–19 → mesh re-export 04:29:33–42 → gates 04:30:01–13 → CAD checks 04:30:19 / 04:30:46 / 04:30:47 → OPS capture 04:32:33 → `verify.mjs` edit 04:36:32 → round 1 04:36:37→04:39:05 (log 04:39:13) → round 2 04:39:18→04:41:54 (log 04:41:58) → REPORT 04:41:58 → README 04:42:04 → FINAL-QA 04:42:28 → HANDOFF 04:42:48 → PROVENANCE 04:43:02 → Momus delta 04:43:42. Every verification step postdates the final artifact.

## 1. Q1 — Are M1–M5 met? Is real topbar clipping eliminated (not hidden by audit changes)?

**Yes. Clipping is gone on the real artifact, measured by Oracle's own method, not the audit's.**

- **M1 topbar** ✅ `_work/core.html` L82 / L83 / L87 now switch at 1900 / 1720 / 1560 px, each with slack (the wide row needs W ≥ 1882, the compact row W ≥ 1518). `fitTopbar()` (L1130–1138) escalates `hf-tight` → `hf-icons` → `hf-logo-only` only while `nav.scrollWidth > nav.clientWidth`; called at boot, on `resize`, on `fonts.ready` and inside `updateBadge()`.
  - Oracle dense sweep on the final file: **287 widths (880–2600 px, step 6, height 900) + 87 widths (height 720): 0 clipped, 0 buttons under `.hf-right`, 10 buttons visible everywhere, accessible name on every button, no horizontal scrollbar, no height dependence.** The audit's 28-width sweep is a subset of this.
  - Safety net exercised by simulating a long badge (`.hf-right` widened to 640–960 px at W = 1400–1920): 25 / 25 cases resolved by class escalation, 0 clipping.
  - Not hidden by audit changes: buttons are never hidden; below 1564 px labels collapse to numbered buttons with `title` (same responsive pattern as before, breakpoint moved). The three first-review bands (1801–1882, 1651–1676, 1501–1518) now measure 0 px clipped.
- **M2 stale logs** ✅ `run-round1.log` / `run-round2.log` / `run.log` are new (04:39:13Z / 04:41:58Z, UTF-8, 45 lines), written by `run-verify-round.mjs` (spawnSync of `verify.mjs --round=N`, captures stdout+stderr). `README.md` §验证方式 now cites files that really belong to this build. All 45 lines of each log are embedded verbatim in `REPORT.md` (607 lines, no NUL).
- **M3 audit scope** ✅ `layout-audit.mjs`: `OWNED = new Set(IDS)`, `theme.pass = !panelIssues && !overlap && !clip`, every theme × viewport feeds `summary.pass`, plus the sweep. Selectors added for spider (7), neural (2), loom (6), forge (`.forge-head`, `.forge-annotation`). The forge candidate is fixed (`forge.html` L130 `@media(max-width:1720px){.forge-ann-disk{left:60%}}`): Oracle's independent text-block scan now returns **0 pairs** for forge at 1366×768, 1600×900 and 1280×720 (was 4). loom right panel is `overflow-y:auto` (`loom.html` L29; 493/440 at 1366×768, reachable).
- **M4 scroll disclosure** ✅ FINAL-QA §1.4 and HANDOFF §6 give hidden percentages that match `layout-audit-results.json: viewports.<vp>.themes.<id>.scrollablePanels` exactly (1600×900: forge mid-right 49.4 %, mid-left 36.6 %, ops 25.1 %, hq events 19.1 %, paper warnings 11.8 %, paper left 10.3 %). Oracle's independent scrollable listing equals the audit's counts (8 panels at 1600×900, 8 at 1440×900, 13 at 1366×768).
- **M5 HANDOFF** ✅ 760,128 B / 5,567 lines + sha; publish state stated honestly as "still old build".

## 2. Q2 — Expanded audit sound for all 10 themes; inner-scroll disclosure accurate?

**Yes.**
- No forced pass; `summary = {"topbarFailures":[],"topbarSweepFailures":[],"ownedPanelFailures":[],"consoleErrors":[],"pass":true}`; all 60 theme×viewport entries report pass with `clip/panelIssues/overlap = 0`.
- Exclusions are principled and now disclosed: ancestor-clipped visible rects, nested pairs skipped, `overflow:auto` ancestors exempt scrolled-out elements, tickers / `canvas` / `text-overflow:ellipsis` counted separately (spider: 8 ellipsized warning titles at every viewport). Oracle's generic scan agrees for 9 themes; neural's single pair (`100.0` × `% 数据完整度`) has identical geometry at all widths — by design, ⚠️ not visually verified by Oracle.
- Remaining limitation (acceptable): overlap detection is still selector-based rather than generic; elements with >2 children are skipped in the element scan; only height 900 is swept for widths.
- Inner scroll is reachable everywhere (`overflow-y:auto`), disclosed with numbers; it remains a UX compromise at 1600×900 (forge mid panels 37–49 % below the fold) — see r4.

## 3. Q3 — CAD provenance, final-build CAD checks, fresh logs consistent with the 760,128-B artifact and docs?

**Yes.**
- **Artifact** ✅ sha / bytes / lines as claimed; re-assembled in memory from current sources → **byte-identical**, even though `factory/park/hq.html` were rewritten by the mesh re-export at 04:29:33–42Z, *after* the 04:25:13Z assembly (export is deterministic; fragment hashes unchanged `35504ff6…` / `7ef6219b…` / `183f8b09…`). Inline blocks in `index.html` == theme == manifest: 83,414 / 105,256 / 131,639 B; hq block sha `ade24bfc…`.
- **Provenance** ✅ factory (4) and park (5) STEP rebuilt at 04:29:08–19Z from sources last edited 03:17 / 03:10Z; all 13 gates rerun 04:30:01–13Z, `overall=PASS`, `closed_solid=true`, sidecar == stated, gate bytes == STEP bytes. Rebuilt STEP differ in hash (header timestamp) but have **identical size and identical measured volume/area (Δ = 0.0)** to the first-review values; COM max rel err 0.55 % (< 1 %). `PROVENANCE.json`: 63 entries, **63 / 63 hashes re-verified** against disk, 4 + 5 + 4 components.
- **CAD checks on the final build** ✅ park and hq record `indexBytes=760128`; factory generated 04:30:19Z; factory 49.36 FPS / forced-2D fallback OK; park WebGL active, notice hidden; hq glError 0, draws 3757 / 3991 / 3107; 0 errors in all three.
- **Verify rounds** ✅ round 1 04:36:37→04:39:05 and round 2 04:39:18→04:41:54, both 14/14, exit 0, 0 / 0 / 0, 233 / 224 requests all inside the 11-host whitelist; `results.json` = round 2; FPS list equals FINAL-QA §1.1. C12 change: the C12 block differs from the 12-15 publish-copy baseline by **7 added lines (the ≥3-frame wait), 0 removed** — assertions untouched; it only extends sampling time (≥3 frames + 120 ms, 10 s cap). Oracle's own load of the final file: 11 requests / 7 whitelisted hosts, 0 console / page / request errors across 10 theme switches.
- **Docs** ✅ README and HANDOFF carry 760,128 / 5,567 and no stale figures. Inaccuracies in FINAL-QA: r1.

## 4. Q4 — Remaining BLOCKER / MAJOR? Verdict?

**None. PASS.** Residual MINOR items:

| ID | Finding | Evidence |
|---|---|---|
| r1 | FINAL-QA inaccuracies: (a) §2 says PLAN was synced — `PLAN-20261216-polish.md` is byte-identical to the first review (still 758,982 / 5,547, review checkboxes open); (b) §1.2 "1680: OPS right 1115.2" is the previous build's value, current is 957.1; (c) §1.1 "以精确文本 + SHA-256 嵌入 REPORT.md" — text yes, the SHA-256 is only printed to console by `embed-run-logs.mjs` | sha `cd2cbe0c…`; `layout-summary.json: topbar.1680x1050.after.opsRight`; no hash string from either log found in `REPORT.md` |
| r2 | Publish hygiene: 16 files under `_work/models/` contain `%USERPROFILE%` (13 gate JSON `path` fields — `regate_all.py` passes an absolute `--artifact`; `factory/MODEL-NOTES.md`; `_work/models/README.md`; `regate_all.py`), contrary to HANDOFF §5 "确认无绝对路径"; `verify.mjs` ×2, cad checks ×2 each, `layout-capture.mjs` ×1, `embed-run-logs.mjs` ×1 (HANDOFF already says: don't push raw) | Oracle path scan |
| r3 | `PLAN-20261216-polish.md` stale (artifact size, review status) | sha unchanged |
| r4 | Inner scroll is a compromise, now disclosed: forge mid panels 37–49 % below the fold at 1600×900; hq events 52–63 % at ≤768 px height | `layout-audit-results.json` |
| r5 | Overlap audit is selector-based; neural number/unit pair not visually verified | `layout-audit.mjs` selector map |
| r6 | Unchanged first-review minors: silent guards (`factory.html` L176 `MAX_V`, hq ±32.767 m clamp), green LIVE badge (`core.html` L58), SwiftShader-only performance evidence, no visual verification by this reviewer | first review m6 / m8 / m9 / m11 |
| r7 | C12 now waits ≥3 frames before DOM sampling (timing relaxation only; assertions unchanged; disclosed) | `verify.mjs` L974–979 |

## 5. Conditions for the publish step (non-blocking)

1. Sanitize or exclude the 16 `_work/models` files and the hard-coded verify scripts before syncing; if gate JSONs are edited, regenerate `PROVENANCE.json` afterwards or exclude it (its hashes bind to the current files).
2. Correct FINAL-QA r1 (a)(b)(c) and refresh `PLAN-20261216-polish.md`.
3. Keep to HANDOFF §5: manual sanitized sync (not `package_release.py`, which deletes `.git` / `.nojekyll`), refresh `screenshots/` from `_work/shots/`, keep `.nojekyll`, then live Pages smoke at 1920×1080 and 1600×900.

## 6. Falsification paths

1. Re-assembled `index.html` in memory → byte-identical (would have exposed a stale artifact after the 04:29 fragment rewrite).
2. Dense topbar sweep at 374 width/height samples plus 25 simulated long-badge cases → 0 clipping (would have exposed clipping hidden by the audit's 28-width list).
3. Chronology of every evidence file against the artifact mtime → all after 04:25:13Z; logs opened and compared with the round summaries.
4. Rebuilt STEP compared with first-review measured values → Δ = 0; 63 / 63 PROVENANCE hashes re-verified.
5. C12 block diffed against the 12-15 publish copy → +7 lines, 0 removed.
6. Independent overlap scan and scrollable listing → forge 0 pairs (was 4); counts equal the audit's.
7. Searched README / HANDOFF / FINAL-QA / PLAN for stale figures and personal paths → README and HANDOFF clean; found r1, r2, r3.

ORACLE_VERDICT_DELTA_20261216: PASS
