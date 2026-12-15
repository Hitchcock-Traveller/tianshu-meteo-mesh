# PLAN-REALDATA — 真实数据接入 · 专业化 · 开源发布（项目定名：天枢气象 TIANSHU METEOROLOGICAL MESH）

> 用户目标（2026-12-16）：真实数据接入（不再「全部模拟」）；贴近专业气象大屏；只使用公开、安全、无风险、公开友好的数据源；全量验证 + 多轮测试；交付后上传 GitHub 开源并取个好听有创意的名字。

## 0. 完成判据（先定验收）
| # | 判据 | 验证 |
|---|------|------|
| R1 | live 模式下气象字段全部来自真实公开接口（Open-Meteo forecast/air、NMC 预警/台风、RainViewer、NASA GIBS），无随机/伪造气象值；无公开源字段（雷电）明确「未接入」，`lightning=[]`；来源/口径/局限在 UI + 信息抽屉 + README 如实标注 | verify C12 + 源码审查 |
| R2 | `HF.data` 数据层：5 分钟自动刷新 + 手动刷新（≥30s 节流）+ 12s 逐源超时 + 逐源容错 + localStorage 缓存（stale-while-revalidate）+ 页面隐藏不请求；单次刷新正常 11 次请求，逐源失败重试（每源 +1）最坏 22 次 | verify C14 + 代码审查 |
| R3 | 加载态/离线降级诚实：加载中/全部失败 → 徽标「离线演示 · 模拟数据 DEMO」；已有真实数据刷新失败 → 保留真实值 + stale 标注，不回退模拟；离线测试 console error 0 | verify C13 |
| R4 | 外壳：动态徽标（真实 LIVE / 缓存 / 离线演示）、↻ 刷新按钮、常显署名条（Open-Meteo CC BY 4.0 / 中央气象台 / RainViewer / NASA GIBS 链接）、信息抽屉「数据来源与边界」逐源状态表 + 口径 + 免责声明（非官方、不得用于预警发布/防灾/航空气象等安全关键用途） | verify C12 + 截图 + 视觉 QA |
| R5 | 10 主题文案/语义更新：去除误导性「模拟/探空仪工厂/湘江气象大模型/准确率/在轨卫星」等；空数组（warnings/lightning/radar.cells/typhoon.forecast）容错；`q.motion`/降级/暂停/交互不回归 | 主题 agent + verify C1–C11 不回归 |
| R6 | 专业化增强：WMO weather code→中文现象；蒲福风级（0–17）；16 方位风向；露点/体感/能见度/UV/24h 变温/3h 气压变化/24h 降水；真实预警分级与计数；台风等级/路径/预报；AQI 标 US EPA 口径；格点降水回波注明推算；数据更新时间/来源可见 | verify C12 + 截图 |
| R7 | 全量验证（多轮）：C1–C14 全部 PASS，连跑 ≥2 轮 + 离线轮 + reduced-motion 轮；0 console errors（正常/离线）；10 张 1920×1080 截图非空白且反映真实数据；PIL 统计入报告 | `_work/verify/REPORT.md` / `run.log` |
| R8 | 跨家族评审：oracle（逻辑/数字/来源真实性）PASS、momus（终审）SHIP、visual QA（多模态）PASS | 评审文件 |
| R9 | 开源准备：仓库根含 index.html、README.md（真实源/许可/署名/免责声明/数据映射/部署）、LICENSE（MIT for code）、NOTICE（第三方数据条款）、.gitignore、screenshots、_work 可保留精简；无密钥/无个人路径泄露 | 静态扫描 |
| R10 | GitHub 开源上线：在用户 GitHub 账号创建仓库并推送（默认名 `tianshu-meteo-mesh`，若已存在则用 `tianshu-meteo-mesh-2` 或询问）；尝试启用 GitHub Pages 并给出 URL；若认证缺失/失败 → 如实报告阻塞与手动步骤 | `gh repo view` / `git ls-remote` / Pages 状态 |
| R11 | 记录写入：PLAN-REALDATA/README/REPORT/评审/最终交付摘要（含证据分级 ✅/🔶/⚠️） | 文件存在 |

