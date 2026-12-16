# ORACLE REVIEW — haloflux polish round 2026-12-16 (unit U-20261216-15)

## 0. Header

- Reviewer: Oracle — cross-family read-only technical review (GLM family; producers = Kimi subagents L/F/P/H + deepseek-flash lead, per `_work/PLAN-20261216-polish.md`).
- modelID: `zhipu-coding/glm-5.4`
- Mode: read-only. No product, test, model or docs file was modified; only this report was written. Helper scripts sit outside the repo (`%USERPROFILE%\AppData\Local\Temp\opencode\oracle_*.mjs`) and write nothing.
- Budget: 15/40 read·grep·shell calls used; 0/4 questions asked.
- **Verdict: REVISE** — 0 BLOCKER / 5 MAJOR / 11 MINOR. The delivered `index.html` is reproducible and clean; the gaps are topbar robustness outside the six sampled widths, evidence/doc hygiene, and audit coverage.
- Open items: Momus verdict still PENDING (`MOMUS-REVIEW-20261216.md` is an unfilled template). This reviewer cannot view images (model has no image input), so every visual claim below rests on numeric probes only.
- Conditions for PASS: §7.

### Reviewed inputs (sha256 measured by reviewer)

| Input | sha256 | Bytes |
|---|---|---|
| `index.html` | `33d23a6a9007830be7437830573ed1e79a862942863528f3f7a65c0e3c2fa8f9` | 758,982 |
| `_work/verify/FINAL-QA-20261216.md` | `26e85ba80fb0a763684452103588e136f91a26110058ddde8b1bf684e9043e21` | 6,804 |
| `_work/verify/results.json` | `7ce19105742af4ab6e81e087da1109e9769288270d0a4c5d94341f57ab23d672` | 385,948 |
| `_work/verify/layout-audit-results.json` | `1a49e5a199ba80c28a8a1363b0e067b4f6fe0fb09a4cea48ca113303d2954fc9` | 181,381 |
| `_work/verify/layout-summary.json` | `43828bee0e0e110a5a6f2d1bec5d3c6e381cc625e0791ee83504c7b4f2716d32` | 11,616 |
| `_work/verify/FACTORY-CAD-20261216.md` | `42bfea4c451666fe474466046eb1fbe621f38c44ae68626a3b7c5cfb2fbc46bc` | 6,861 |
| `_work/verify/PARK-CAD-20261216.md` | `d44bf9acdbf0beadda41837ddbeac76b278252065a8e6a37a707751340c029e0` | 8,248 |
| `_work/verify/HQ-CAD-20261216.md` | `0d2e71c2af0d246d3b8270f53d7049065c8605fce0dc0828e9aae8d36ec111c9` | 7,589 |
| `_work/PLAN-20261216-polish.md` | `cd2cbe0c54506dcc140966b3f78248d76e0be461c1e0b16c5521beb19453502b` | 2,735 |

Also inspected (hash shown only where cited below): `_work/core.html`, `_work/themes/*.html`, `_work/models/{factory,park,hq}/**`, `_work/verify/{layout-audit.mjs, layout-capture-results.json, factory-cad-results.json, park-cad-check.json, hq-cad-check.json, run-*.log, MOMUS-REVIEW-20261216.md}`, `README.md`, `HANDOFF-20261216-tianshu.md`, `NOTICE`, publish repo `%USERPROFILE%\tianshu-meteo-mesh`.
Grading: ✅ verified by Oracle · 🔶 inference · ⚠️ not checked.

## 1. Timeline (UTC; verified from file mtimes and JSON timestamps)

| Event | Time |
|---|---|
| `_work/core.html` last edit | 12-16 03:04:42 |
| CAD-specific browser checks (factory 03:14:46, hq 03:18:36, park ~03:17:51) | ran on a 758,645-B build |
| `_work/themes/ops.html` last edit | 03:31:09 |
| OPS canvas / contrast capture (`layout-capture-results.json`) | 03:36:42 — after last ops/core edit, so valid for the final build |
| `_work/themes/hq.html` last edit (lead patch) | 03:37:10.957 |
| **`index.html` final assembly** | **03:37:13.800** |
| verify round 1 / round 2 | 03:38:20→03:40:42 / 03:41:20→03:43:46 |
| layout audit | 03:44:35→03:45:30 |
| `run-round1.log` / `run-round2.log` / `run.log` | **12-15 19:32:43 / 19:35:58** (old 429,596-B build) |

