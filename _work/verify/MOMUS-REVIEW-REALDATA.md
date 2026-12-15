MOMUS_VERDICT_REALDATA: SHIP

# MOMUS Real-Data Final Review — U-20261216-08

- 审查对象：`.omo/plans/PLAN-20261216-tianshu-meteo-mesh.md` 与 `dashboard/haloflux/` 当前真实数据交付。
- 终审范围：真实数据、专业气象表达、公开源与署名、验证可信度、开源发布准备度。
- 证据分级：✅ 本轮直接读取源码 / 报告 / 日志 / JSON 或逐张看图；🔶 依据既有独立评审与记录，未重新跑实时网络；⚠️ 当前无法核实。
- ** verdict 边界**：`SHIP` 指当前数据产品及验收证据可签署。它**不表示原始工作目录可以原样公开推送，也不表示 GitHub 仓库 / Pages 已经上线**。任务明确交给 orchestrator 的 G2 打包与 R10 发布仍是公开前硬门。

## BLOCKING findings

**无。** 本轮未发现虚构实时气象值、把模拟数据冒充 LIVE、关键参考文件缺失、验证结果自相矛盾、严重视觉损坏，或使开发者无法执行计划的阻断问题。

Oracle 初审唯一 CRITICAL（forge 固定风圈半径）已真实修复，不只是报告改写：NMC `point[10]` 经 `normalizeWindCircles` 解析并进入最新点和路径点（`index.html:4937-4955`），forge 只按实际 `30KTS / 50KTS / 64KTS` 数据决定风圈显隐（`index.html:1894,2006,2027`）；本轮打开 `_work/shots/forge.png` 也仅见真实 `30KTS 300/280/220/300 km`、`50KTS 80/60/120/100 km`，无旧固定 7/10/12 级数值。

## NON-BLOCKING notes

1. **请求预算的计划文字与最终实现不一致，建议统一口径，但不阻断当前交付。** 计划仍写“单次刷新 ≤14”（`.omo/plans/PLAN-20261216-tianshu-meteo-mesh.md:9,50`）；实现每个源最多两次尝试（`index.html:4973-4989`），README 已如实写正常 11、全部重试最坏 22（`README.md:97`）。C14 断言的是一次成功刷新 `>0 && <=14`（`_work/verify/verify.mjs:1158-1177`），并不覆盖全源失败重试后的 22 次。当前实测没有重试、正常为 11（`_work/verify/REPORT.md:471-494`），所以这是验收文字 / 失败路径覆盖问题，不是实测超预算。后续可把计划改成“正常 ≤14，重试最坏 22”，或取消逐源第二次尝试。

2. **G2 公开打包尚未完成；这是 push 前硬门，不是本轮产品 SHIP 的否决项。** 当前根目录尚无 `.gitignore` 与发布用 `screenshots/`；静态扫描在 49 个工作文件中命中本机绝对路径，明确例子见 `_work/verify/verify.mjs:8,1265`、`_work/verify/results.json:30-31`。Oracle 已把同一事项保留为 G2（`_work/verify/ORACLE-REVIEW-REALDATA.md:267-272`）。orchestrator 必须生成发布用 10 张截图与 `.gitignore`，精简 `_work`，排除诊断脚本 / 旧日志或脱敏后再公开；不能把当前 49 文件扫描结果描述成“隐私扫描已通过”。产品运行文件本身不依赖这些绝对路径。

3. **OPS 的一个 KPI 标签仍有单位歧义。** `s.ops.ingestRate = bytes` 实际存本轮字节数（`index.html:5066`），ion 却沿用 `ingest /s` 标签（`README.md:111`；Oracle 遗留项 `_work/verify/ORACLE-REVIEW-REALDATA.md:312`）。ops 主面板已经清楚显示“本轮数据量 480,814 B”，截图中没有构成数据伪造；建议后续把 ion 标签改为“本轮字节 B”或真正除以本轮秒数。

4. **预警完整性的边界已经披露，但可进一步机器化。** NMC 单页上限 1500，超过会漏计（`docs/DATA-SOURCES.md:172-176`），标题解析仍只接受特定“气象台发布…红橙黄蓝预警”形式（`index.html:4919-4929`；`docs/DATA-SOURCES.md:186-197`）。本轮记录为全国 1214、湖南 172，未达到页上限，且 `warningsTotal >= warnings.length` 有 C5 断言（`_work/verify/verify.mjs:485-494`）。建议增加 `alarmTruncated` 标志和“继续发布 / 升级发布”样本测试；当前不是 blocker。

