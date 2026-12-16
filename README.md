# 天枢气象 · TIANSHU METEOROLOGICAL MESH

单文件、零构建、零后端、零库的气象数据大屏。交付物只有一个 `index.html`（760,128 字节、5,567 行，约 760 KB），内含 10 款可切换主题，页面从公开免密接口拉取真实气象数据并在本地渲染。

> **真实数据声明：本页面的气象数据来自 Open-Meteo（CC BY 4.0，底层含 DWD、ECMWF、NOAA、CMA、CAMS 等开放数据）、中央气象台公开页面、RainViewer、NASA EOSDIS GIBS 等公开免密接口，由页面实时拉取并在本地渲染。本项目是非官方发布渠道，不得用于气象预警发布、防灾减灾决策、航海、航空、航天等安全关键用途。雷电定位没有公开免密源，未接入，不伪造；AQI 为 US EPA 口径；`radar.cells` 为 Open-Meteo 多格点降水推算，不是雷达实测。离线或接口失败时页面明确回退为「离线演示 · 模拟数据 DEMO」，不冒充真实数据。**

在线演示（GitHub Pages，需联网获取实时数据）：<https://hitchcock-traveller.github.io/tianshu-meteo-mesh/>

## 项目是什么

- 名字：天枢气象 · TIANSHU METEOROLOGICAL MESH。天枢是北斗第一星，古称「天之枢纽」，对应页面的调度中枢和气象观测网；MESH 既指十款主题组成的主题网，也指多源数据在本地融合后写进同一份状态。仓库名 `tianshu-meteo-mesh`。
- 来历：这是对一个本地 React 18 + Vite + ECharts + Three.js 气象灾害监测预警大屏（本地目录，不随本仓库发布）的风格重构加真实数据重写。旧版单文件里的 7 日预报、12 城市格点、台风路径、预警信号全是模拟内容；现在这些字段都来自真实公开接口，模拟器只在离线时兜底。
- 许可：代码 MIT（见 `LICENSE`）；第三方数据按各自的许可使用并署名（见 `NOTICE` 和 `docs/DATA-SOURCES.md`）。

## 一分钟上手

- 双击 `index.html`，`file://` 直接打开，不需要 `npm install`，不需要起服务。获取实时数据需要联网；离线时页面照常渲染，但徽标和各面板会明确显示「离线演示 · 模拟数据 DEMO」。
- URL hash 直达某款主题：`index.html#hq`。没有 hash 时读 `localStorage['hf.weather.theme']`，再没有就落到默认主题 `neural`（3D 神经星环）。切换时会同步写回 hash 和 localStorage，上次用的主题会被记住。
- 快捷键：`1` 到 `9`、`0` 切换主题（序号见下表）；`←` `→` 上一个 / 下一个；`f` 全屏；`i` 打开或关闭「数据来源与边界」面板；`Esc` 关闭面板。顶栏的主题按钮、「数据边界」「全屏」按钮等效。
- 顶栏 `↻ 刷新` 手动拉取一次数据，30 秒内重复点击会被节流并提示。顶栏右侧的 `FPS` / `Q<档位>` 是当前主题的真实帧率和质量档位；顶栏时钟是本机真实时间（北京时间）。
- 顶栏品牌是「天枢气象」（悬停提示「气象态势中枢」），页面标题「天枢气象 · TIANSHU METEOROLOGICAL MESH」。徽标文案由 `updateBadge()` 产生，共 7 种：加载中 `◌ 正在获取实时数据…`；离线 `● 离线演示 · 模拟数据 DEMO`；读缓存时 `● 真实数据（缓存 HH:MM）`，后缀按情况为 ` · 更新中`、` · 部分源异常` 或无；网络成功时 `● 真实数据 LIVE`，有源失败时加 ` · 部分源异常`。
- 页面底部署名条原文显示 `Weather data by Open-Meteo.com`、`Weather data by RainViewer`、`NASA EOSDIS GIBS`、`中央气象台`，都带链接。
- `i` 面板依次是免责声明、逐源状态表（来源 / 使用的数据 / 状态 / 延迟与字节数 / 更新 / 许可链接）、署名区、口径与局限，以及逐主题的字段说明。每款主题至少有一个自己的交互，见下文。

## 数据来源

全部是公开、免密钥、支持跨域（`Access-Control-Allow-Origin: *`）的接口，`file://` 页面可以直接请求。需要 API Key 的商业源（和风天气、彩云天气、OpenWeather 等）不纳入。