## 2. Q1 — Does the final assembly + evidence support C1–C14 14/14 in both rounds?

**Answer: yes for the final build. Five statements in FINAL-QA / README are inaccurate or mis-attributed; none flips a PASS.**

Verified ✅
- Final artifact: 758,982 B / 5,547 lines, LF-only, no BOM, `<meta charset="utf-8">` at byte 43. Re-assembled in memory from current `core.html` + 10 fragments (same algorithm as `_work/assemble.mjs`) → **byte-identical** (sha `33d23a6a…`). Newest source (`hq.html`, 03:37:10.957Z) predates the assembly by 2.8 s.
- `round-1-summary.json` / `round-2-summary.json`: `summary.pass=14/14`, `exitCode=0`, `consoleErrors/consoleWarnings/pageErrors=0/0/0`, `invalidRuntimeRequests=0`, `nonFileRequests=233/232`, 7 external hosts. Both rounds started after the final assembly.
- Round-2 detail (`results.json`: `evidence.round=2`, `evidence.startedAt` = round-2 start): the 232 non-file requests sum exactly to `evidence.requestHosts`; all 7 hosts ⊂ `evidence.whitelist` (11 entries); `consoleErrors=[]`, `consoleWarnings=[]`; per-theme warnings 0; 10 screenshots non-blank; per-theme FPS 61/61/43.3/48.4/61/61/61/31.5/36.4/61 = FINAL-QA §1.1 to 0.1.
- Oracle loaded the final file independently (headless Chromium, SwiftShader): 11 non-file requests to exactly 7 whitelisted hosts; **0 console errors / warnings / page errors / failed requests** while switching through all 10 themes; `HF.mountedMeta` = `[mounted=true, ok=true, error=null]` for all 10.
- Static surface: 0 `<script src>`, 0 `<link>`, 0 CDN / three.js / `eval` / `new Function`, `fetch(` ×1, `Math.random` ×0, no root-relative URLs, no `file:` / `location.protocol` / `location.origin` branching (🔶 same behaviour expected under https and the Pages sub-path), no local paths, e-mails or session ids.

Limitations / contradictions
- Round 1 is evidenced only by its machine summary; `results.json` retains round-2 detail only.
- The raw logs cited as evidence (`README.md` §验证方式 → `run-round1.log`, `run-round2.log`; `_work/PLAN-20261216-polish.md` §交付证据 → `run-round*.log`) come from the **2026-12-15 19:32–19:35Z run of the old build** (round-1 log shows `nonFileRequests=229`; the final round 1 has 233). The final double round left no raw log. → M2.
- FINAL-QA §1.3 annotates the `cad-*.png` screenshots with verify-round FPS (48.4 / 31.5 / 36.4). The CAD-check JSONs record 45.49 (`factory-cad-results.json: main.fps`), 22.86 (`park-cad-check.json: fps."1920x1080"`) and 28 (`hq-cad-check.json: views[0].fpsText`). → m1.
- FINAL-QA §3 "0.8–1.0 mm tessellation" is wrong for park: `park/mesh-manifest.json: tessellation.linear_mm=30.0, angular_rad=0.9`. → m2.
- FINAL-QA §1.2 "84 个 hex/rgb(a) 颜色" is not reproducible from artifacts (Oracle counts 57 distinct = 33 hex + 24 rgb(a) in `ops.html`); the conclusion (no green) holds. → m3.
- FINAL-QA §1.4 / §3 under-disclose inner scrolling at 1600×900 and 1440×900. → M4.

## 3. Q2 — OPS palette / topbar / responsive fix + layout-audit logic

**Answer: palette and namespace are sound. The topbar fix holds at the six audited viewports but still clips in three untested width bands. The audit's exclusions are mostly principled, but its pass flag and coverage are narrower than the report implies.**