5. **仍有明确未实跑的边界路径，不能扩大双轮 PASS 的含义。** 本轮直接确认 C14 覆盖手动节流和正常请求数，C13 覆盖离线与缓存恢复（`_work/verify/verify.mjs:1095-1183`）；300 秒自动刷新、60 秒退避、30 秒节流到期、12 小时缓存过期、真实网络断开但 `navigator.onLine === true`、逐源重试路径未在两轮中逐一端到端触发。Oracle 也作了同样限定（`_work/verify/ORACLE-REVIEW-REALDATA.md:199-200,228-236`）。这些路径已做源码审阅，不构成当前发布阻断，但报告不应声称它们已动态全覆盖。

6. **文档时间戳有一处证据边界。** 当前 `index.html` 为 429,596 B，SHA-256 `f9b3379025f012e35ccc319ca493eb1551a8adc1d91a5dc8e3f14a39e966853a`，与 Oracle 修复后复核前缀完全一致（`_work/verify/ORACLE-REVIEW-REALDATA.md:248-255`）。本轮元数据实测 README 的 mtime 为 19:47:32Z，晚于 REPORT 的 19:36:28Z；因此“双轮运行时的 README”与当前磁盘版本不是同一时刻版本。已完整重读当前 README，C10 所需真实源声明、免责声明、映射、部署 / 换源、许可署名仍满足（`README.md:3-5,23-57,144-181,203-207`；检查逻辑 `_work/verify/verify.mjs:869-937`）。这是文档后续小改的重新留痕问题，不影响当前产品 hash 与两轮运行证据。

## 核验结果

### 1. 真实数据接入与诚实降级 — PASS ✅

- 九个源、七个运行域名均在单文件数据层声明：Open-Meteo forecast / air、12 城预报与空气、4×4 格点、NMC 预警 / 台风、RainViewer、NASA GIBS（`index.html:4774-4807`）。RainViewer 与 GIBS 都实际取瓦片作状态探测，而非只写一个来源名（`index.html:5006-5012`）。
- 实况、24h、7 日、过去 24h 降水、24h 变温、3h 变压均来自响应或直接换算，缺失为 `null`（`index.html:4863-4898`）。12 城市坐标和 16 降水格点是固定真实请求坐标（`index.html:4781-4794,4900-4916,5077-5084`）。
- 预警来自 NMC `pageSize=1500`，筛湖南、排序、取前四并保留总数（`index.html:4795,4918-4934`）；台风活跃 / 停编、轨迹、预报、风圈由 NMC JSONP 归一化（`index.html:4936-4955,5001-5005`）。
- 雷电在 live 状态固定为空并标记未接入（`index.html:4822-4830,5085`）；`radar.cells` 明示为 Open-Meteo 格点降水推算而非雷达实测（`index.html:4803,4824,4916`）。
- 已有真实数据时逐源独立结算，主源 forecast + air 同成功才推进 `updatedAt`，失败保留上次值并标 stale（`index.html:5103-5144`）；缓存仅接受 12 小时内快照（`index.html:5146-5158`）。REPORT 同时记录离线 DEMO 和缓存 LIVE，且外部请求均为 0（`_work/verify/REPORT.md:141-169,303-318,463-467`）。

### 2. 专业气象大屏与主题语义 — PASS ✅

- WMO 中文天气、蒲福 0–17 级、16 方位、UV 分级位于 `index.html:4809-4850`；专业派生量位于 `index.html:4871-4894`；US EPA AQI 标签位于 `index.html:4823` 和信息抽屉 `index.html:5314-5324`。
- 品牌与主题更名真实落在交付文件：天枢标题 / 品牌（`index.html:7,135-157`）、`数据装配车间`（`index.html:1282,1368,4625`）、`Open-Meteo 数据管线`（`index.html:998-999,5056`）、`数据源健康`（`index.html:3854,4035`）。
- 本轮逐一打开 `_work/shots/{paper,spider,neural,factory,forge,loom,ion,park,hq,ops}.png`。10/10 非空，均见真实 LIVE 徽标和底部署名；未见严重重叠、空白画布、tofu、NaN / undefined、模拟冒充实况。factory 的车间与四线状态、neural 的数据管线、forge 的真实风圈与停编状态、ion 的雷电未接入、park 的真 3D 场景、hq 的预警 172 与停编台风、ops 的 8 路源健康均可见。`VISUAL-QA-REALDATA.md:15-37,47-52` 的三轮 FAIL→修复→PASS 记录与本轮抽全图复核一致。
- 美观层面的稀疏历史列、neural 中心留白、小字号长预警文本属于改进空间，不是 ship blocker；视觉 QA 也已将类似项列为非阻塞（`_work/verify/VISUAL-QA-REALDATA.md:39-45`）。

### 3. 公开、安全、署名与许可 — PASS（产品）/ 打包待闭环 ⚠️