| 源 | 提供方 | 用途（字段） | 更新 / 缓存 | 许可与署名 |
|---|---|---|---|---|
| 预报 `forecast` | [Open-Meteo](https://open-meteo.com/)（底层含 DWD、ECMWF、NOAA、CMA、CAMS 等开放数据） | 长沙实况（气温、湿度、体感、云量、降水、风、阵风、气压、天气现象）；24h 逐时；7 日预报；能见度、UV、露点；`past_days=1` 用于 24h 降水、24h 变温、3h 气压变化；日出日落 | 每 300s 自动刷新；localStorage 缓存 12h | CC BY 4.0，署名 Weather data by Open-Meteo.com（[许可](https://open-meteo.com/en/license)） |
| 空气质量 `air` | Open-Meteo / CAMS | 长沙 US AQI、PM2.5、PM10、O3、NO2、SO2、CO | 同上 | CC BY 4.0 |
| 多城市预报 `citiesForecast` | Open-Meteo | 12 个城市坐标一次请求；`cities[10]` 按城市名匹配 10 城，`stations[12]` 按坐标顺序取全部 12 个城市格点（多出邵阳、张家界）的温度 / 降水 / 风 | 同上 | CC BY 4.0 |
| 多城市空气 `citiesAir` | Open-Meteo / CAMS | 12 个坐标的 US AQI，按城市名供给 10 城面板 | 同上 | CC BY 4.0 |
| 4×4 降水格点 `grid` | Open-Meteo | 16 个格点的当前降水，推算 `radar.cells`（降水 ≥ 0.1 mm 才生成回波单体，可为空） | 同上 | CC BY 4.0 |
| 预警信号 `nmcAlarm` | [中央气象台](https://www.nmc.cn/) NMC 公开页面 | 单次请求取全国完整预警列表（`pageSize=1500`）；筛出湖南预警（标题解析气象台 / 类型 / 红橙黄蓝 / 时间）；全国总数；城市预警等级 | 每 300s 只读一次 | 公开页面接口，不是官方开放 API；署名 `中央气象台` |
| 台风 `nmcTyphoon` | 中央气象台台风页面（typhoon.nmc.cn） | 活跃或最近台风的真实路径、强度等级、气压风速、四象限风圈、预报点 | 每 300s 只读一次 | 同上 |
| 雷达 `rainviewer` | [RainViewer](https://www.rainviewer.com/) | 雷达帧清单（最近 13 帧过去帧 + 外推帧）；数据层另取 1 张长沙区域瓦片，只为测可用性、延迟和字节数，不渲染 | 每 300s，清单 1 次 + 瓦片 1 张 | 个人 / 教育 / 小社区免费，须署名 Weather data by RainViewer（[条款](https://www.rainviewer.com/api.html)） |
| 卫星云图 `gibs` | [NASA EOSDIS GIBS](https://earthdata.nasa.gov/gibs) | 向日葵-9 号 Band13 红外云图 1 张瓦片（z5），用作卫星数据源的状态探测 | 每 300s，单张瓦片 | NASA 公开数据（公有领域），署名 NASA EOSDIS GIBS |

明确未接入的：雷电定位（没有公开免密源，页面显示「未接入」，不显示虚假的闪电）；风云系列卫星实况（没有公开免密接口，标「未接入」）。端点、参数、响应样例和逐字段映射见 `docs/DATA-SOURCES.md`。

### 数据源与字段映射

| 页面字段 | 含义 | 数据源（source id） | 换算 / 口径 |
|---|---|---|---|
| `current.temp` `feels` `humidity` `pressure` `wind` `windDir` `gust` `cloud` `rain` | 长沙实况 | Open-Meteo forecast（`forecast`） | 直接取值；风速 m/s；气压 hPa；风向度数（0=北） |
| `current.visibility` `uv` `dew` | 能见度 / 紫外线 / 露点 | Open-Meteo forecast（逐时当前小时） | `visibility` 米÷1000 转 km；`uv_index`；`dew_point_2m` |
| `current.precip24` `tempChange24h` `pressureChange3h` | 24h 降水 / 24h 变温 / 3h 气压变化 | Open-Meteo forecast（`past_days=1` 逐时） | 以当前小时为索引向前累加 / 相减 |
| `current.aqi` `pm25` `pm10` `o3` `no2` `so2` `co` | 空气质量 | Open-Meteo air-quality（`air`） | US AQI；污染物 μg/m³ |
| `current.weatherCode` `weatherText`，`hourly[].cond`，`daily[].cond` | 天气现象 | Open-Meteo `weather_code` | WMO code 按下表转中文 |
| `current.windLevel` `windDirText`，`hourly[].windLevel` `windDirText` | 蒲福风级 / 16 方位 | 由风速、风向换算 | 见蒲福表；16 方位制 |
| `hourly[0..23]`，`daily[0..6]` | 24h 逐时 / 7 日预报 | Open-Meteo forecast（Asia/Shanghai） | 当前小时起 24 项；今天起 7 项（跳过 past_days 昨日） |
| `cities[10]`，`stations[12]` | 湖南 10 城 / 12 城市格点 | `citiesForecast` + `citiesAir` | 12 个坐标一次请求；`cities` 按城市名匹配长沙 / 株洲 / 湘潭 / 衡阳 / 常德 / 岳阳 / 益阳 / 郴州 / 永州 / 怀化，x,y 用原布局表；`stations` 按坐标顺序取 12 个（含邵阳、张家界），x,y 由经纬度归一化 |
| `warnings[]` `warningsTotal`，城市 `level` | 湖南预警与全国总数 | 中央气象台 NMC findAlarm（`nmcAlarm`） | 标题解析「气象台 / 类型 / 红橙黄蓝 / 时间」；按级别排序取前 4 条，`warningsTotal` 是完整列表（`pageSize=1500`）里命中的湖南条目总数，全国总数进 `meta.counts.nationalWarnings`；城市名出现在标题里即设 `level` |
| `typhoon`（`track` `forecast` `windCircles`） | 台风路径 / 预报 / 强度 / 风圈 | 中央气象台 NMC typhoon（`nmcTyphoon`） | list + view 两步；有活跃取活跃，否则取最近（`active:false`）；预报取最新点 BABJ；风圈数组解析成 `{ code, quad[4] }`（四象限半径 km） |
| `radar.cells` `reflectivity` `maxRain` `frames` `tileUrl` | 降水回波（格点推算）与雷达帧 | Open-Meteo 4×4 格点（`grid`）+ RainViewer（`rainviewer`） | 格点降水 ≥0.1 mm 生成单体；dBZ 按 Z=200R^1.6；`echoTop=null`；RainViewer 提供雷达帧清单，瓦片只做可用性探测，URL 暴露在 `tileUrl` 但没有主题渲染 |
| `satellites[5]` `satImagery` | 卫星数据源与云图 | NASA EOSDIS GIBS（`gibs`）+ FY 未接入占位 | `Himawari_AHI_Band13_Clean_Infrared` z5 瓦片（5/13/26）；HIMAWARI-9 状态由瓦片探测决定，FY 系列标「未接入」 |
| `lightning`，`meta.unavailable.lightning` | 雷电定位 | 无公开免密源（未接入） | 固定 `[]` 并在界面显示未接入，不伪造 |

## 专业字段与换算

- **天气现象**：WMO `weather_code` 按下表转成中文，与 Open-Meteo 官方的 WMO Weather interpretation codes 一致。

| code | 现象 | code | 现象 | code | 现象 |
|---|---|---|---|---|---|
| 0 | 晴 | 1 | 晴间多云 | 2 | 多云 |
| 3 | 阴 | 45 | 雾 | 48 | 雾凇 |
| 51 | 小毛毛雨 | 53 | 毛毛雨 | 55 | 大毛毛雨 |
| 56 | 冻毛毛雨 | 57 | 强冻毛毛雨 | 61 | 小雨 |
| 63 | 中雨 | 65 | 大雨 | 66 | 冻雨 |
| 67 | 强冻雨 | 71 | 小雪 | 73 | 中雪 |
| 75 | 大雪 | 77 | 米雪 | 80 | 小阵雨 |
| 81 | 阵雨 | 82 | 强阵雨 | 85 | 小阵雪 |
| 86 | 强阵雪 | 95 | 雷暴 | 96 | 雷暴伴冰雹 |
| 99 | 强雷暴伴冰雹 | | | | |

- **蒲福风级**：风速（m/s）按下限取级，0 到 17 级。

| 级 | 下限 m/s | 级 | 下限 m/s |
|---|---|---|---|
| 0 | 0.0 | 9 | 20.8 |
| 1 | 0.3 | 10 | 24.5 |
| 2 | 1.6 | 11 | 28.5 |
| 3 | 3.4 | 12 | 32.7 |
| 4 | 5.5 | 13 | 37.0 |
| 5 | 8.0 | 14 | 41.5 |
| 6 | 10.8 | 15 | 46.2 |
| 7 | 13.9 | 16 | 51.0 |
| 8 | 17.2 | 17 | 56.1 |

- **风向**：角度除以 22.5 四舍五入，落到 16 方位：北、北东北、东北、东东北、东、东东南、东南、南东南、南、南西南、西南、西西南、西、西西北、西北、北西北。
- **露点 / 体感 / 能见度 / UV**：露点取逐时 `dew_point_2m`；体感取 `apparent_temperature`；能见度取逐时 `visibility`（米）除以 1000 得 km；UV 取当前小时的 `uv_index`，分 5 级（低于 3 为 1 级，3 到 6 为 2 级，6 到 8 为 3 级，8 到 11 为 4 级，11 及以上为 5 级）。
- **24h 变温 / 3h 气压变化 / 24h 降水**：靠 `past_days=1` 多取一天的逐时数据。变温是当前小时气温减 24 小时前；气压变化是当前小时气压减 3 小时前；24h 降水是过去 24 个小时降水量求和。
- **日出日落**：逐日 `sunrise` / `sunset`，时区 Asia/Shanghai。
- **24h 逐时与 7 日预报**：逐时从当前小时起取 24 项（气温、降水概率、降水量、风速、风向、天气现象）；7 日从今天起（最高 / 最低温、降水概率、降水量、最大风速、天气现象、日出日落）。缺失值一律 `null`，不编造。
- **湖南预警**：从 NMC 预警标题解析气象台、类型、红橙黄蓝和发布时间（正则 `^(.+?)气象台发布(.+?)(红色|橙色|黄色|蓝色)预警(?:信号)?$`），再用湖南 14 个市州名筛出湖南条目。请求一次取完整列表（`pageSize=1500`），所以 `warningsTotal` 是完整列表里命中的湖南条目总数，不是首页条数；全国总数见 `meta.counts.nationalWarnings`。排序是红 > 橙 > 黄 > 蓝，同级新到旧，面板只展示前 4 条最高等级。没有预警时是空数组，面板显示「当前无湖南生效预警」。
- **台风**：等级 TD / TS / STS / TY / STY / SuperTY 对应热带低压级 / 热带风暴级 / 强热带风暴级 / 台风级 / 强台风级 / 超强台风级（风速下限 17.2 / 24.5 / 32.7 / 41.5 / 51 m/s）。路径点来自中央气象台的真实实况点，预报点取最新点的 BABJ 预报，可能只有 1 条，也可能为空。风圈数组解析成 `windCircles`（每个风圈 `{ code, quad[4] }`，四个象限的半径，单位 km，顺序沿用 NMC 原始数组），`forge` 按真实半径画环并标注「风圈 · NMC 实况（四象限 km）」。当前没有活跃台风时，显示最近一个已停编的台风并注明「已停编」；`hq` 对已停编且没有预报点的台风显示「已停编 · 无预报」。
- **数据更新**：自动刷新 300s；手动刷新 30s 节流；逐请求 12s 超时；失败后 60s 退避；成功快照写入 localStorage，12h 内可先展示缓存（stale-while-revalidate）；页面隐藏时不发请求，回到可见且距上次成功超过 300s 才刷新。正常情况下单次刷新 11 次请求；每个源首次失败后会等约 500ms 重试一次（每次尝试 12s 超时），所有源都重试时最坏 22 次；离线时 0 次请求。

## 十款主题

顺序与 `_work/core.html` 的 `THEMES` 注册表一致，数字键就是序号。7 款用原生 WebGL1，3 款用 Canvas 2D；7 款 WebGL 主题都带 2D 降级画布，WebGL 不可用时显示「WebGL 不可用 · 已切换 2D 降级」，HUD 照常更新。

| 键 | id | 中文名 | 渲染 | 画面一句话 | 主要数据（`HF.sim.state.*`） |
|---|---|---|---|---|---|
| 1 | `paper` | 纸面工程 | Canvas 2D | 深蓝晒图风的观测网布线总图：12 个城市格点符号、尺寸标注、图签栏；左栏实况工程卡，右栏预警印章和 AQI 卡，左下 24h 降水曲线 | `current` `hourly` `warnings` `stations` `meta` |
| 2 | `spider` | 蛛网作战室 | Canvas 2D | 四色同心环蛛网，10 城节点挂在辐条上，叠降水回波光斑和一条台风路径弧；右侧实时预警、事件流、雷达 / 雷电摘要（雷电显示未接入） | `current` `warnings` `cities` `alerts` `radar` `typhoon` |
| 3 | `neural` | 3D 神经星环 | 原生 WebGL | 粒子星环：8 个数据管线层节点（实况观测、逐时预报、7 日预报、空气质量、城市格点、预警信号、台风路径、卫星 / 雷达）、外环 24 段温雨编码、卫星链路连线，FBO 辉光后处理；两侧 HUD 是管线完整度、长沙实况、24h 降水条、卫星数据源 | `current` `hourly` `satellites` `model` |
| 4 | `factory` | 数据装配车间 | 原生 WebGL | 透视装配车间：4 条数据线（预报线 / 空气质量线 / 城市线 / 监测线）、3 台双连杆解析 IK 机械臂、随进度流动的数据记录；输送线（机架 / 皮带 / 滚筒 / 支腿 / 电机）、数据工件舱、机械臂、控制柜与三色灯塔采用 build123d 部件级 CAD 单体建模后内联简化网格；HUD 有已填 / 计划字段、完整度、四线成功率、批次进度、数据质检允差带、12 城市格点状态 | `factory` `current` `stations` `warnings` `ops` |
| 5 | `forge` | 黑洞熔炉 | 原生 WebGL | 片元着色器画的台风吸积盘（转速随风速，边缘色随最高预警等级）加火星粒子，中心标注吸积盘 / 光子环 / 事件视界；HUD 有台风核心与路径关键点、当前气象、降水回波摘要、降雨柱、卫星数据源、七日摘要、路径卡、风圈（NMC 四象限实况半径）、雷电（未接入） | `current` `typhoon` `radar` `warnings` `hourly` `daily` `satellites` |
| 6 | `loom` | 机械织造 | 原生 WebGL | 3D 织机：经线是 24h 预报（温度调亮度、降水配色、风速调摆幅），纬线和梭子随雨强摆动，格点降水回波织成绳结，7 个日束彩点；HUD 有 24 格降水预报和七日织签 | `current` `hourly` `daily` `radar` |
| 7 | `ion` | 离子电路 | 原生 WebGL | 俯视电路板：8 路数据通道芯片和 12 座城市格点芯片，走线上跑离子脉冲，降水回波成光晕；HUD 有气温、AQI 与污染物、雷电（未接入）、数据源健康（KPI 标签 `ingest /s`、`延迟 ms`、`失败率`、`进行中`）、环境遥测、降水预告、芯片诊断、卫星数据源、运行日志 | `current` `hourly` `radar.cells` `ops` `stations` `satellites` |
| 8 | `park` | 微缩园区 | 原生 WebGL | 等轴测微缩观测场：百叶箱（百叶 / 支腿 / 斜顶）、风塔（三杯风速仪随风速转动 + 风向标）、雷达罩（肋条 / 基座）、观测小屋、雨量筒等由 build123d 部件级 CAD 单体建模内联渲染，12 个城市格点浮标，两台闭式两连杆 IK 机械臂（`ik2`，`_work/themes/park.html`）夹着「温压湿风雨」字牌；HUD 有六项实况、城市格点详情、预警、未来趋势、卫星数据源、数据装配与分发链路 | `current` `hourly` `daily` `stations` `satellites` `factory` `ops` `warnings` |
| 9 | `hq` | 回字形总部 | 原生 WebGL | 俯视回字形院落：build123d 部件级 CAD 单体建模的回字形四翼（台基、檐口、壁柱、窗格亮灯）、四角塔楼（分段塔身 / 塔冠 / 天线）、中央指挥核与广场环、屋顶设备（暖通 / 光伏 / 天线），中庭光柱和粒子颜色跟随最高预警等级；HUD 有预警四色与总数、事件流、卫星数据源、城市格点摘要、城市预警与降水排行、24h 温度 / 降水概率曲线、七日预报、台风专题（台风名与状态读自中央气象台数据，已停编且无预报时显示「已停编 · 无预报」） | `current` `warnings` `alerts` `cities` `hourly` `daily` `typhoon` `satellites` `stations` |
| 0 | `ops` | 调度台 OPS | Canvas 2D | 深蓝网管终端（深空蓝底 + 冰蓝主色，非绿色；琥珀告警 / 珊瑚红异常）：左侧 12 城市格点拓扑和省级汇聚核心，中间信号瀑布、延迟 / 新鲜度波形和 8 通道数据源健康柱（当前值），右侧 KPI、卫星数据源状态条、「数据源明细」（8 路的状态 / 延迟 / 字节 / 负载）、真实获取日志终端 | `current` `stations` `satellites` `ops` `alerts` `meta` |

各主题自有交互：

- `paper`：悬停站点看工程读数；点击站点锁定或解锁，点击空白收放布线；「图层：站点标注」按钮或 `L` 切换标签。
- `spider`：悬停城市看温度 / 降水 / 风 / AQI / 预警等级；点击城市锁定焦点；「图层：预警 / 雷达」按钮切换强调层；`W` 切换蛛网辐条。
- `neural`：拖拽旋转、滚轮缩放；点击星环节点或层级列表聚焦；`R` 复位视角。
- `factory`：点击产线卡片或 3D 输送线聚焦；拖拽水平调整视角（±15°）；「阴影」按钮切换阴影；`R` 复位。
- `forge`：拖拽倾斜风暴；「色温」按钮切换熔炉 / 冰暴；点击路径卡聚焦预测路径；「辉光」按钮或 `G` 切换辉光。
- `loom`：拖拽倾斜（±15°）、滚轮缩放；悬停或点击七日织签高亮线束；「经线 / 纬线」按钮循环全部 / 仅经线 / 仅纬线；「织机灯」按钮或 `L` 切换织机灯。
- `ion`：点击芯片或右侧卡片看诊断；「视图」按钮切换离子流 / 链路；「配色」按钮或 `C` 循环氰蓝 / 品红 / 琥珀。
- `park`：拖拽旋转（±30°）；点击站点浮标或卡片看详情；`R` 复位。
- `hq`：拖拽旋转（±25°）、滚轮缩放；预警 / 城市 / 预报页签高亮翼楼；`B` 切换光束；「自动环绕」按钮切换自动环绕。
- `ops`：悬停站点看详情，点击站点筛选日志；悬停波形看采样；日志按钮或 `T` 切换全部 / warn+ / 选中站点。

## 架构与性能

1. **单文件、无构建的分发方式。** 外壳、数据层和 10 款主题全部装在 `index.html` 里，没有 `package.json`，没有打包器，没有 CDN，没有第三方库。静态扫描：0 个 `<script src>`、0 个 `<link rel=stylesheet>`、0 处 `Math.random`、0 处 `three.js`；全文只有 1 处 `fetch(`，在 `HF.data` 里，主题不联网。代价是所有 CSS 和 JS 手写在一个文件里，没有类型检查和模块边界，隔离只能靠 Shadow DOM 和 IIFE。`_work/assemble.mjs` 是作者侧的拼装脚本（把 `core.html` 和 10 个主题片段拼成 `index.html`），运行时不需要。
2. **外壳 = `<template>` + Shadow DOM + 注册表 + 首挂载懒实例化。** 每款主题是一个 `<template id="tpl-<id>">` 加一个 `mount<Name>(root, host, api)`。`THEMES` 注册表登记 10 项；首次切到某款才 `host.attachShadow({ mode: 'open' })`、克隆模板、调用 mount。切走只是 `hidden`，不卸载，切回不重复挂载；某款挂载抛错只会在自己的 host 里显示错误，其他主题不受影响。
3. **3D 主题不用 three.js，全部手写 WebGL。** 7 款 3D 主题直接写 WebGL1：矩阵运算、着色器、顶点缓冲、FBO 辉光都是几十行以内的手写代码。好处是零 CDN 故障面、零下载等待；代价是没有场景图和材质系统。模型以程序化几何为主；`factory` / `park` / `hq` 的输送线、观测仪器、回字形总部等单体由 `_work/models/` 的 build123d 部件级 CAD 脚本建模、交付闸门校验后，导出简化网格内联进主题，运行时仍无外部文件或库。

性能机制：

- **FPS 统计**：每秒一个窗口，`fps = winFrames * 1000 / 窗口时长`。挂载后、主题切走再切回、文档隐藏再恢复，这三种情况都会重新预热 1.5 s：旧统计窗口关闭、读数清零，预热期和第一个统计窗口结束之前顶栏 FPS 显示 `--`。
- **连续 3 秒低于 30 才降档**：某个窗口 `fps < 30` 则 `lowStreak++`，一旦 `fps >= 30` 清零；`lowStreak >= 3` 才升一档。偶发的一两秒低帧不会触发。
- **降级链**（默认四档，个别主题自定义档数与文案）：L0 `dpr 1`；L1 `dpr 0.75`「已自动降清晰度 (DPR 0.75)」；L2 `dpr 0.75` + 粒子 0.5「粒子规模已减半」；L3 `dpr 0.6` + 关辉光/阴影「已关闭辉光/阴影」。每次降档会重调 `onResize`、调用主题的 `onDowngrade`，并弹 toast。
- **测试口**：`HF.activeRuntime.forceFps(n)` 直接喂一个 FPS 样本，走同一个状态机；`HF.activeRuntime.getStats()` 返回 `{ fps, frames, level, visible, hiddenSkips, lastDt, hostId, id }`。顶栏的 `FPS` / `Q` 就读这里。
- **双层暂停**：每个主题帧循环开头检查 `host.hidden || document.hidden`，主题切走或文档不可见时不渲染、不推进时钟；恢复时 `lastNow` 重置，`dt = clamp(rawDt, 0, 0.05)`，不会瞬移。无论哪一层恢复，都会丢掉跨过隐藏时长的旧统计窗口并重新预热，切回后不会出现假的低帧读数。
- **`prefers-reduced-motion`**：只砍装饰运动。`q.motion` 变成 0.35，主题的装饰动画和补间都乘 `dt * q.motion`，`neural` 还会停掉自动环绕。数据刷新和真实时钟不受影响。

## 数据层 HF.data 与自定义换源

唯一的时间推进接缝仍是 `HF.sim.step(dt)`，`api.createRuntime` 在每个可见主题的每帧调用一次。live 模式下它只推进 `state.t` 和真实北京时间（`state.env`），不再演化任何气象数值；demo 模式（离线兜底）才走原来的固定种子模拟器。所有主题只读 `HF.sim.state`，没有任何主题自己发请求。

`HF.data` 的公开面：

- `HF.data.start()`：boot 时调用。先读 localStorage 缓存，缓存年龄小于 12h 就先应用为 live（`origin: 'cache'`，徽标显示「真实数据（缓存 HH:MM）· 更新中」），再发起网络刷新覆盖。
- `HF.data.refresh(force)`：手动或定时刷新，返回 `Promise<status>`，`status` 取 `ok` / `partial` / `error` / `throttled` / `backoff`。`force=true` 忽略自动刷新间隔，但仍受 30s 手动节流。
- `HF.data.status()`：`state.meta` 的深拷贝摘要。`HF.data.sources`：最近一次各源结果。`HF.data.firstSettled` / `firstSettledPromise` / `HF.dataReady`：首轮请求是否结束；`window.HF.ready` 只表示页面可交互，不等网络。
- `HF.data.CACHE_KEY = 'hf.weather.livecache.v2'`：只存归一化后的 live 快照（`{ savedAt, snapshot }`），不存原始响应。
- `state.meta`：`mode`（live / demo）、`origin`（network / cache / demo）、`loading`、`updatedAt` / `updatedLabel`、`lastAttemptAt`、`stale` / `staleReason`、`refreshSec`、`dataTimezone`、`aqiStandard`、`radarNote`、`sources[]`（逐源 ok / status / latencyMs / bytes / error）、`unavailable.lightning`、`attribution[]`、`counts`。
- `updatedAt` 只在主源 `forecast` 和 `air` 都成功时才前进；主源失败时保留上一次的 `updatedAt`，`updatedLabel` 跟着不变，并置 `stale` 与 `staleReason`（「异常源：…」或「本地缓存，等待网络更新」）。`lastAttemptAt` 每次刷新开始时更新，不管成败。缓存写入时的 `savedAt` 用同一个 `updatedAt`。
- **容错规则**：9 个源用 `Promise.allSettled` 独立结算；每个源首次失败后等约 500ms 重试一次，仍失败只标记该源，其余照常应用；已有真实数据后刷新失败，保留上次真实值并标 stale，不回退模拟；关键源 forecast 拿不到且没有缓存时才进 demo 模式。

加源或换源的步骤：

1. 在 `_work/core.html` 里给 `SOURCE_DEFS` 加一项（id、name、provider、url、used、license、licenseUrl），在 `runSource` 里加对应分支，再写一个 `normalizeXxx` 把响应映射成 `state` 的同名字段。字段形状见 `_work/REALDATA-CONTRACT.md` §3。
2. 在项目根目录执行 `node _work/assemble.mjs` 重新生成 `index.html`。也可以直接改 `index.html`，只是下次拼装会被覆盖。
3. 目标接口必须允许跨域（`Access-Control-Allow-Origin: *`），否则 `file://` 页面（Origin 为 null）拿不到数据。同时保持请求预算（现在正常 11 次、全部重试最坏 22 次，不要再加多）、逐请求 12s 超时、逐源容错，不要在主题里直接 `fetch`。
4. 在署名条、信息抽屉、`NOTICE` 和 `docs/DATA-SOURCES.md` 里补上署名与许可。

## 专业局限与合规

- 模式格点数据不是国家级地面站实测。12 城市格点、4×4 降水格点和长沙实况都是 Open-Meteo 的格点预报或分析值，和站点观测会有差距。
- AQI 是 US EPA 口径，不是中国 HJ 633 的环境空气质量指数，两者不能直接比较。
- `radar.cells` 是格点降水推算，不是雷达测量；`radar.echoTop` 没有公开源，显示 `--`。RainViewer 提供真实雷达帧清单和瓦片，但数据层只取 1 张瓦片做可用性探测，没有任何主题渲染雷达瓦片，也没有逐帧回波动画。
- 中央气象台的预警和台风接口是公开页面的内部接口，不是官方开放 API，随时可能变更；接口失效时页面保留上次数据并标注异常，不编造。
- RainViewer 对个人、教育和小社区免费，没有 SLA；NASA GIBS 是公开服务，可能很慢或超时，页面按 12s 超时容错。
- 台风季之外没有活跃台风，此时显示的是最近一个已停编的台风，页面会注明。
- 预警面板只展示湖南前 4 条最高等级，完整数量看 `warningsTotal`（完整列表口径）。雷电定位未接入。
- 测试环境是 headless Chromium 加 ANGLE SwiftShader 软件渲染、1920×1080，不是真机 GPU 基准。

## 开源与许可

- 代码以 MIT 许可开源，见 `LICENSE`。
- 第三方数据不受代码许可约束，各自的许可与署名要求见 `NOTICE` 和 `docs/DATA-SOURCES.md`：Open-Meteo（CC BY 4.0）、RainViewer（个人 / 教育 / 小社区免费，须署名）、NASA EOSDIS GIBS（公有领域，署名 NASA）、中央气象台（公开页面数据，只读低频，不作再分发，不用于预警发布或决策）。页面底部署名条和 `i` 面板的署名区原文显示 `Weather data by Open-Meteo.com`、`Weather data by RainViewer`、`NASA EOSDIS GIBS`、`中央气象台`，各带官方链接。
- 风格灵感致谢 HALOFLUX（作者 Ryder191，<https://github.com/Ryder191/haloflux>，PolyForm Noncommercial License 1.0.0）。本项目是原创实现，没有使用 HALOFLUX 的源码、样式或素材。
- 引用建议：Zippenfenig (2023) Open-Meteo，Zenodo，doi:10.5281/zenodo.7970649。

## 目录结构

```
index.html            单文件交付物，双击即用
README.md             本文件
LICENSE               代码许可（MIT）
NOTICE                第三方数据署名与许可
docs/DATA-SOURCES.md  数据源详表：端点、参数、样例、字段映射、许可、红线
screenshots/          发布用截图（10 款主题，1920×1080）
_work/                作者侧工作目录，运行 index.html 不需要
  core.html           外壳、数据层 HF.data、模拟器
  themes/<id>.html    10 个主题片段
  models/             部件级 CAD 建模源文件、STEP、交付闸门报告与网格导出脚本（factory / park / hq）
  assemble.mjs        拼装脚本
  REALDATA-CONTRACT.md 真实数据接入契约（state 字段形状）
  recon/REALDATA-RECON.md 数据源侦察记录（端点实测、许可、限制）
  verify/             验证脚本、报告、评审记录、验收截图
```

原项目是一个本地 React + Vite 气象大屏，保持不动；本目录是它的真实数据重写版本。

## 验证方式

- 验证脚本见 `_work/verify/verify.mjs`，报告见 `_work/verify/REPORT.md`。脚本需要本机装有 Playwright 和 Chromium，检查项覆盖外壳静态扫描与网络白名单、主题注册与懒挂载、原生 WebGL 路径、降级与暂停、reduced-motion、真实数据与独立温度对照、离线降级与缓存恢复、刷新节流与请求预算（C1 到 C14）。最近一次双轮验收（2026-12-16 三项优化后，见 `_work/verify/REPORT.md`、`run-round1.log`、`run-round2.log`，以文件当前内容为准）：两轮均 **14/14 PASS**，退出码 0，控制台错误 0、警告 0、白名单外请求 0，10 张 1920×1080 截图非空白。另有响应式遮挡审计、部件级 CAD 检查与视觉/跨家族评审报告（均在 `_work/verify/`）。`_work/verify/smoke.mjs` 用来快速过一遍 10 款主题。
- 运行环境是 headless Chromium、1920×1080、WebGL 走 ANGLE SwiftShader 软件渲染。这是软件渲染下的通读结果，只说明页面在该环境里能跑通，不是性能基准，不能据此推断真机帧率。
- 验收截图在 `_work/shots/<id>.png`，发布用截图在 `screenshots/`。