### 3.1 OPS palette ✅
- Independent scan of `_work/themes/ops.html`: 57 distinct colours; hue histogram 0°:1, 30°:2, 180°:33, 210°:19, 330°:2 — **no colour with hue 60–180°**; named CSS greens 0; `hsl()` 0.
- Canvas: 26 `fillStyle` + 11 `strokeStyle` assignments use literals equal to the nine `--ops-*` values (`rgba(111,211,255,·)` = `#6fd3ff`, `#7894ae`, `#9db3c9`, `#e6f0fa`, `#070b16`) plus the constants `CYAN/ICE/AMBER/RED`; no named colours. They are duplicated literals, not read from CSS (`getPropertyValue` ×0): in sync today, drift-prone.
- Contrast: all 8 ratios in `layout-capture-results.json: contrast[]` recomputed exactly (17.04 / 9.10 / 5.97 / 11.64 / 13.20 / 12.20 / 7.15 / 11.68), all ≥ AA 4.5.
- The global topbar badge `● 真实数据 LIVE` stays green (`_work/core.html` L58, `.hf-badge.live`) — disclosed in FINAL-QA §3; product call for the user. → m8.

### 3.2 Data binding / selectors / namespace ✅ (⚠️ bindings not diffed line by line)
- Every theme is an IIFE (`(function(){ 'use strict'; …`) mounted in an open Shadow DOM; the CAD constants (`CAD_DATA` exists in both factory and park) are therefore IIFE-scoped. No duplicate `id` in the core shell or in any template.
- C5 (schema / array lengths) and C11 (hash / storage / keyboard / in-theme interactions) PASS on the final build. OPS probes in `layout-capture-results.json: checks` (`keyboardPaper`, `keyboardOps.active/stored`, `filter1`, `filterAfterT`) are all true. Oracle probe: 0 errors across 10 switches, all mounts ok.

### 3.3 Topbar breakpoints — ✅ six viewports, ❌ in between
- Audited viewports: `navScrollWidth == navClientWidth` (1093 / 1059 / 979 / 819 / 745 / 659), 10 visible buttons, `clipped=[]`, `underRight=[]`. Oracle re-measured 1920 / 1600 / 1440 / 1280 → 0 clip.
- Oracle measured the final file at 17 extra widths (900–1883). The OPS button (last, 108 px wide) is truncated by `#hf-themes{…overflow:hidden}` (`_work/core.html` L45) in three bands:

| Band (px) | Why | Measured clipping of OPS button |
|---|---|---|
| 1801–1882 | brand text still shown (L82 `max-width:1800px`); row 1055.2 px needs W ≥ 1882.3 | 81.3 px @1801, 32.3 px @1850, 0.3 px @1882 |
| 1651–1676 | 11 px style (L83 `max-width:1650px`); needs W ≥ 1676.3 | 25.3 px @1651, 16.3 px @1660 |
| 1501–1518 | labels still shown (L87 `max-width:1500px`); row 897.1 px needs W ≥ 1518.2 | 17.2 px @1501, 6.2 px @1512 |

  1883, 1800, 1677, 1650, 1519, 1500 and everything down to 900 fit. This is the symptom the user reported (requirement 3). → **M1**.
- 🔶 Cross-platform: `--hf-mono` is `ui-monospace,'Cascadia Mono',Consolas,'Courier New',monospace` (L14); slack is 3.7 px at 1680 and 37.7 px at 1920, so a wider monospace fallback on another OS could clip even at audited widths. Not testable here.

