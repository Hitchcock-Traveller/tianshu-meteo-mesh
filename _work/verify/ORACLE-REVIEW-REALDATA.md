# ORACLE REVIEW — REAL-DATA version (天枢气象 TIANSHU METEOROLOGICAL MESH)

- unit: U-20261216-07
- reviewer: GLM-5.4 (cross-family, independent, read-only)
- date: 2026-12-16
- scope: logic / numbers / compliance audit of the real-data build in `.`
- evidence grading: ✅ verified against file contents or recorded outputs · 🔶 inferred · ⚠️ not verified
- line references: `core:L` = `_work/core.html` line; `verify:L` = `_work/verify/verify.mjs` line; `<theme>:L` = `_work/themes/<theme>.html` line.
  `index.html` was mechanically proven to be `core.html` head + the 10 byte-verbatim theme fragments + `core.html` tail,
  so `index.html` line ≈ core line + 3968 for core lines ≥ 172 (core 1–170 = index 1–170; forge line L ≈ index L + 1637).
- reviewed artifact: `index.html` 424,498 B, 5,411 lines, sha256 prefix `a809f559389d910d`, mtime 2026-12-15 18:17:15Z
  (before both verification rounds: 18:18:55Z and 18:22:12Z → the verified build is the current build ✅).

## 0. Verdict

ORACLE_VERDICT_REALDATA: FAIL

One confirmed honesty defect blocks PASS: in live mode the `forge` theme shows two hard-coded typhoon wind-ring radii
(7/10/12 级, km) that come from no data source, one of them under a caption the code itself sets to "风圈半径 · NMC 路径参考".
That violates PLAN R1 / CONTRACT §0.1 (no fabricated meteorological values in live mode). The data layer itself, the
normalisers, the cache/offline/throttle semantics, the verifier C1–C14 and the headline numbers in REPORT/logs/results.json
are otherwise sound. Everything found is cheap to fix; see §6.

Grading used: **CRITICAL** = blocks PASS (fabricated or mislabelled live data, licence/attribution violation, false
verification claim, operational-use wording). **MAJOR** = must fix before the open-source release. **MINOR** = precision,
wording or staleness.

## 1. Evidence pack read

