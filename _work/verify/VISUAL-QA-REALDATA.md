# VISUAL-QA-REALDATA — 真实数据版 10 主题截图对抗式视觉验收（终版）

单元 U-20261216-09 ｜ 截图：`_work/shots/<id>.png` ×10（最终 verify 双轮后重拍，1920×1080，真实数据）
方法：multimodal-looker 逐张 read 判读，仅依据画面可见内容；共三轮（首轮 FAIL → 修复 → 二轮 FAIL → 修复 → 终轮 PASS）。

## 1. 首轮（真实数据初版）FAIL 缺陷与修复记录
- **park**：WebGL 不可用 → 2D 降级横幅 + 空平面 → 主题增加 GL 初始化重试（最多 2 次 / 250ms，失败才降级；context lost 恢复一次）+ 2D 兜底等轴测丰富化；终轮真 3D WebGL（noticeHidden=true, webglActive=true）。
- **neural**：24H 降水图近乎空图 → 改为自动量程温度曲线 + 雨柱 + 轴标 + 条件「无有效降水(<0.5mm)」注记；聚焦标题改读真实图层名（实况观测），去除 L1 观测同化残留。
- **运行中**：ops 区热力图 / 日志 / Header / 台风停编态；hq 风险排行→城市预警与降水排行 + 图例 + 最小可见条宽；paper 预警卡提亮 2 行 + 日出日落/24h 变温/3h 变压/风级；spider 预警卡紧凑化；loom AQI null → 无 AQI 预报；ion KPI 头部改 Open-Meteo·LIVE、失败率/进行中；forge 停编态隐藏预报。

## 2. 二轮 FAIL（ops）与修复
- ops 数据源历史热力图虽加 8 行标签/时间轴/色阶，但仅「预报」行一块色块、其余 6 行全空 → 修复：8 行增加显式「当前值」单元格（真实 channel.load 百分比，x≈1230–1275）、历史列提亮、live 进入时清 demo 历史；新增「数据源明细」8 行（ok/ms/bytes/load）填充日志空区。
- hq 停编台风仍显示「下一预报 +12h」→ 仅在 active 且 forecast 非空时显示，否则「已停编 · 无预报」。

## 3. 终轮判定（10 张最终截图全部重读）

| # | 主题 | a 渲染 | b 质感 | c 布局可读 | d 密度/专业 | e 差异 | 结论 |
|---|------|:--:|:--:|:--:|:--:|:--:|:--:|
| 1 | paper 纸面工程 | ✓ | ✓ | ✓ | ✓ | ✓ | PASS |
| 2 | spider 蛛网作战室 | ✓ | ✓ | ✓ | ✓ | ✓ | PASS |
| 3 | neural 3D 神经星环 | ✓ | ✓ | ✓ | ✓ | ✓ | PASS |
| 4 | factory 数据装配车间 | ✓ | ✓ | ✓ | ✓ | ✓ | PASS |
| 5 | forge 黑洞熔炉 | ✓ | ✓ | ✓ | ✓ | ✓ | PASS |
| 6 | loom 机械织造 | ✓ | ✓ | ✓ | ✓ | ✓ | PASS |
| 7 | ion 离子电路 | ✓ | ✓ | ✓ | ✓ | ✓ | PASS |
| 8 | park 微缩园区 | ✓ 真 3D | ✓ | ✓ | ✓ | ✓ | PASS |
| 9 | hq 回字形总部 | ✓ | ✓ | ✓ | ✓ | ✓ | PASS |
| 10 | ops 调度台 OPS | ✓ | ✓ | ✓ | ✓ | ✓ | PASS |

关键复核（终轮）：
- 顶栏 10/10：品牌「天枢气象」+ `TIANSHU METEOROLOGICAL MESH`；10 个主题按钮齐全（#4 = 数据装配车间）；绿色「● 真实数据 LIVE」；FPS 全为实测数字（61/61/42/52/61/61/61/30/60/61）；Q 0、时钟、刷新、数据边界、全屏；无 HUD 与顶栏碰撞。
- 署名条：`Weather data by Open-Meteo.com · Weather data by RainViewer · NASA EOSDIS GIBS · 中央气象台`（x≈20–530, y≈1063–1076），10/10 清晰无遮挡。
- 未发现 `?`/tofu/`null`/`undefined`/`NaN`；占位统一 `--`/`—`/`---`；**未发现「模拟」「探空仪」「RADIOSONDE」残留**。
- ops 热力图：8 行当前值单元格全部有值（10/11/10/9/1/7/10/100%），历史列仍偏稀疏但当前列完整；日志空区已由「数据源明细」填充。
- forge：真实风圈 30KTS 300/280/220/300 km、50KTS 80/60/120/100 km（四象限 km），无 64KTS 时隐藏 12 级环；停编台风无正小时预测节点。
- ion：雷电定位 · 未接入（—）、活动放电定位仅「暂无公开源」，无占位行。
- hq：台风专项 已停编 · 无预报；预警 172 条；track brief 仅当前/历史。

## 4. 非阻塞建议（记录，不阻塞发布）
1. forg/loom/spider 回波顶高 `--`/`---` 可改「无数据」文案（无雷达垂直剖面数据）。
2. ops 热力图历史列可进一步补历史缓冲（当前值列已覆盖 8 行）。
3. 空白区：spider 左列、paper 左栏底部、forge 左下 LIGHTNING 面板仅 1 行。
4. neural 8 个数据层当前均为 100%，缺区分度。
5. park FPS 30（软件渲染下最低，60+ 其余）；3D 负载偏重。
6. hq 底部滚动条最右项滚动中被裁切（正常）。

## 5. 结论
三轮：初版 FAIL → 修复 → 二轮 FAIL（仅 ops 热力图）→ 修复 → **终轮 10/10 PASS**。
无空白画布、无严重视觉损坏、无主要文字重叠/裁切、无顶栏碰撞、无遗留误导文案。
独立评审：ORACLE（GLM）`ORACLE_VERDICT_REALDATA_AFTER_FIXES: PASS`（G1 视觉复核由本文件闭环）；MOMUS 终审见 `MOMUS-REVIEW-REALDATA.md`。

VISUAL_QA_REALDATA_VERDICT: PASS