### 3.4 Layout-audit logic (`_work/verify/layout-audit.mjs`)
- Justified ✅: overlap uses ancestor-clipped visible rects and skips nested pairs; `overflow:auto` ancestors exempt scrolled-out elements; tickers, `canvas` and `text-overflow:ellipsis` are separated out; the OPS canvas clearance check fails safe when its labels are not found; thresholds ≥12 px met at all six viewports (footer 19.00–27.54 px, last row 36.38–55.86 px).
- Not a site-wide guarantee ❌: `theme.pass = !owned || (…)` forces `pass=true` for spider / neural / factory / park / loom / hq, and `summary.pass` aggregates only OWNED themes at 1600 / 1440 — a deferred-theme regression would still exit 0. The lead's conclusion rests on the raw arrays (`layout-summary.json: ownedAfter / deferredAfter`, all empty — Oracle confirmed).
- Coverage gap ❌: pair-overlap selectors exist for 7 themes; neural and loom evaluate **0** elements, spider only `.spider-panel` (3). Oracle's independent text-block scan at 1366×768: 0 overlaps for paper / spider / factory / loom / ion / park / hq / ops; neural 1 by-design pair (`100.0` × `% 数据完整度`, identical geometry at all sizes); **forge 4** — `.forge-annotation.forge-ann-disk`「吸积盘…」[943,246,201,42] intersects `.forge-panel.forge-right` [1076,126,276,330] and its label「小时雨强」. `.forge-annotation` is absent from the audit's selector list. Candidate real overlap at 1366×768 — needs visual confirmation. → M3.
- Undisclosed exclusions: 127 `intentionalEllipsis` entries (e.g. spider warning titles) are excluded from failures; elements with >2 children are skipped in the element scan; only six discrete widths were sampled, which is how M1 was missed.

## 4. Q3 — Factory / Park / HQ CAD claims

**Answer: consistent across reports, gate JSONs, sidecars, manifests, export scripts and the final `index.html`. No blocking hole; four provenance / robustness gaps.**

Verified ✅
- 13/13 `_work/models/*/GATE/*.gate.json`: `overall=PASS`, `verdict=PASS`, `defects/warnings/unverified=[]`, `closed_solid=true`, `valid=true`, `solid_count==shell_count`. Solid / face counts equal the reports (factory 30/126, 13/67, 28/117, 14/72; park 47, 18, 36, 27, 9; hq 69, 68, 34, 31).
- Sidecar values == gate `comparisons[*].stated` for all 13; on-disk STEP bytes == `artifacts[0].bytes` for all 13; volume / area `rel_err` ≤ 1.2e-12; COM compared per axis, max 0.55 % (roof_equipment) < 1 % tolerance and disclosed in HQ-CAD §2 (the `computed` / `stated` COM fields are component sums — arithmetic checked by Oracle).
- Inline blocks: theme fragment == `index.html` copy == manifest. Factory 83,414 B (3,268 tris / 8 parts), park 105,256 B (6,142 v / 5,932 tris / 21 materials), hq 131,639 B with sha `ade24bfc…` (8,179 v / 5,528 tris). Decoded payloads: 0 out-of-range indices, 0 invalid material ids, normal codes ≤ 73, max |coord| 6500 (factory, 0.1 mm) / 21200 (park, 0.2 mm), inside int16.
- No new external URL / library: source URL hosts ⊂ whitelist; 0 CDN / three.js; all scripts inline. WebGL / fallback on the final build (`results.json: evidence.themes.*`): `hq.hq.glVisible=true, fallbackDisplay="none"`; `park.park.webglActive=true, noticeHidden=true`; factory `f-gl` visible / `f-fallback` hidden. The forced-WebGL-unavailable test (`factory-cad-results.json: fallback.*`) passed on a hash-identical factory fragment (sha `35504ff6…`, as FACTORY-CAD §3 states).
- Runtime numbers quoted in the reports match their JSONs (factory 63,654 vertices / 45.49 FPS; hq cadDraws 1794 / 3497 / 3159, glError 0).

Gaps
- Gate evidence is not bound to the current sources for two themes: factory `src/*.py` (03:17:21–22Z) and park `src/cad_common.py` (03:10:22Z) were edited **after** their STEP files (03:06–03:08Z) and gates (03:06:46–03:09:14Z); gate JSONs carry no source or STEP hash. The documented "Reproduce" commands would rebuild from the edited sources. → m5.
- Theme-specific checks predate the final build (hq 03:18:36Z vs `hq.html` 03:37:10Z; factory 03:14:46Z vs fragment 03:17:42Z, hash-equal). CAD draw proof, glError and interactions were not re-run on the final file; only the generic verify and the layout audit were. → m4.
- Silent guards: factory `if(vCount>=MAX_V)return` (`_work/themes/factory.html` L176; `MAX_V=70000` at L116) drops geometry without an error — 63,654 used = 90.9 % at 1920×1080. hq `export_meshes.py` clamps coordinates to ±32.767 m and drops degenerate triangles silently (largest bbox today 18.25 m). → m6.
- Park's browser LOD is coarse (30 mm / 0.9 rad) although the STEP is exact; FINAL-QA misstates it (m2).

