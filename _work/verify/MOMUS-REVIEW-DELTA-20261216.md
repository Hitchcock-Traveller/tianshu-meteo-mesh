# MOMUS adversarial delta review — 2026-12-16

- Reviewer: Kimi, adversarial delta release review
- modelID: `kimi-coding/k3.1-pro`
- Baseline: prior Momus SHIP for 758,982-byte build `33d23a6a…`
- Candidate: `index.html`, 760,128 bytes, SHA-256 `e590ea39be8b4d7db7f0268143d8ba31958389724987a93b157ec2b1276ece84`
- Verdict: **SHIP** — 0 BLOCKER / 0 MAJOR; minor documentation and known UX conditions remain.
- Open items: sanitized publish-repository sync and Pages smoke; real-GPU performance remains unmeasured; Oracle has not issued a delta verdict.
- Conditions: deploy exactly the measured candidate hash; preserve `.git`/`.nojekyll` during manual sync; post-push test 1920×1080 and 1600×900, all theme switches, console/network, OPS/topbar and CAD themes. Do not represent the old Oracle REVISE as approval of this candidate.

## Reviewed inputs — measured SHA-256

Paths are relative to `.\`.

```text
index.html  e590ea39be8b4d7db7f0268143d8ba31958389724987a93b157ec2b1276ece84
_work/verify/MOMUS-REVIEW-20261216.md  60bca53dbf2fdd864f0758ff80e53e6447d19fea494800d4cf6af4e8a200979c
_work/verify/ORACLE-REVIEW-20261216.md  f848f52cf0b3e87fedf7260011bce92ca6a9eae2e46f50c403af386ff126dcfd
_work/verify/FINAL-QA-20261216.md  f077295167545de70375b5d3065c739b236d477d56c918774a10b5fbcd28bb83
_work/verify/round-1-summary.json  7b8360f13931491f6df3833e45a54057423dfa37ca8a7cb320cc1e9b88f00689
_work/verify/round-2-summary.json  b2b58be9b966700e3f3bd0ec13eeb6ea36563fdffd18d89525c3ed6fd3403433
_work/verify/run-round1.log  6ce236ad83554e64792b26495fda11401547854e24d4a7384b6c45cb1feed29e
_work/verify/run-round2.log  c257d31a5a918026fee2393d5562cbe396aec1adf3c6acf2668d0e37be2fd60d
_work/verify/REPORT.md  3ed728fe2c60af411b6d6cee964d253997ae6ec011e2122cfe52526380434986
_work/verify/layout-audit-results.json  1d042b11e2bc32fff93f46ac59a1cfe931f3b76af4ee5b8b67634982b3e7311e
_work/verify/layout-summary.json  58b9ff3329f70975a908fa19b0cd70967bbfc657e6abfd9c9532e4a0697f04b9
_work/verify/width-shots-results.json  db7ec8fe0b0c0dae61a5c6537b3edb9fde3a4bf2d47dc1a4849340e3c244951c
_work/models/PROVENANCE.json  5fa424d5504b1b9f97462bed02aa2a9eba08b3f0580a20401750c5084106f0be
HANDOFF-20261216-tianshu.md  8b5b3b4d04513284af0cd0aed79eaad90e6957e249632f592eeca9534d8a79fa
README.md  4a479187d61ad9a4b81f9db4823a30700871ceaeafc8ed3fa76108bdd3dd7eb3
_work/shots2/layout-ops-1600.png  032166bceaa68d02c85ceb5e23004a7c6edfebd85ea18f70512458d9dc9ba131
_work/shots2/width-forge-1366x768.png  bbdde6e9c84a6cee35722b68330a443ca93017d792bd96dae443e71c4fcfd51a
_work/shots2/width-loom-1366x768.png  e476c57cf703b3854b225f535dd69499698abfd99091b627b15f8a18d73eef29
_work/shots2/width-hq-1280x720.png  035dcc6405e415abe0f8a6b04fdad743a2e896c8b0804793bf51249357437119
_work/shots2/cad-factory-1920.png  1fee585aef3f53e114a8f7dd47a1560a5de872114271aa077769c027e1bd20d0
_work/shots2/cad-park-1920.png  3cd5301b902eaf45894c9857b2765fa4c4ee6bf48d2f829e355d3360adaa0e41
_work/shots2/cad-hq-1920.png  b86bd3165335c507a569caa94fd4443ea88c8fded10a992a8f9a4ccc553c7b1f
```

## Q1 — changes preserve the three requirements

**Yes. No new blocking visual or functional regression found.**

1. **Factory/park/HQ modeling preserved.** Fresh CAD screenshots still show the same recognizable component-level conveyors/arms/pods, park instruments, and HQ courtyard/towers/core. Inline CAD blocks remain in final HTML. `PROVENANCE.json` now records source, STEP, sidecar and gate hashes and `overall=PASS` for all 13 components. Final HQ/park CAD JSON explicitly identifies `indexBytes=760128`; final QA records all three final-build checks as PASS.
2. **OPS remains non-green internally and legible.** The fresh 1600 screenshot retains the navy/ice-blue palette, visible waterfall/footer and readable KPI/log/chart hierarchy. The shared LIVE badge remains green by disclosed shell-level design.
3. **Topbar and other display fixes improved.** Final HTML has revised breakpoints at lines 82–87 and actual `fitTopbar()` overflow escalation at 5217–5226, called at boot and font readiness at 5553–5554. The audit now sets `OWNED` to all ten IDs, includes 28 sweep widths, adds neural/loom/spider/Forge-annotation selectors, and computes real pass/fail for every theme/viewport.
4. **Forge/Loom fixes are visible.** At 1366×768 the Forge accretion annotation is clear of the right panel; `width-shots-results.json` records `forgeAnnOverlap=false` at both tested Forge sizes. Loom’s right content is reachable through its panel rather than hidden by fixed clipping.
5. The 1280×720 HQ title wraps awkwardly and some dense panels begin scrolled/clipped below the fold, but their content is scroll-reachable and disclosed. This is not a new blocking collision.

## Q2 — evidence consistency for the final build

**Consistent in material respects.**

- Measured candidate bytes and full hash exactly match the dispatch, FINAL-QA and HANDOFF.
- Both new raw summaries show 14/14 PASS, exit 0, zero console errors/warnings/page errors and zero invalid requests. Current request totals are **233/224**, with seven whitelisted hosts.
- `run-round1.log` and `run-round2.log` contain matching durations, screenshot byte counts, FPS and summary lines; `REPORT.md:508-606` embeds those fresh logs rather than the old December 15 logs.
- Raw layout audit ends with empty topbar, sweep, panel and console failure arrays and `pass=true`. `layout-summary.json:1738-1982` discloses inner scrolling quantitatively: worst examples include HQ 63.2%, Forge 58.3%, OPS 50.8% at 1280×720; 1920×1080 has none.
- These are auto-scroll containers, not unreachable `overflow:hidden` losses. The disclosure resolves the prior evidence underreporting; it does not claim all content is simultaneously visible.

### Minor inconsistencies retained

- A logical line reader reports **5,566** content lines; the assembler’s split-field convention reports **5,567** because of the trailing empty field. The same cosmetic convention explains FINAL-QA’s 607 versus REPORT’s 606 readable lines. Artifact identity is unaffected.
- HANDOFF §3 includes the legacy sequence “232/233 与 224”; the current two rounds are unambiguously 233/224 in raw summaries/logs. Remove the stray 232 in a future documentation cleanup.
- ORACLE-REVIEW remains the historical review of the **758,982-byte** build with final verdict REVISE and stale “Momus pending” text. FINAL-QA/HANDOFF correctly call it the first round and request delta confirmation; it is not final-build approval.

## Findings

### BLOCKER

None.

### MAJOR

None.

### MINOR

1. Heavy but reachable inner scrolling remains at short heights, and HQ’s narrow title wrapping is inelegant. It is now explicitly disclosed and does not violate the “cannot fully display” prohibition.
2. Minor line-count wording and the stray HANDOFF request count should be cleaned up; neither changes the candidate or test result.
3. Oracle delta signoff and actual deployment remain open process items.
4. Previously accepted conditions persist: global green LIVE badge, transient downgrade toast, compound STEP solids/visual LOD, SwiftShader-only FPS, and no HTML/TS/Biome LSP.

## Falsification paths

1. **Artifact identity challenge:** independently measured final HTML size and SHA-256 rather than trusting the dispatch. A stale or different candidate would fail immediately; it matched exactly.
2. **Fresh-log challenge:** compared both summaries with both raw logs and the embedded REPORT copies, including durations, request totals and screenshot sizes. Old-log reuse or fabricated summary values would diverge; current files agree at 233/224 and 14/14.
3. **Audit-semantics challenge:** inspected the updated audit’s `OWNED`, selector map, per-theme `pass`, summary aggregation and exit code, then checked raw final failures. This specifically tests whether the prior owned-only/no-selector weakness was actually fixed; it was.
4. **Visual regression challenge:** directly read the fresh OPS, Forge, Loom, HQ and three CAD screenshots. The former Forge annotation collision, topbar collision, missing CAD geometry or a new panel overlap would be visible; no blocking regression appeared.
5. **Scroll-disclosure challenge:** read `scrollablePanelsWorst` rather than accepting “fully fits.” This falsified any interpretation of simultaneous full visibility at short heights, but confirmed the documented behavior is reachable inner scrolling, with measured worst-case percentages.

## Q3 — final delta recommendation

**SHIP the 760,128-byte candidate.** Perform a sanitized manual sync and post-Pages smoke under the conditions above. Documentation cleanup and Oracle delta confirmation are desirable but are not reasons to hold this artifact.

MOMUS_VERDICT_DELTA_20261216: SHIP