- 常显 Open-Meteo、RainViewer、NASA GIBS、中央气象台链接在 `index.html:157`，信息抽屉重复给出非官方、安全关键用途禁用、US AQI、格点回波和 NMC 非官方 API 边界（`index.html:5314-5324`）。
- MIT 正文完整（`LICENSE:1-21`）；Open-Meteo CC BY 4.0、RainViewer 个人 / 教育 / 小社区、NASA GIBS、NMC 内部公开端点及非再分发约束见 `NOTICE:15-79`。
- README 对模型格点≠站点观测、US AQI≠HJ 633、回波推算、NMC 脆弱性、雷电未接入、台风季空档、SwiftShader / 1920×1080 测试边界均有明示（`README.md:165-181,203-207`）。
- 验证脚本静态禁止外部 script / stylesheet / 三方库 / eval，并核对 URL 白名单（`_work/verify/verify.mjs:230-260`）；`results.json:32-40` 对这些项均为空。未发现密钥或复制第三方运行素材的证据。提供方当前网页条款未在本轮联网重查，许可结论依据交付内 RECON / NOTICE / docs，标记为 🔶。
- 公开仓库隐私、发布截图和 GitHub Pages 不在已完成证据内，见非阻塞项 2 与下方未核实清单。

### 4. 验证可信度 — PASS ✅，未重新联网执行 🔶

- `results.json:2-22` 直接给出 round 2：14/14、exit 0、console errors / warnings / page errors 全 0、232 请求、7 hosts、白名单外 0。REPORT 的两轮摘要为 229 与 232，均 14/14、exit 0（`_work/verify/REPORT.md:13-20`）。
- 两份 UTF-16 日志已直接解码核对，均有 C1–C14 十四个 PASS、0 errors / warnings、7 hosts、`INVALID []` 与最终 SUMMARY；REPORT 内嵌日志与此一致（`_work/verify/REPORT.md:505-605`）。
- PASS 不是只靠打印：退出码由失败数与 14 项总数计算并赋给 `process.exitCode`（`_work/verify/verify.mjs:1274-1295,1352-1353`）；C1 最终聚合所有上下文的错误、警告和白名单外请求并可反向把 C1 改 FAIL（`_work/verify/verify.mjs:1186-1224`）。
- C12 独立请求 Open-Meteo 对温度进行交叉核对，实测 current / hourly 差值均 0（`_work/verify/REPORT.md:56-109`）；九源全部健康，风圈数组和预警总数有实际记录（`_work/verify/REPORT.md:111-138`）。
- Oracle 初审 FAIL 与修复后 PASS 均保留，G1 已由真实数据视觉 QA 文件闭合（`_work/verify/ORACLE-REVIEW-REALDATA.md:14-22,248-278`；`_work/verify/VISUAL-QA-REALDATA.md:47-52`）。本轮没有再次运行实时网络验收，双轮运行事实属于 recorded evidence，而非伪称“刚刚复跑”。

### 5. 计划可执行性与开源准备 — 产品 PASS / 发布未核实 ⚠️

- 计划 R1–R11 有明确完成判据、源码入口、验证工具和交付分工（`.omo/plans/PLAN-20261216-tianshu-meteo-mesh.md:5-18,32-47`）。C1–C14 不只是“看看页面”：每项都有 Playwright 操作、断言和期望结果，最终退出码机械生成（`_work/verify/verify.mjs:230-1353`）。足够让开发者从明确起点复验与继续打包。
- 单文件、README / LICENSE / NOTICE / DATA-SOURCES 已存在且相互印证；静态托管不需要构建（`README.md:13-21,129-163,183-207`）。
- ⚠️ GitHub 仓库创建、push、Pages URL、`gh repo view` / `git ls-remote` 结果不在本轮证据中，不能宣称 R10 已完成。⚠️ 发布目录的 10 张 `screenshots/`、`.gitignore`、精简 `_work` 与最终脱敏扫描也尚未由 orchestrator 交付本轮复核。

## Overall judgment

**签署 SHIP。** 当前 `index.html` 是真实公开数据驱动、口径与降级诚实、专业字段完整、十主题可用且具有清楚来源与安全边界的气象大屏；初审发现的关键真实性问题已修复，双轮 C1–C14、Oracle post-fix PASS、三轮视觉 QA 与本轮源码 + 全图复核形成一致证据链。

本签署不 rubber-stamp 未发生的发布动作。**允许进入 orchestrator 打包 / 发布阶段；公开 push 前必须完成 G2 和 R10，并给出发布目录隐私扫描、10 张发布截图、`.gitignore`、仓库与 Pages 的实际结果。** 若 orchestrator 原样上传当前工作目录，则应另判发布失败；这与当前产品通过终审是两件事。