## 5. Q4 — Release readiness (GitHub Pages)

**Verdict: REVISE. No BLOCKER in the artifact; fix M1–M5 before pushing.**

- Publish repo `%USERPROFILE%\tianshu-meteo-mesh`: clean tree, 2 commits (head `65606dd`), `.nojekyll` and `.gitignore` present, but still the **old build** (`index.html` 429,596 B, sha `f9b33790…`; README 30,515 B; screenshots 03:33–03:34 local). Expected, but: `screenshots/` for factory / park / hq / ops are outdated; README's directory tree now lists `_work/models/`, absent from the publish copy; `_work/verify` reports contain local paths and session ids. `_work/recon/package_release.py` does `rmtree(DST)` and would delete `.git` and `.nojekyll` (HANDOFF §5) — sync manually. → m7.
- `HANDOFF-20261216-tianshu.md` (self-declared sole handoff entry) is stale: L7 `index.html（429,596 字节 / 5,439 行）`, §5 "更新 README 中 index 字节/行数（429,596 / 5,439）", §4 evidence from the old build. → M5.
- Inner scrolling is heavier than FINAL-QA §1.4 conveys. `layout-audit-results.json: viewports.<vp>.themes.<id>.scrollablePanels` (scrollH/clientH): 1600×900 — forge-mid-left 363/230, forge-mid-right 308/156 (37–49 % of content below the fold), ops right box 378/283, hq-left box 425/344, paper-left 633/568; 1440×900 — same panels plus paper warnings 468/419; 1280×720 — hq-left box 419/154 (63 %), ops 366/180 (51 %). Reachable, not lost — but requirement 3 was "无法完整展示的地方". Disclose or compact. → M4.
- Performance evidence is SwiftShader-only (hq 27.5 FPS → Q1 / DPR 0.75 at 1920; park 22.9–31.5 FPS); no real-GPU run; disclosed. → m9.
- Momus review pending. → m10.

## 6. Falsification paths (what was checked that could have broken the claims)

1. Re-assembled `index.html` in memory from the current sources → byte-identical (would have shown a stale artifact otherwise).
2. Compared every evidence timestamp with the mtimes of `index.html` and all 11 source fragments → all verification postdates the final build **except** `run-round*.log` (stale, found), the CAD-specific checks (pre-final build) and the OPS capture (valid by mtime ordering).
3. Summed the request histogram (232) against `evidence.whitelist` and against URL hosts in the source; then loaded the page independently → 11 requests / 7 hosts / 0 errors.
4. Scanned `ops.html` for green-hued colours and recomputed all eight WCAG ratios → nothing green, ratios exact.
5. Decoded the three base64 mesh payloads and compared counts, sizes and hashes with manifests and reports; checked index and material ranges.
6. Re-measured the topbar at 17 additional widths → **falsified** "breakpoints safe" outside the six sampled widths.
7. Ran an independent text-block overlap scan for all ten themes at 1366×768 → surfaced a forge annotation / panel candidate the audit cannot see; cleared neural / loom / spider.
8. Compared README / HANDOFF numbers with the real file and opened the cited logs → HANDOFF stale, logs stale.

## 7. Findings, conditions, effort

