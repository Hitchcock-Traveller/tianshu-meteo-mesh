# REALDATA-RECON — 真实数据源侦察（2026-12-16 凌晨，本机实测）

> 本机（Windows，网络可达国际/国内公开接口）用 `node fetch` / `curl.exe -D -` 实测，全部带 `Origin: null`（file:// 页面等价）。
> 结论：以下 4 类公开源 **status 200 且 `access-control-allow-origin: *`**，可被单文件 `file://` 页面直接 `fetch`。

## 1. Open-Meteo（气象实况/逐时/7 日预报/空气质量/多城市/格点）— ✅ 可用

- **许可**：API 数据 **CC BY 4.0**（https://open-meteo.com/en/license ），页面必须显示署名并带链接，建议写法：
  `<a href="https://open-meteo.com/">Weather data by Open-Meteo.com</a>`；数据源包含 DWD/ECMWF/NOAA/CMA(CC-BY)/CAMS 等。免费 API 面向非商业；本机实测每分钟限额 600（`X-RateLimit-Limit: 600`, `X-RateLimit-Window: 60`）。
- **预报接口** (CORS `*`，~0.3–1.7s)：
  `https://api.open-meteo.com/v1/forecast?latitude=28.23&longitude=112.93&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,surface_pressure&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_direction_10m,visibility,uv_index,dew_point_2m,surface_pressure&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,sunrise,sunset&timezone=Asia%2FShanghai&forecast_days=7&past_days=1&wind_speed_unit=ms`
  - 实测 `current` 样例（2026-12-16T00:30 +08）：`{"time":"2026-12-16T00:30","interval":900,"temperature_2m":1,"precipitation":0.23,"weather_code":53,"relative_humidity_2m":96,"apparent_temperature":-3.7,"cloud_cover":100,"wind_speed_10m":4.84,"wind_direction_10m":344,"wind_gusts_10m":10.1,"surface_pressure":1024.4}`
  - `hourly`（past_days=1 + 7d）= 192 条（2026-12-15T00:00 → 2026-12-22T23:00）。`visibility` 单位 **米**（实测 3920），`uv_index`、`dew_point_2m`、`surface_pressure` 同为逐时数组。
  - **取 24h 切片**：`hourly.time` 找与 `current.time` 同小时（`slice(0,13)` 相等）的索引 `idx`；`hourly[ idx .. idx+23 ]`。`precip24` = `sum(hourly.precipitation[idx-24..idx-1])`；`tempChange24h` = `hourly.temperature_2m[idx] - [idx-24]`；`pressureChange3h` = `hourly.surface_pressure[idx] - [idx-3]`。
  - **daily** 共 8 条（首条 2026-12-15 = 昨天）；**今天 = 索引 1 起 7 条**（或按 `daily.time >= today` 过滤）。字段：weather_code, temperature_2m_max/min, precipitation_probability_max, precipitation_sum, wind_speed_10m_max, sunrise, sunset。
  - 单位：`wind_speed_unit=ms` → 风速 m/s；温度 ℃；降水 mm；气压 hPa；能见度 m；timezone=Asia/Shanghai。
- **空气质量接口** (CORS `*`)：
  `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=28.23&longitude=112.93&current=us_aqi,pm10,pm2_5,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide&timezone=Asia%2FShanghai`
  - 实测 `current` 字段名：`us_aqi, pm2_5, pm10, ozone, nitrogen_dioxide, sulphur_dioxide, carbon_monoxide`（单位 μg/m³，us_aqi 为 US EPA）。
  - **没有** `china_aqi` 字段（实测 400: Invalid value ... china_aqi）。→ 页面须标注 `AQI · US EPA（Open-Meteo/CAMS）`，不要冒充中国 HJ 633。
  - **多城市支持**：`latitude=28.23,27.83,...&longitude=112.93,113.13,...` 返回**数组**（实测 200，按顺序一一对应）。