## 1. 主题名与仓库名
- 项目名：**天枢气象 · TIANSHU METEOROLOGICAL MESH**（天枢 = 北斗首星「天之枢纽」，暗合调度中枢 + 气象观测网；"MESH" 对应十主题星网与多源数据融合）
- 仓库名：`tianshu-meteo-mesh`（fallback `tianshu-meteo-mesh-2`）
- 代码许可：MIT（原创代码）；数据署名与许可：Open-Meteo CC BY 4.0、RainViewer 个人/教育免费（署名链接）、NASA EOSDIS GIBS（公有领域署名）、中央气象台公开页面数据（署名、仅低频只读、不用于再分发/决策）；HALOFLUX 仅灵感致谢（不包含其代码/素材）。

## 2. 数据源（详见 `_work/recon/REALDATA-RECON.md`）
- Open-Meteo forecast（长沙实况/逐时 24h/7 日/过去 24h 变温降水、10 城、4×4 格点）+ air-quality（长沙 + 10 城，US AQI + 污染物）
- 中央气象台 NMC：findAlarm（全国预警，筛湖南 + 总数）、typhoon list/view（活跃或最近台风真实路径/预报）
- RainViewer：weather-maps.json（雷达帧）+ 1 张长沙区域真实雷达瓦片
- NASA EOSDIS GIBS：Himawari_AHI_Band13_Clean_Infrared 实况红外云图瓦片（z5）
- 明确不接入：雷电定位（无公开免密源，显示未接入）、和风/彩云/OpenWeather（需 key）

## 3. 工作分解
1. **deep / U-20261216-01**：`_work/core.html` 真实数据层 `HF.data` + `state.meta` + live 数据写入 + 自动/手动刷新 + 缓存 + 离线降级 + 徽标/刷新按钮/署名条/信息抽屉/免责声明 + live step（只推时钟）。
2. **deep / U-20261216-02/03/04**：10 主题文案/语义更新 + 空数组/未接入容错（分组：paper/spider/neural/factory；forge/loom/ion/park；hq/ops）。
3. **装配 + 快速冒烟**（orchestrator）：`assemble.mjs` → index.html；查看实时数据是否写入、10 主题无报错。
4. **deep / U-20261216-05**：重写/扩展 `verify.mjs` C1–C14（白名单、实时断言、离线降级、刷新节流与缓存、README/来源/署名断言）+ 连跑 ≥2 轮 + 保存截图/报告。
5. **visual QA（multimodal-looker / U-20261216-09）**：10 张真实数据截图复核（专业感、数据密度、遮挡/可读、来源与徽标）。
6. **oracle（U-20261216-07）+ momus（U-20261216-08）**：真实数据真实性/换算/合规/逻辑审计 + 终审；按发现修复后再验。
7. **writing / U-20261216-06**：README 重写（真实数据声明、数据源与字段映射、许可署名、部署/换源、局限、非官方免责）、LICENSE、NOTICE、数据来源文档。
8. **开源发布（U-20261216-10 / orchestrator）**：整理发布目录（haloflux/ → 仓库根：index.html、README.md、LICENSE、NOTICE、screenshots/、docs/ 等）；git init/commit；创建 GitHub repo 并 push；尝试 GitHub Pages；记录结果/阻塞。

## 4. 关键文件
- `_work/core.html`、`_work/themes/*.html`、`_work/assemble.mjs`、`index.html`
- `_work/REALDATA-CONTRACT.md`、`_work/recon/REALDATA-RECON.md`、`PLAN-REALDATA.md`
- `_work/verify/verify.mjs`、`REPORT.md`、`run.log`、`VISUAL-QA.md`、`ORACLE-REVIEW.md`、`MOMUS-REVIEW.md`
- `README.md`、`LICENSE`、`NOTICE`、`screenshots/*.png`
- 发布：GitHub 仓库 `tianshu-meteo-mesh`

## 5. 安全与合规红线
- 不读取/不输出任何 key；所有 API 免密公开；不爬取登录页/付费墙；NMC 仅低频只读公开接口并署名；单次刷新正常 11 次请求、每源失败重试最坏 22 次、5 分钟周期。
- 不冒充官方预警；UI + README 明示「非官方发布渠道，不得用于预警发布、防灾决策、航海/航空/航天等安全关键用途」。
- 离线/失败不伪造气象值（除明确标注「离线演示 · 模拟数据 DEMO」的降级演示态）。
- 上传 GitHub 前扫描：无密钥、无本地绝对路径、无个人隐私、无来源不明素材；保留第三方署名与许可。

## 6. 最终交付物
- 单文件 `index.html`（真实数据、10 主题、零构建、零库、仅白名单公开接口）
- README / LICENSE / NOTICE / screenshots / 验证与评审报告
- GitHub 仓库链接（若认证允许）与 GitHub Pages（若可启用）