| ID | Severity | Finding | Evidence |
|---|---|---|---|
| M1 | MAJOR | OPS button clipped at widths 1801–1882 (≤81 px), 1651–1676 (≤25 px), 1501–1518 (≤17 px) | Oracle probe on final `index.html`; `_work/core.html` L82 / L83 / L87 |
| M2 | MAJOR | README and PLAN cite `run-round1/2.log` as evidence of the final double round; files are from the old build | log mtimes 12-15 19:32:43Z / 19:35:58Z, `nonFileRequests=229` |
| M3 | MAJOR | Audit `pass` forced true for 6 themes; no pair-overlap coverage for neural / loom; forge annotation candidate at 1366×768; ellipsis exclusions undisclosed | `layout-audit.mjs` (`theme.pass = !owned \|\| …`, selector map); Oracle scan |
| M4 | MAJOR | Inner scrolling at 1600×900 / 1440×900 under-disclosed (forge mid panels 37–49 % hidden) | `layout-audit-results.json: …scrollablePanels` |
| M5 | MAJOR | `HANDOFF-20261216-tianshu.md` stale (429,596 / 5,439) | L7, §4, §5 |
| m1 | MINOR | FINAL-QA §1.3 FPS values belong to verify round 2, not the cad screenshots | `factory-cad-results.json`, `park-cad-check.json`, `hq-cad-check.json` |
| m2 | MINOR | FINAL-QA §3 tessellation "0.8–1.0 mm" wrong for park (30 mm / 0.9 rad) | `park/mesh-manifest.json` |
| m3 | MINOR | "84 colours" not reproducible (57 distinct); conclusion unaffected | Oracle scan |
| m4 | MINOR | CAD-specific runtime checks not re-run on the final build (hq fragment changed after) | mtimes in §1 |
| m5 | MINOR | Gate JSONs not bound to current sources for factory and park | `src/*.py` mtimes vs GATE mtimes |
| m6 | MINOR | Silent geometry drop / clamp guards | `factory.html` L116 / L176; `hq/export_meshes.py` |
| m7 | MINOR | Publish repo on old build; stale screenshots; packaging script deletes `.git` / `.nojekyll` | `%USERPROFILE%\tianshu-meteo-mesh` |
| m8 | MINOR | Global LIVE badge stays green (product decision) | `_work/core.html` L58 |
| m9 | MINOR | SwiftShader-only performance evidence | FINAL-QA §3, README |
| m10 | MINOR | Momus verdict pending | `MOMUS-REVIEW-20261216.md` |
| m11 | MINOR | No visual verification by this reviewer (no image input); forge candidate unconfirmed | — |

Conditions for PASS (all before pushing to GitHub Pages):
1. Fix the topbar: move the three breakpoints to where each style's row fits (`_work/core.html` L82 → ~1882 px, L83 → ~1676 px, L87 → ~1518 px, with a few px of slack) or make `.hf-themes` degrade without clipping; add 1882 / 1850 / 1801 / 1676 / 1660 / 1651 / 1518 / 1512 / 1501 to `layout-audit.mjs` VIEWPORTS and require `clipped=[]`, `underRight=[]`; re-assemble; re-run verify ×2.
2. Regenerate raw logs for the final double round (or correct README / PLAN wording); update README bytes / lines; refresh `HANDOFF-20261216-tianshu.md`.
3. Audit: give `pass` real semantics for all 10 themes × all viewports; add HUD selectors for neural / loom, spider sub-panels and `.forge-annotation`; disclose the ellipsis exclusions and the scrolling panels at 1600×900 / 1440×900; visually confirm forge at 1366×768.
4. Re-run `factory-cad-check.mjs` / `park-cad-check.mjs` / `hq-cad-check.mjs` on the final build; rebuild + re-gate factory and park (or record source hashes).
5. Correct FINAL-QA §1.3 FPS attribution, §3 tessellation tolerance, §1.2 colour count.
6. Publish: manual sanitized sync (not `package_release.py` as-is), refresh `screenshots/` for factory / park / hq / ops, keep `.nojekyll`, live Pages smoke, real-GPU smoke on the local machine, and wait for the Momus verdict.

Effort: Short (2–4 h) for 1–5; step 6 follows the existing flow.

Optional, out of scope: derive canvas colours from the `--ops-*` variables (single source); make `MAX_V` / the hq clamp raise instead of silently dropping.

ORACLE_VERDICT_20261216: REVISE