- **多城市/多格点预报**：forecast 接口同样支持逗号分隔多坐标，返回数组；每项含 `current`。实测 10 城一次请求 ~4.8KB，200 OK。
- **WMO weather_code → 中文天气现象**（Open-Meteo 官方文档 https://open-meteo.com/en/docs 的 WMO Weather interpretation codes）：
  0 晴；1 晴间多云；2 多云；3 阴；45 雾；48 雾凇；51/53/55 毛毛雨（小/中/大）；56/57 冻毛毛雨；61 小雨；63 中雨；65 大雨；66/67 冻雨；71 小雪；73 中雪；75 大雪；77 米雪；80 阵雨；81 中阵雨；82 强阵雨；85/86 阵雪；95 雷暴；96/99 雷暴伴冰雹。

## 2. 中央气象台 NMC 公开接口（预警信号 + 台风路径）— ✅ 可用（公开页面数据，只读低频）

- **预警列表**：`https://www.nmc.cn/rest/findAlarm?pageNo=1&pageSize=200&signalType=&signalLevel=&order=1`
  - 实测 200，`access-control-allow-origin: *`，`content-type: application/json;charset=UTF-8`，~31KB。
  - 响应：`{"msg":"success","code":0,"data":{"page":{"pageNo":1,"pageSize":200,"count":1239,"prev":null,"next":2,"list":[{"alertid":"43061141600000_20261216000545","issuetime":"2026/12/16 00:04","url":"/publish/alarm/...html","title":"湖南省岳阳市气象台发布暴雪蓝色预警信号","pic":"https://image.nmc.cn/assets/img/alarm/p0006004.png"}]}}}`
  - **只有** alertid / issuetime / url / title / pic（没有结构化 province/type/level）。需要从 `title` 解析：
    `^(?<area>.+?气象台)发布(?<type>.+?)(?<level>红色|橙色|黄色|蓝色)预警`（实际有「预警信号」「预警」两种结尾；type 可能含「大风」「雷电」「道路结冰」「暴雪」「寒潮」等）。
  - 本期实测：全国 1239 条；pageSize=200 前 200 条里湖南相关 **41 条**（regex `湖南|长沙|株洲|湘潭|衡阳|岳阳|益阳|常德|郴州|永州|怀化|张家界|湘西|娄底|邵阳`），例：`湖南省岳阳市气象台发布暴雪蓝色预警信号`、`湖南省岳阳市华容县气象台发布道路结冰黄色预警信号`。无 province 查询参数（实测 `province=` 返回 417，`area=` 无效同无参）。→ 取 `pageSize=200` 过滤即可，或翻 2 页（pageNo=1..2）扩大覆盖（每次 2 请求，5–10 分钟一次，可接受）。
  - 详情页 `https://www.nmc.cn/publish/alarm/<alertid>.html` 实测 200 但 CORS 头为空（不要 fetch）。