| File | Read? | Notes |
|---|---|---|
| PLAN-REALDATA.md | ✅ full | R1–R11 |
| _work/REALDATA-CONTRACT.md | ✅ full | |
| _work/recon/REALDATA-RECON.md | ✅ full | |
| README.md | ✅ full | 27,665 B now; mtime 18:26:26Z |
| LICENSE | ✅ full | MIT, (c) 2026 Hitchcock-Traveller, text complete |
| NOTICE | ✅ full | |
| docs/DATA-SOURCES.md | ✅ 1–375 of 377 (376–377 not read) | |
| _work/verify/REPORT.md | ✅ full | |
| _work/verify/run-round1.log / run-round2.log | ✅ full (UTF-16) | |
| _work/verify/results.json | 🔶 summary, statuses and the C1/C4–C14 evidence objects extracted by script (383 KB file) | |
| _work/verify/VISUAL-QA.md | ✅ full | **stale — describes the pre-real-data build** (mtime 15:53:43Z) |
| _work/verify/verify.mjs | ✅ full (1,292 lines) | |
| index.html | ✅ == core + themes (mechanical equality) | |
| _work/core.html | ✅ full (1,443 lines) | |
| _work/themes/*.html | 🔶 targeted greps + code fragments (not line by line) | |
| screenshots (`_work/shots/*.png`) | ⚠️ **not viewed** — this model cannot read images | relied on PIL statistics + C4/C12 text evidence |

## 2. Findings — CRITICAL

### C-1 · `forge`: fabricated typhoon wind-ring radii shown in live mode, one captioned as NMC reference

- `forge:177` static markup, never touched by JS:
  `<div class="forge-section-label" id="forge-ring-note">风圈半径 · 模拟参考</div><div class="forge-ringchips" id="forge-ring-summary"><span>7级 250km</span><span>10级 120km</span><span>12级 55km</span></div>`
- `forge:366` (`updateHud`) rewrites only the caption: `text($('ring-note'), live ? '风圈半径 · NMC 路径参考' : '风圈半径 · 模拟参考')`.
  So in live mode the HUD reads **"风圈半径 · NMC 路径参考: 7级 250km · 10级 120km · 12级 55km"**.
- Static SVG label `<text id="forge-ring-label">7级 200–300km · 10级 80–150km · 12级 30–80km</text>` in the typhoon map panel, likewise never updated.
- Why it is certain: in `forge.html` the helper `$(id)` resolves `#forge-<id>`. Occurrence counts (mechanical):
  `ring-summary` 1 (markup only), `ringchips` 3 (two CSS selectors + markup), `ringSummary` 0, `ring-label` 1 (markup only), `ringLabel` 0;
  the only `km` inside the script is "回波顶高 … km". The real state carries no wind-ring radii at all
  (`normalizeTyphoon` `core:954-966` does not read `point[10]`), and the displayed typhoon is a stopped one (查帕卡, last point 2026-11-11).
- Why the suite misses it: C12 only rejects `NaN`/`undefined` and the literal "模拟数据" in visible text (`verify:1013-1014`);
  `radar.cells`-style honesty checks do not cover typhoon radii. VISUAL-QA (old build) even lists the "12级 30-80km" text as seen on screen.
- Fix (Quick): delete both elements, or replace with a neutral caption ("风圈示意 · 无公开风圈数据") and drop the km numbers;
  optionally parse `point[10]` radii from NMC if a real source is wanted. Then re-run `assemble.mjs` + two verify rounds.
- ⚠️ visibility on the real-data screenshot not confirmed by me (cannot view images); DOM/CSS indicate displayed
  (`.forge-ringchips{display:grid}`, SVG `<text>`).

## 3. Findings — MAJOR

- **M1 · Product name never applied to the artifact.** `core:7` `<title>气象灾害监测预警中枢 · HALOFLUX</title>`, brand `core:139-140`
  `气象灾害监测预警中枢 / METEOROLOGICAL MESH CONSOLE`; 天枢 / TIANSHU occurs **0×** in `index.html`; log prefix `TIANSHU_ACCEPTANCE`
  (`verify:1265`), `[haloflux]` console tags. README ("名字：天枢气象 · TIANSHU METEOROLOGICAL MESH", repo `tianshu-meteo-mesh`) and
  NOTICE §5 present HALOFLUX as a different project (Ryder191, PolyForm Noncommercial) that is only an inspiration. Shipping an
  artifact titled with that name contradicts NOTICE §5 and the README naming claim. (Short: retitle in `core.html` + verify banner, re-assemble.)
- **M2 · Visual QA evidence is for the previous (simulated) build.** `VISUAL-QA.md` (mtime 15:53:43Z, unit U-20261215-13) certifies
  "琥珀「● 模拟数据 SIMULATED」常显", row "factory 探空仪工厂", typhoon 「海葵」. The real-data build (`core.html` 18:15:48Z) has
  never had the multimodal review required by PLAN R7 ("截图…反映真实数据") / R8 ("visual QA PASS") / U-20261216-09
  (badge, attribution bar, HUD honesty, C-1 would have been caught). REPORT's screenshots are new (PIL stats only, blank/size checks).
  Fix: redo the visual QA on the current `_work/shots/*.png` and replace the file.
- **M3 · `warningsTotal` is documented as "湖南总数" but is a lower bound.** Only NMC page 1 (`pageSize=200`, `core:809`) is fetched
  and only titles matching `^(.+?)气象台发布(.+?)(红色|橙色|黄色|蓝色)预警(?:信号)?$` (`core:937`) are counted; titles such as
  "继续发布 / 升级发布 …" and Hunan alerts outside the 200 newest national records 🔶 (order assumed recent-first) are dropped silently.
  UI/log text "NMC 湖南预警 42 条（全国 1213）" (`core:1037`), spider KPI "活跃预警 42 条", README "warningsTotal 为湖南总数",
  `hq` note "NMC 湖南生效预警" all read as complete counts. Fix wording ("全国最新 200 条中的湖南条数 · 下限") or fetch page 2 + widen the regex.
- **M4 · Release hygiene (PLAN R9) not met.** README lists `screenshots/  发布用截图（10 款主题，1920×1080）` and says
  "发布用截图在 `screenshots/`" — directory does not exist; `.gitignore` does not exist; author-side files embed the personal
  absolute path `%USERPROFILE%\…`: `verify.mjs:8` (`ROOT`) and `:1204`, `results.json` 44×, each `run-round*.log` 21×.
  README/NOTICE/docs/index.html/core/themes are clean (0 hits). Fix: create/redact or exclude before push.

## 4. Findings — MINOR

- **m1** README "约 414 KB、5,350 余行" → actual 424,498 B (= 414.5 KiB ✓) and **5,411 lines** (count stale by ~60).
- **m2** README lists five badge states; `core:1108` also renders `● 真实数据（缓存 HH:MM） · 部分源异常` (recorded in REPORT C13).
- **m3** Canonical credit strings never rendered: `meta.attribution` (`core:840-845`, exact "Weather data by Open-Meteo.com" /
  "Weather data by RainViewer") is defined but the shell never uses it (attr bar `core:157`, `renderInfo` `core:1317-1360`).
  NOTICE §1/§2 describe those verbatim strings as what the page displays. Render them (drawer + bar).
- **m4** "单次刷新共 11 个请求，上限 14" (README, DATA-SOURCES §8) is a design budget, not enforced: `fetchOne` `core:983-1000`
  retries each failed request once after 500 ms → up to 22 requests per refresh under transient failure; the retry is undocumented.
- **m5** Headline freshness during prolonged partial failure: `core:1136` bumps `updatedAt` to now whenever *any* source succeeds, even if
  `forecast` keeps failing; station freshness (`battery`, `core:1090`) and the re-saved cache `savedAt` (`core:1140`) inherit that.
  Per-source `updatedAt` stays truthful (`core:1132`) and the badge says "部分源异常".
- **m6** `core:1041` always logs "<源> 获取失败 · 保留上次真实值", also on first-load failures where nothing was retained.
- **m7** Cache badge shows only HH:MM (`core:1108`); a <12 h cache from yesterday evening reads "真实数据（缓存 20:00）" next morning.
- **m8** Shell still carries the removed wording in English: `core:639` `en: 'RADIOSONDE FACTORY'` (button tooltip + drawer) vs the theme's
  own note title "数据装配车间 · DATA ASSEMBLY". Contradicts R5.
- **m9** README "前 10 城映射到 cities" is inaccurate: `cities` is matched **by name** (`core:1089`) and excludes 邵阳 / 张家界 (positions 5 and 8).
- **m10** README: RainViewer tile "只用于状态和缩略展示" — no theme displays the tile or the GIBS image (`tileUrl` / `satImagery`: 0 references
  in all 10 themes). Say "仅用于状态探测" (DATA-SOURCES §5.3 already says "可供").
- **m11** README: "`ik2` … park.html 第 73 到 78 行，共 6 行" → `ik2` is lines **75–80** (73–74 are `v3len`/`v3n`); the count 6 is right.
- **m12** `ion` keeps legacy network labels for relabelled values: "丢包率" ← `ops.packetLoss` (source failure ratio), "队列深度" ←
  `ops.queueDepth` (0/1 in flight) (`ion:228-231`). Contract §5 ops relabel (失败率 / 进行中) was applied in `ops` and `park` only.
- **m13** Standard tags: literal "US EPA" appears in 1 theme only (`neural`); the AQI readouts of the other themes carry no standard tag
  (disclosed only in drawer/README). `paper` shows an 8-point wind text (`windText`, `paper` `aqiLevel` neighbour) while README documents 16-point.
- **m14** Demo mode: `state.warningsTotal = 4` (simulator) while `meta.counts.hunanWarnings = 0` (`core:846`; REPORT C13 offline meta).
- **m15** C12 independent-temperature tolerance is 2.5 ℃ (current) / 3 ℃ (hourly) (`verify:1009-1010`) vs "≤ 2 ℃" in CONTRACT §6. Recorded delta 0.
- **m16** 🔶 Attribution completeness: the GIBS layer is JMA Himawari-9 imagery; NOTICE §3 / DATA-SOURCES §6.3 call it "NASA 公开数据（公有领域）"
  and credit NASA only. Adding "Himawari-8/9 · JMA (via NASA GIBS)" would be safer. Based on general knowledge, not re-checked online.
- **m17** Undocumented fixed floor: `core:930` returns 5 dBZ when no grid point has rain (README documents only Z = 200R^1.6).
  README's hq row lists a HUD element "城市风险"; the literal 风险 does not occur in `hq.html` (may be English-labelled) ⚠️.
- **m18** Provenance: README.md was modified at 18:26:26Z, after both rounds (last run ended 18:24:40Z; C10 measured 27,434 B, file is now
  27,665 B), so "14/14 PASS incl. C10" was earned on an earlier README revision. I re-checked C10's README conditions by hand on the current file: all hold.

## 5. What was verified as correct (✅)

### 5.1 Data layer (`core.html` read in full)

- Single network seam: exactly 1 `fetch(` in `index.html`; 0 `XMLHttpRequest` / `WebSocket` / `sendBeacon` / `new Image(` / `eval(` /
  `new Function` / dynamic `import(` / `Math.random` / `three.js` / `<script src>` / `<link stylesheet>`; themes contain 0 `fetch(`.
- `fetchOne` `core:983-1000`: 2 attempts, `AbortSignal.timeout(12000)` per attempt, 500 ms pause, `cache:'no-store'`.
- `refresh` `core:1113-1153`: in-flight guard; manual throttle 30 s (`:1116`); auto interval 300 s (`:1117`); backoff 60 s (`:1118`);
  `navigator.onLine === false` → all sources rejected locally, **zero requests** (`:1125-1126`); `Promise.allSettled` over 9 sources (`:1127`).
- Auto timer skips hidden documents (`core:1174`); `visibilitychange` refresh only if >300 s since last success (`core:1175`).
- `startData` `core:1154-1167`: cache applied only if `0 ≤ age < 12 h`, as `origin:'cache'`, `loading:true`; demo entered only when no
  forecast part and no cache exist (`core:1142-1145`); stale reason strings match REPORT verbatim.
- Live step: `core:437` only advances `s.t` and the Beijing clock (`Intl` Asia/Shanghai on `Date.now()`); no simulated evolution.
- Nominal request count per refresh = 11 (`core:1001-1024`), matching README.

### 5.2 Normalisers

- **Forecast** `core:877-909`: idx = hourly index of `current.time` hour; `hourly = slice(idx, idx+24)`; `precip24 = Σ precipitation[idx-24..idx-1]`;
  `tempChange24h = T[idx] − T[idx-24]`; `pressureChange3h = P[idx] − P[idx-3]`; visibility m→km; UV/dew from current hour;
  daily = dates ≥ today, max 7; weekday via `getUTCDay()`; every missing value → `null` (nothing invented).
- **Recorded sanity** (results.json round 2): `hourly[0]` = "02:00", Beijing hour 2 ✓; 24 items 02:00→01:00; windDir 336 → 北西北, 325 → 西北
  (÷22.5 rules ✓); wind 3.14 → Bft 2, 4.71 → Bft 3 (threshold table ✓); code 53 → 毛毛雨 (WMO table ✓); T 0.8 / RH 95 / dew 0.2 consistent;
  daily 7 rows 周三 12-16 … 周二 12-22 (2026-12-16 is a Wednesday ✓), `aqi: null`, sunrise 07:12 / sunset 17:34 plausible for Changsha;
  today's hourly max 2.1 = daily high 2.1. Independent Open-Meteo check: current 0.8 vs 0.8, hourly 0.9 vs 0.9 (Δ = 0).
- **Air** `core:910-913`: direct `us_aqi` / pollutant mapping; labelled `US EPA (Open-Meteo/CAMS)` in `meta.aqiStandard`, drawer, README.
- **Grid** `core:922-931`: cells only for ≥ 0.1 mm; x,y normalised; dBZ = 10·log10(200·R^1.6) (Z = 200R^1.6 ✓); `echoTop: null`.
- **Alarm** `core:933-944`: `HUNAN_RE` (湖南 + 14 names) → regex → `WARN_LEVEL` keys 红色/橙色/黄色/蓝色 = regex alternatives →
  red/orange/yellow/blue, consistent with `LEVEL_RANK` `core:230`; sort level desc then newest first; `warnings = all.slice(0,4)`.
  Recorded warnings (4): 湘西…永顺县 暴雪橙色 12-15 23:16, 岳阳市华容县 暴雪黄色 12-16 00:40, 岳阳市 暴雪黄色 12-16 00:40,
  岳阳市华容县 道路结冰黄色 12-15 23:30 — valid levels, correct type/area/time parsing, correct ordering; `warningsTotal` 42 ≥ 4.
- **Typhoon** `core:1012-1015`, `core:950-966`: list → first non-`stop` else `list[0]`; JSONP via first `{`…last `}`; points from `ty[8]`;
  lon `[4]` lat `[5]` pressure `[6]` wind `[7]` level `[3]` moveDir `[8]` → `COMPASS_DEG` number moveSpeed `[9]`; forecast = last point
  `[11].BABJ` (else first agency) `[lead, issue, lon, lat, pressure, wind, agency, level]` → correct indices; 0..N allowed.
  Recorded: 查帕卡, `active:false`, track 33, forecast 1 (matches recon sample).
- **RainViewer / GIBS**: frames list + single fixed z5 tile (`core:967-971`), single GIBS tile (`core:1020-1021`); both only drive status.
- **Satellites** `core:973-982`: HIMAWARI-9 正常/降级 from tile probe, FY-4B/4A/3G/3F `未接入`, latency `null`; **lightning** always `[]` (`core:1095`).

### 5.3 Badge / drawer / attribution wording

- Badge `core:1103-1112`: DEMO badge only when `mode !== 'live'`; cache and partial-failure states labelled honestly.
- Drawer `core:1322`: "非官方发布渠道，不得用于预警发布、防灾决策或航海/航空等安全关键用途 … 雷电…未接入；AQI 为 US EPA 标准；降水回波为格点降水推算".
  `core:1326` per-source status/latency/bytes/update time + licence link; `core:1329-1330` limits (HJ 633, grid ≠ station, non-official NMC API, cache ≤ 12 h, stale semantics).
- No "上线 / 投入使用 / 试运行 / 业务化 / operational" wording in README, NOTICE, docs, index.html (only PLAN R10 "GitHub 开源上线" and CONTRACT "上线态").
- MIT LICENSE complete; NOTICE §1–§4 consistent with DATA-SOURCES and RECON; HALOFLUX acknowledged as inspiration only (but see M1).

### 5.4 REPORT ↔ logs ↔ results.json

- Both logs: 14 × `[PASS] C1…C14`, `CONSOLE_ERRORS 0 PAGE_ERRORS 0`, `CONSOLE_WARNINGS 0`, `NON_FILE_REQUESTS 232`, `INVALID []`,
  `SUMMARY … total=14 pass=14 fail=0 … externalHosts=7 screenshots=10 exitCode=0`. results.json `roundSummaries` carries both runs
  (18:18:55–18:21:23Z and 18:22:12–18:24:40Z), identical histograms.
- Host histogram (both rounds): api.open-meteo.com 66, air-quality-api.open-meteo.com 44, www.nmc.cn 22, typhoon.nmc.cn 39,
  api.rainviewer.com 22, gibs.earthdata.nasa.gov 22, tilecache.rainviewer.com 17 (Σ 232). Arithmetic: 17 full 11-request cycles
  + 5 cycles in which only the first request of the two dependent sources was issued 🔶 (page loads closed/reloaded mid-flight, e.g.
  `verify:267-268`, `794-797`); no retries occurred; offline contexts contributed 0 requests (consistent with `externalRequests: 0` in C13).
- REPORT's 14 durations, 10 PNG byte sizes, PIL statistics, live diagnostics, C13/C14 blocks equal round-2 log / results.json values.
- `fieldsFilled 105 = fieldsTotal 105` re-derived from the code (29 current + 10×4 cities + 12×3 stations).

### 5.5 Verifier C1–C14 (`verify.mjs` read in full)

| Check | Meaningful? | Notes |
|---|---|---|
| C1 | yes | static patterns + URL-literal whitelist (`verify:230-262`); runtime gates over **all** contexts: every non-file request must be http(s)+whitelisted, ≥1 request, ≥3 hosts, 0 console errors/warnings (`verify:1125-1164`) |
| C2 / C3 | yes | 10 templates, open shadow roots, lazy idempotent mount |
| C4 | yes | per-theme mount, FPS sample, non-blank 1920×1080, no context-lost; **park**: `.park-notice` hidden + WebGL context active (`verify:303-314`, `401-407`) |
| C5 | yes | strict: all 25 numeric current fields finite, every city temp **and aqi** finite, every station temp finite → air/citiesAir/citiesForecast failures cannot pass |
| C6 | yes | live `step` does not mutate `current.temp`; badge "真实数据" and not "模拟数据"; drawer terms; 4 attribution links |
| C7 | yes | 3-strike state machine, DPR 0.75, toast, cap at max level, streak reset, **MAJ-1** hidden-window regression (`verify:622-665`) |
| C8 | yes | host-hidden and `document.hidden` freeze frames and `sim.t`; resume ≤ 2 s with `lastDt ≤ 0.051` |
| C9 | yes | all themes `reducedMotion` true / `motion` 0.35; clock keeps advancing; 0 errors |
| C10 | yes (keyword-level) | README bold disclaimer, sections, ids, ≥10 theme and mapping rows, attribution hosts; LICENSE "MIT"; NOTICE terms. Does not look at the artifact's name |
| C12 | yes | critical sources forecast/air/citiesForecast/citiesAir/grid **hard-asserted ok** (`verify:965-967`); optional sources tolerated only with `stale`, `staleReason`, badge degradation, `ok:false/status:error` (`verify:969-979`); independent Open-Meteo comparison; hour ±1; daily consecutive; valid warning levels (`verify:1022-1026`); no `NaN`/`undefined`; no visible "模拟数据" |
| C13 | yes | `setOffline(true)` + abort: demo badge, 0 requests, 0 errors; cache context: `origin:'cache'`, `stale:true`, temp == previous live, badge "缓存", 0 requests |
| C14 | yes | forced refresh issues 11 requests (≤14), second is `throttled` with 0 requests, toast, cache key present |
| exit code | yes | 0 only if 14 results and 0 failures (`verify:1222`) |

Not exercised by the suite (verified by code reading only, 🔶): `navigator.onLine === true` with a dead network; 30 s throttle
expiry; 300 s auto refresh; 60 s backoff; 12 h cache expiry; retry path; `null` rendering (only `NaN`/`undefined` are searched).

### 5.6 Theme spot-check (fragments)

| theme | evidence | result |
|---|---|---|
| spider | KPI ← `warningsTotal` (`spider:366`); lightning "雷电定位 · 未接入（无公开免密源）" (`spider:367`); panel "降水回波（格点）" (`spider:202`); `typhoon.forecast` array-guarded | OK (KPI label inherits M3) |
| hq | `total = warningsTotal ?? warnings.length` (`hq:417`); satellites rendered via `unit(v.latency,1,'s')` (helper not read ⚠️) | OK |
| neural | "数据完整度 %", "管线延迟 ms", "数据记录"; null latency → `--` | OK |
| factory | lines "成功率 %" + "条/s" from state | OK (static tolerance-band labels are schematic) |
| ops | KPIs 本轮数据量 / 总延迟 / 失败率 / 进行中 / 本轮成功率; "卫星数据源 · 5 路"; note documents the mapping | OK |
| ion | "雷电定位 · 未接入 / UNAVAILABLE" (`ion:231`); sat latency `--`; PM10/O₃/NO₂ from state | OK except m12 |
| paper | empty warnings "当前无湖南生效预警"; dynamic 实时数据 / 离线演示; AQI level names on US index (breakpoints identical to HJ 633) | OK (m13) |
| loom | `echoTop` null → `--`; notes say so | OK |
| park | empty-warning message with `warningsTotal` (`park:349`); sat latency `--`; LIVE/DEMO mode label | OK |
| forge | null-safe `fixed(v,d,'--')`, empty cells message, sat latency `--`, lightning 未接入 | **FAIL — C-1** |

No residue of 探空仪 / 湘江气象大模型 / 在轨卫星 / FY SERIES / SIMULATED in themes; "模拟" survives only in dynamic demo labels.

## 6. Re-check path to PASS

1. Fix C-1 in `_work/themes/forge.html` (remove/neutralise the two wind-ring radii elements and the "风圈 7 / 10 / 12 级" legend), re-assemble.  (Quick)
2. Apply the product name to `<title>`, brand and verify banner (M1); fix m8 while there.  (Quick)
3. Redo the multimodal visual QA on the new real-data screenshots and overwrite VISUAL-QA.md (M2).  (Short)
4. Reword `warningsTotal` everywhere or extend the fetch (M3); create `screenshots/` + `.gitignore` and redact/exclude `_work/verify`
   personal paths (M4); sweep m1–m18 doc wording.  (Short)
5. Re-run two verify rounds **after** the last README edit (m18), confirm C1–C14 14/14 twice with 0 errors, then re-dispatch oracle.

## 7. Unverified assumptions

1. No network access was used; provider terms (Open-Meteo CC BY 4.0, RainViewer, NASA GIBS/JMA, NMC) are assessed from RECON/NOTICE/docs plus background knowledge, not re-checked against the providers' current pages.
2. Screenshots were not viewed (this model cannot read images); all visual statements rely on PIL statistics, C4/C12 DOM checks and a VISUAL-QA that predates the real-data build.
3. Runtime behaviour is taken from the recorded round-2 `results.json` and both logs; round-1's detailed evidence file was overwritten by round 2 (only its summary record and log remain).
4. Themes were reviewed through targeted greps and extracted fragments, not line by line; static numeric placeholders were searched only in elements whose text starts with a digit, so other kinds of hard-coded display values cannot be excluded.
5. `navigator.onLine === true` with failing network, throttle expiry, 300 s auto refresh, 60 s backoff, 12 h cache expiry and the retry path are confirmed by code reading only.
6. The "5 interrupted cycles" explanation of the 232-request histogram is an inference; the totals themselves are exact.
7. `hq`'s `unit()` null handling, the "城市风险" label, `_work/verify/smoke.mjs`, `_work/assemble.mjs` contents and `docs/DATA-SOURCES.md` lines 376–377 were not read.
8. JMA/Himawari attribution (m16) is an observation from general knowledge.

## 8. Method notes

- Budget used: 35 tool calls of 45 (incl. this file). No project file other than this report was written.
- One scratch file was created outside the project for UTF-8 safe script output and left in place:
  `%USERPROFILE%\AppData\Local\Temp\opencode\oracle_realdata_probe.txt` (not evidence; safe to delete).
- Mechanical checks were run with read-only `node -e` scripts (index == core + themes equality; pattern counts; path/secret scan; mtime table).

---

## Addendum — post-audit fix confirmation (U-20261216-07, second pass)

- date: 2026-12-16 · reviewer: GLM-5.4 · budget used: 12 of 20 tool calls · only this file was edited
- re-audited build: `index.html` 429,596 B, 5,439 lines, sha256 prefix `f9b3379025f012e3`, mtime 2026-12-15 19:29:26Z.
  Mechanically re-proven equal to `core.html` head + the 10 byte-verbatim theme fragments + tail.
- Build timeline (UTC): core 19:29:20 → index 19:29:26 → README 19:29:31 → round 1 19:30:21–19:32:43 → round 2 19:33:39–19:35:58 → REPORT 19:36:28.
  Both rounds therefore ran on the current artifact, with the current `verify.mjs` (19:19:19) and the current README
  (C10 measured 30,376 B = current size; `README_PENDING false` in both rounds). Item 5/7 of the update is confirmed.
- Line references: `core:L`, `verify:L`, `<theme>:L` as above. Core lines ≥ 172 now sit ≈ 3986 lines lower in `index.html`.

### Verdict

ORACLE_VERDICT_REALDATA_AFTER_FIXES: PASS

Scope of this PASS: the fixes for C-1, M1, M3 and the MINOR items are implemented as described, introduce no fabricated or
mislabelled live value, and the recorded verification is sound. Two release gates are still **OPEN** and could not be
verified at read time — they are not defects of the audited artifact, but shipping before they close would contradict
PLAN R7–R9:

- **G1 (was M2) · Visual QA of the real-data build is still pending.** `_work/verify/VISUAL-QA-REALDATA.md` does not exist at read time;
  the only file, `VISUAL-QA.md` (mtime 15:53:43Z), still certifies the simulated build ("● 模拟数据 SIMULATED", "factory 探空仪工厂", 台风「海葵」).
  Must be produced on the current `_work/shots/*.png` and PASS before SHIP.
- **G2 (was M4) · Release hygiene is deferred to packaging.** `screenshots/` and `.gitignore` still do not exist although
  README:191/207 and R9 list them; personal absolute paths remain in `verify.mjs:8`, `:1265`, `results.json`, both run logs and —
  new since the fix — inside `REPORT.md` (42 path hits, 45 `haloflux` hits via the embedded logs). Sanitise or omit when staging.

### Fixes confirmed (✅)

| Finding | Evidence | Status |
|---|---|---|
| C-1 forge wind rings | Legacy strings `250km/120km/55km/200–300/80–150/30–80` now 0× in `forge.html`; static numeric km labels 0. Defaults are honest (`forge:171`, `:177` "风圈 · 暂无数据"; `forge:178` `hidden`; `forge:223-227` `visibility="hidden"`). Real data path: `normalizeWindCircles` `core:951-954` parses NMC `point[10]` rows `[code,q1,q2,q3,q4,…]` → `{code, quad[4]}` (non-arrays and empty codes dropped, missing values `null`), applied to the latest point (`core:969`) and every track point (`core:964`). Forge: `windCircles()` helper `forge:257`; caption/legend/chips from data only, chips hidden when none, max 3 listed (`forge:370`); rings `ring7/10/12` ↔ `30/50/64KTS` shown only when that code exists (`forge:390`), radius = quadrant mean × map scale (`forge:397`); forecast cleared for `active===false` (`forge:389`). Recorded: `windCircles=[{30KTS,[300,280,220,300]},{50KTS,[80,60,120,100]}]`. New C12 assertions `verify:1030-1047` (array, non-empty code, 4 finite quad values, forbidden legacy quads) and `verify:1064-1073` (per-theme visible legacy terms) — recorded `legacyVisibleHitsByTheme: {}`, `forbiddenLegacyWindCircleHits: []`. | **CLOSED** |
| M1 branding | `core:7` `<title>天枢气象 · TIANSHU METEOROLOGICAL MESH</title>`; `core:139-140` brand `天枢气象` / `TIANSHU METEOROLOGICAL MESH` (hover "气象态势中枢"); `index.html`: `haloflux` 0×, `RADIOSONDE` 0×. README:19 matches. | **CLOSED** (author-side residue → n1) |
| M3 warningsTotal | `ALARM_URL` `core:809` now `pageSize=1500` (single request, frequency unchanged at 1 per 300 s). README:34/53/95 and DATA-SOURCES:18/173/176/197 updated, including the honest cap note (>1500 → overflow missed). Recorded: `nationalWarnings 1214`, `hunanWarnings 172` (was 42 on the 200-record page); top-4 all orange 湘西州 counties, correctly ordered. | **CLOSED** (residual notes n6) |
| m1 README numbers | README:3 "429,596 字节、5,439 行" = exact. | CLOSED |
| m2 badge states | README:19 lists 7 states = code (`core:1111-1113`). | CLOSED |
| m3 credit strings | `#hf-attr` `core:157` shows verbatim "Weather data by Open-Meteo.com" / "Weather data by RainViewer" / "NASA EOSDIS GIBS" / "中央气象台", each linked, `rel=noopener`; drawer renders `meta.attribution` (`core:1334-1336`). README:20/179, DATA-SOURCES:366 match. | CLOSED |
| m4 retry budget | `fetchOne` `core:987-1004` unchanged (2 attempts × 12 s, 500 ms pause). README:97/162 and DATA-SOURCES:23/348 now state 11 normal / 22 worst-case / 0 offline — arithmetic holds (2 × 11 nominal requests; dependent second requests are skipped when the first fails twice). | CLOSED (PLAN text → n5) |
| m5 freshness | `primaryApplied` (`core:1140`) = forecast **and** air succeeded; `updatedAt = primaryApplied ? now : previous` (`core:1142`); `lastAttemptAt` set at every attempt start (`core:1125`, `core:836`); cache written only with non-null `updatedAt` as `savedAt` (`core:1146`); `updatedLabel` null-safe (`core:1101`). README:154-155, DATA-SOURCES:343/350 describe exactly this. | CLOSED |
| m8, m9, m10, m11, m12 | `RADIOSONDE FACTORY` gone; README:31/52 cities-by-name (excl. 邵阳/张家界); README:36 RainViewer tile "不渲染"; README:112 `ik2` lines 75–80; `ion:34` labels 失败率 / 进行中 (丢包率 / 队列深度 0×). | CLOSED |
| Additional fixes | FPS warm-up `core:746`/`core:753`: no reset on `rawDt > 0.25`, decrement capped at 0.1 s/frame — consistent with README's "three cases re-warm" text, no degradation-logic change (C7/C8 pass both rounds). `hq:429-432`: 暂无数据 / 活跃 / 已停编, "已停编 · 无预报" (`hq:443`), matches DATA-SOURCES:257. `ops:156`/`ops:395`: "数据源明细" lists real per-source status/ms/bytes/load. | OK |

### Recorded verification re-checked (✅)

- `results.json` / both logs / `REPORT.md`: both rounds 14 × PASS, `exitCode 0`, console errors 0, warnings 0, page errors 0,
  `INVALID []`, 10 screenshots; requests 229 (round 1) and 232 (round 2) over the same 7 hosts.
  Histogram still arithmetically consistent: open-meteo 66 = 3 × 22 cycles; round 2 typhoon 39 / tile 17 = 17 full + 5 interrupted
  cycles, round 1 typhoon 38 / tile 15 = 15 full + 7 interrupted; no retries; offline contexts 0 requests. 🔶 interrupted cycles = page loads closed mid-flight.
- C12: Beijing hour 3 = `hourly[0]` hour 3; independent Open-Meteo 0.6 / 0.6 ℃ and 0.6 / 0.6 ℃ (Δ 0); `updatedAgeMs 2449`; all 9 sources ok.
- C13: offline demo badge, 0 requests, 0 errors; cache restore `origin:'cache'`, `stale:true`, temp 0.6 = previous live, badge "真实数据（缓存 03:35） · 部分源异常".
- C14: forced refresh 11 requests, second click `throttled` with 0 requests. `cacheBytes` 77,333 (larger because the full Hunan list is cached; well under quota).
- `REPORT.md`: 606 newline-terminated lines, 0 NUL bytes, embedded round logs (lines 505–605) are clean UTF-8 with banner, 14 PASS lines, console and request lines.

### Remaining findings

**CRITICAL** — none.

**MAJOR (open release gates, not regressions)** — G1 and G2 above. For G1, also check the enlarged attribution bar: ~83 characters at 10 px monospace
(≈ 550–600 px wide, `core:157`, `core:64-66`) pinned bottom-left may now cover bottom-left HUD content of some themes; this cannot be judged without viewing the screenshots.

**MINOR (new or carried over; none blocks the verdict)**

- **n1** Old brand survives in author-side verifier output: `verify.mjs:1261` header `# Tianshu acceptance failures` and the console banner `TIANSHU_ACCEPTANCE`,
  now embedded in `REPORT.md:500/511/561`. Cosmetic; sanitise with G2.
- **n2** `forge:160` placeholder defaults still read `海葵` / `#2625` (the simulator's typhoon). They are overwritten on the first HUD update (`forge:370`) but should be neutral (`—` / `#----`); `海葵` is not in C12's legacy-term list.
- **n3** `ion:34` label ` ingest /s` is fed `ops.ingestRate` = bytes of this round (not records/s). Remaining piece of the old m12.
- **n4** README:113 still lists a hq HUD element "城市风险"; the panel is titled "城市预警与降水排行 · TOP 8" (`hq:359`) and the literal 风险 does not occur in `hq.html`.
- **n5** PLAN-REALDATA.md:9 (R2) and :50 still require "单次刷新 ≤14 请求", while README/docs now document 22 worst-case with retry. Reconcile the acceptance text (or drop the retry) so R2 is not formally unmet.
- **n6** `warningsTotal`: no runtime truncation flag if NMC's count ever exceeds 1500 (disclosed in DATA-SOURCES:176; consider `meta.counts.alarmTruncated = list.length < page.count`); the strict title regex still drops "继续发布 / 升级发布" style titles (README:95 "命中的湖南条目" is acceptable wording); the 1500-record payload every 300 s is much larger than the recon's 31 KB — frequency unchanged, so still low-rate.
- **n7** C12's forbidden-quad set (`verify:1033-1039`, e.g. `[300,300,300,300]`) would false-FAIL on a legitimately symmetric real NMC circle. Low probability; matching source strings instead of data values would be safer.
- **n8** Wording: `forge` caption "风圈 · NMC 实况（四象限 km）" refers to the last point of a typhoon stopped on 2026-11-11 (context labels 已停编 are present); "末点" would be clearer. README:96 "按真实半径画环" — rings use the quadrant **mean**, clamped to 7–58 / 40 / 26 px (`forge:397`), so proportional, not to scale.
- **n9** Carried over, unaddressed: cache badge shows HH:MM only (`core:1112`); "US EPA" tag only in `neural`; 8-point wind text in `paper`/`forge` vs README's 16-point; C12 tolerance 2.5 / 3 ℃ (`verify:1059-1060`) vs CONTRACT ≤ 2 ℃; JMA/Himawari credit not added (NOTICE unchanged; README:37/179 "公有领域"); 5 dBZ floor still undocumented; README:19's suffix-less cache badge is practically unreachable (boot applies the cache with `loading:true`).
- **n10** Not re-checked this pass (no evidence of change): failure-log wording (`core` recordLiveEvents), demo-mode count mismatch.

### Not verified in this pass (⚠️ / 🔶)

1. Screenshots were not viewed (this model cannot read images); G1 is entirely open.
2. "Hunan 172 exact vs independent filter" and the "hash match" of the embedded logs are taken from the update, not reproduced offline.
3. The "ops heatmap 8-row" change was not located (no `heat` identifier in `ops.html`); the "数据源明细" block was confirmed instead.
4. Themes were re-checked by targeted extraction (C-1 files line by line, others by pattern), not in full.