- **台风列表**：`https://typhoon.nmc.cn/weatherservice/typhoon/jsons/list_default?t=<epoch_ms>`
  - 实测 200，CORS `*`，`content-type: application/octet-stream`，~3KB；正文是 JSONP：`typhoon_jsons_list_default(({"typhoonList":[[3382203,"CEMPAKA","查帕卡","2632","2632",null,"...","stop"],...]}))`。注意用 `.text()` 后取 `indexOf('((')+2 .. lastIndexOf('))')` 再 `JSON.parse`（不要依赖响应头编码）。
  - 数组字段：[id, nameEn, nameCn, code, code2, null, 名称含义, status]；status `"stop"` = 已停编。**实测 2026-12-16 当前 35 个历史台风全部 stop，无活跃台风**（台风季结束）。
  - **台风详情**：`https://typhoon.nmc.cn/weatherservice/typhoon/jsons/view_<id>?t=<epoch_ms>`（实测 id 3382203 → 200，CORS `*`，15KB，JSONP `typhoon_jsons_view_3382203({"typhoon":[...]})`）。
    `typhoon[0..7]` = [id, nameEn, nameCn, code, code2, null, 名称含义, status]；`typhoon[8]` = 点数组（33 个）。
    每个点：`[pointId, "202611070600", timestampMs, "TS", lon, lat, pressure, wind(m/s), "WNW", moveSpeed, [["30KTS",r1,r2,r3,r4,pid],...], {forecastObj}, ["202611111700","2026年11月11日17时00分",null,null]]`
    - `point[3]` 等级（TD/TS/STS/TY/STY/SuperTY）、`[4]` lon、`[5]` lat、`[6]` pressure hPa、`[7]` wind m/s、`[8]` 移向 16 方位字符串（如 "WNW"/"ENE"）、`[9]` 移速 km/h、`[10]` 风圈数组。
    - `point[11]` = 预报对象：`{"BABJ":[[12,"202611070600",140.4,20.9,980,30,"BABJ","STS"], ...]}`，每条 `[leadHours, issueTime, lon, lat, pressure, wind, agency, level]`。实测最新点通常只有 12h 预报（1 条）或更多；**不要假设 ≥6 条**。
    - 建议：active = `list.some(status!=='stop')`；有活跃取活跃，否则取列表第 0 个（最新）标为「最近台风（已停编）」；track 取全部点；forecast 取**最后一个点**的 BABJ（无则对象里第一个 key）预报；若为空则 `[]`。
    - 方位字符串→角度：`{N:0,NNE:22.5,NE:45,ENE:67.5,E:90,ESE:112.5,SE:135,SSE:157.5,S:180,SSW:202.5,SW:225,WSW:247.5,W:270,WNW:292.5,NW:315,NNW:337.5}`。
- **版权/合规**：中央气象台公开页面数据；本页面仅低频（5–10 分钟）只读拉取并显著署名「数据来源：中央气象台（nmc.cn）」，不作再分发、不用于预警发布/决策；接口非官方开放 API，可能变更 → 必须容错降级。

## 3. RainViewer 天气雷达（真实雷达拼图帧 + 瓦片）— ✅ 可用（个人/教育免费，须署名）

- **许可**：https://www.rainviewer.com/api.html —— free for personal / educational / small community；**须显示 "Weather data by RainViewer" 并带 https://www.rainviewer.com/ 链接**；无硬性限速但要求激进缓存、勿滥用；不保证 SLA。
- `https://api.rainviewer.com/public/weather-maps.json`：200，CORS `*`，818B。
  `{version:"2.0", generated:epoch, host:"https://tilecache.rainviewer.com", radar:{past:[{time, path:"/v2/radar/<hash>"}...], nowcast:[{time,path}...]}, satellite:{...}}`。
- 瓦片 URL 形如 `${host}${path}/256/{z}/{x}/{y}/{color}/{smooth}_{snow}.png`；实测长沙区域 `https://tilecache.rainviewer.com/v2/radar/<path>/256/7/104/53/2/1_1.png` → 200 `image/png` ~33KB，CORS `*`（z=5 的 x=26,y=13 同样可用，取最新 past 帧）。
- 用途：状态里提供 `radar.frames = {past, nowcast, host, path, tileUrl}`；主题可选展示真实雷达瓦片。**数值型 radar.cells** 由 Open-Meteo 多格点降水推算（见契约），须标注「格点降水推算，非雷达实测」。不逐帧拉瓦片（只拉 1 张用于状态/缩略图，5 分钟一次）。

## 4. NASA EOSDIS GIBS — 向日葵-9 红外云图瓦片 — ✅ 可用（公有领域，署名 NASA）

- 数据政策：NASA 数据公开（public domain / 署名 NASA EOSDIS GIBS）。
- 图层：`Himawari_AHI_Band13_Clean_Infrared`，WMTS REST 模板：
  `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/Himawari_AHI_Band13_Clean_Infrared/default/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png`（注意 **y 在 x 前**）。
  实测长沙 z=5 → `/5/13/26.png` → 200 `image/png` 69,350B，**CORS `*`**；`.jpg` 也 200（47,873B）。`default` 时间 = 最新。Level6 最大 z=6。
  带日期的时间路径（`/default/2026-12-15/...`）实测超时/失败 → 用 `default`。
- 用途：`state.satImagery = { url, layer, source:'NASA EOSDIS GIBS', title:'向日葵-9号 Band13 红外云图', ok }`；`state.satellites` 第 1 项为 HIMAWARI-9 实况（status 由该瓦片探测结果决定）；FY 系列无公开免密实况接口 → `未接入`（不要伪造）。

## 5. 实测不可用 / 不选的源

- **HKO**：`data.weather.gov.hk` 实测返回 "Please include valid parameters"、CORS 无 → 不用。
- **wttr.in**：200 CORS `*`，字段冗余（与 Open-Meteo 重复），不引入。
- **和风天气/彩云/OpenWeatherMap**：需 API Key → 不引入（公开免密原则）。
- **雷电定位**：未找到免费、免密钥、CORS 友好的实时雷电定位源（Open-Meteo `lightning_potential` 实测 null/不可用）→ **不伪造**，`state.lightning = []`，`state.meta.unavailable.lightning = '暂无公开免密钥雷电定位源（未接入）'`，相关主题显示「未接入」。
- **中国 AQI (HJ 633)**：Open-Meteo 无 `china_aqi` 字段 → 页面用 US AQI 并明确标注口径。

## 6. 坐标表（真实经纬度）

- 10 城（现有 CITY_TABLE 名/布局 x,y 不变）：长沙 28.23,112.93；株洲 27.83,113.13；湘潭 27.85,112.90；衡阳 26.89,112.57；常德 29.03,111.70；岳阳 29.36,113.13；益阳 28.55,112.36；郴州 25.77,113.01；永州 26.42,111.61；怀化 27.55,109.99。
- 12 城市格点（替代原 12 个虚构站点；x,y 归一化 = `(lon-108.5)/6`, `(30.5-lat)/6`）：
  HN01 长沙 28.23,112.93 (x.738,y.378) / HN02 株洲 27.83,113.13 (x.772,y.445) / HN03 湘潭 27.85,112.90 (x.733,y.442) / HN04 衡阳 26.89,112.57 (x.678,y.602) / HN05 邵阳 27.24,111.47 (x.495,y.543) / HN06 岳阳 29.36,113.13 (x.772,y.190) / HN07 常德 29.03,111.70 (x.533,y.245) / HN08 张家界 29.12,110.48 (x.330,y.230) / HN09 益阳 28.55,112.36 (x.643,y.325) / HN10 郴州 25.77,113.01 (x.752,y.788) / HN11 永州 26.42,111.61 (x.518,y.680) / HN12 怀化 27.55,109.99 (x.248,y.492)。
- 4×4 湖南降水格点（radar cells 源）：lon ∈ {108.8, 110.6, 112.4, 114.2}，lat ∈ {24.8, 26.6, 28.4, 30.2}（16 点，一次 multi-coord forecast，`current=precipitation`）。

## 7. 频率/合规红线（写进契约）

- 刷新周期 300s（5 分钟）；手动刷新最短间隔 30s（防连点刷接口）；隐藏标签页/主题暂停时**不**额外拉取；刷新失败指数退避（≥60s）。
- 每次刷新总请求 ≤ 14（forecast 1 + air 1 + cities forecast 1 + cities air 1 + grid 1 + nmc alarm 1–2 + typhoon list 1 + typhoon detail 1 + rainviewer json 1 + rainviewer tile 1 + gibs tile 1）。
- 所有外部请求必须带 `AbortController` 超时（10–15s）；逐源独立容错（Promise.allSettled）。
- UI 必须常显署名（Open-Meteo CC BY 4.0、RainViewer、NASA GIBS、中央气象台），信息抽屉列明来源/许可/更新时间/局限；页面明确声明「非官方发布渠道，不得用于预警发布、防灾决策或航海/航空等安全关键用途」。
- 离线/全部失败 → 明确标注「离线演示 · 模拟数据 DEMO」（不冒充真实）；已有真实数据但刷新失败 → 保留上次真实数据并标 stale，不回退到模拟。
