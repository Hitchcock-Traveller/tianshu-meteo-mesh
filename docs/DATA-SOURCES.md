# 数据来源详表 · DATA-SOURCES

> 适用对象：天枢气象 · TIANSHU METEOROLOGICAL MESH 的单文件 `index.html`。
> 事实来源：`_work/recon/REALDATA-RECON.md`（2026-12-16 本机实测，带 `Origin: null` 请求，等价于 `file://` 页面）和 `_work/core.html` 的数据层实现。端点、字段和许可以提供方页面为准，一旦变更请同步更新本文件和 `NOTICE`。
> 本项目是非官方发布渠道，不得用于气象预警发布、防灾减灾决策、航海、航空、航天等安全关键用途。

## 0. 一览

页面运行时只请求下面 9 个源、7 个域名，全部免密钥、全部返回 `Access-Control-Allow-Origin: *`：

| id | 域名 | 提供方 | 用途 | 每轮请求数 | 许可 / 署名 |
|---|---|---|---|---|---|
| `forecast` | api.open-meteo.com | Open-Meteo | 长沙实况、24h 逐时、7 日预报、能见度 / UV / 露点 / 气压、日出日落 | 1 | CC BY 4.0 |
| `air` | air-quality-api.open-meteo.com | Open-Meteo / CAMS | 长沙 US AQI 与 6 项污染物 | 1 | CC BY 4.0 |
| `citiesForecast` | api.open-meteo.com | Open-Meteo | 12 个城市坐标的温度 / 降水 / 风 | 1 | CC BY 4.0 |
| `citiesAir` | air-quality-api.open-meteo.com | Open-Meteo / CAMS | 12 个城市坐标的 US AQI | 1 | CC BY 4.0 |
| `grid` | api.open-meteo.com | Open-Meteo | 4×4 共 16 个格点的当前降水，推算 `radar.cells` | 1 | CC BY 4.0 |
| `nmcAlarm` | www.nmc.cn | 中央气象台 | 全国完整预警列表（`pageSize=1500`）里筛出的湖南预警、全国总数 | 1 | 公开页面数据，非官方 API |
| `nmcTyphoon` | typhoon.nmc.cn | 中央气象台 | 台风列表 + 详情（路径、强度、预报） | 2 | 公开页面数据，非官方 API |
| `rainviewer` | api.rainviewer.com、tilecache.rainviewer.com | RainViewer | 雷达帧清单 + 1 张长沙区域雷达瓦片（仅探测可用性、延迟、字节数，不渲染） | 2 | 个人 / 教育 / 小社区免费，须署名 |
| `gibs` | gibs.earthdata.nasa.gov | NASA EOSDIS GIBS | 向日葵-9 号 Band13 红外云图 1 张瓦片 | 1 | NASA 公开数据，署名 |

正常情况下单次刷新 11 个请求。每个源首次失败后会等约 500ms 重试一次（每次尝试 12s 超时），所有源都重试时最坏 22 个；离线（`navigator.onLine === false`）时 0 个。任何主题都不自己发请求，全部经过 `HF.data`。

## 1. Open-Meteo 预报（`forecast`）

### 1.1 端点

```
https://api.open-meteo.com/v1/forecast?latitude=28.23&longitude=112.93
  &current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,surface_pressure
  &hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_direction_10m,visibility,uv_index,dew_point_2m,surface_pressure
  &daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,sunrise,sunset
  &timezone=Asia%2FShanghai&forecast_days=7&past_days=1&wind_speed_unit=ms
```

### 1.2 参数

| 参数 | 取值 | 说明 |
|---|---|---|
| `latitude` / `longitude` | 28.23 / 112.93 | 长沙城市格点，不是站点 |
| `current` | 10 个变量 | 实况，`interval` 实测 900 秒 |
| `hourly` | 10 个变量 | 含能见度、UV、露点、气压 |
| `daily` | 8 个变量 | 含日出日落、日降水量、日最大风速 |
| `past_days` | 1 | 多取昨天一天，用来算 24h 变温、3h 气压变化、24h 降水 |
| `forecast_days` | 7 | 7 日预报 |
| `wind_speed_unit` | `ms` | 风速用 m/s，默认是 km/h |
| `timezone` | `Asia/Shanghai` | 北京时间 |

### 1.3 响应样例（侦察实测，2026-12-16 00:30 +08）

`current`：

```json
{"time":"2026-12-16T00:30","interval":900,"temperature_2m":1,"precipitation":0.23,"weather_code":53,"relative_humidity_2m":96,"apparent_temperature":-3.7,"cloud_cover":100,"wind_speed_10m":4.84,"wind_direction_10m":344,"wind_gusts_10m":10.1,"surface_pressure":1024.4}
```

- `hourly`：`past_days=1` 加 7 天共 192 条（2026-12-15T00:00 到 2026-12-22T23:00），各变量是等长数组，靠 `hourly.time` 对齐。`visibility` 单位是米（实测 3920）。
- `daily`：共 8 条，首条是昨天，今天从索引 1 起；字段 weather_code、temperature_2m_max / min、precipitation_probability_max、precipitation_sum、wind_speed_10m_max、sunrise、sunset。

### 1.4 切片与派生规则

| 派生量 | 规则 |
|---|---|
| 逐时切片起点 `idx` | 在 `hourly.time` 里找与 `current.time` 同小时的索引（`time.slice(0, 13)` 相等） |
| 24h 逐时 | `hourly[idx .. idx+23]` |
| 24h 降水 `precip24` | `sum(hourly.precipitation[idx-24 .. idx-1])` |
| 24h 变温 `tempChange24h` | `hourly.temperature_2m[idx] - hourly.temperature_2m[idx-24]` |
| 3h 气压变化 `pressureChange3h` | `hourly.surface_pressure[idx] - hourly.surface_pressure[idx-3]` |
| 能见度 | `hourly.visibility[idx]`（米）除以 1000，得 km |
| UV | `hourly.uv_index[idx]`，当前小时值，不是日最大值 |
| 露点 | `hourly.dew_point_2m[idx]` |
| 7 日 | `daily` 里今天起的 7 条（索引 1 起，或按 `daily.time >= 今天` 过滤） |
| 缺失 | 任一值取不到就是 `null`，不编造 |

### 1.5 字段映射

| `state` 字段 | API 字段 | 换算 / 口径 |
|---|---|---|
| `current.temp` | `current.temperature_2m` | ℃ |
| `current.feels` | `current.apparent_temperature` | ℃ |
| `current.humidity` | `current.relative_humidity_2m` | % |
| `current.pressure` | `current.surface_pressure` | hPa，本站气压不是海平面气压 |
| `current.wind` / `windDir` / `gust` | `wind_speed_10m` / `wind_direction_10m` / `wind_gusts_10m` | m/s（`wind_speed_unit=ms`）、度、m/s |
| `current.rain` | `current.precipitation` | mm |
| `current.cloud` | `current.cloud_cover` | % |
| `current.weatherCode` / `weatherText` | `current.weather_code` | WMO code，查下表转中文 |
| `current.visibility` | `hourly.visibility[idx]` | 米除以 1000 |
| `current.dew` | `hourly.dew_point_2m[idx]` | ℃ |
| `current.uv` / `uvLevel` | `hourly.uv_index[idx]` | 分级见下 |
| `current.windLevel` | `wind_speed_10m` | 蒲福风级，阈值见下 |
| `current.windDirText` | `wind_direction_10m` | 16 方位，见下 |
| `current.tempChange24h` / `pressureChange3h` / `precip24` | `hourly.*` | 见 1.4 |
| `current.sunrise` / `sunset` | `daily.sunrise` / `daily.sunset` | 北京时间 |
| `hourly[]` | `hourly.*` | `{ hour, temp, rainProb, rain, wind, windDir, cond, code, windLevel, windDirText }` |
| `daily[]` | `daily.*` | `{ day, date, high, low, rainProb, wind, cond, precipSum, sunrise, sunset, code }`，`aqi` 为 null |

WMO `weather_code` 到中文现象（与 Open-Meteo 官方的 WMO Weather interpretation codes 一致）：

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

蒲福风级（10 分钟风速 m/s 的下限，风速达到下限即取该级，最高 17 级）：

| 级 | 下限 | 级 | 下限 | 级 | 下限 |
|---|---|---|---|---|---|
| 0 | 0.0 | 6 | 10.8 | 12 | 32.7 |
| 1 | 0.3 | 7 | 13.9 | 13 | 37.0 |
| 2 | 1.6 | 8 | 17.2 | 14 | 41.5 |
| 3 | 3.4 | 9 | 20.8 | 15 | 46.2 |
| 4 | 5.5 | 10 | 24.5 | 16 | 51.0 |
| 5 | 8.0 | 11 | 28.5 | 17 | 56.1 |

16 方位风向（角度除以 22.5 四舍五入后取模 16）：北、北东北、东北、东东北、东、东东南、东南、南东南、南、南西南、西南、西西南、西、西西北、西北、北西北。

UV 分级：低于 3 为 1 级，3 到 6 为 2 级，6 到 8 为 3 级，8 到 11 为 4 级，11 及以上为 5 级。

### 1.6 多城市与降水格点

预报接口支持逗号分隔的多坐标，返回数组，按请求顺序一一对应。

- **12 城市预报 `citiesForecast`**：`latitude=28.23,27.83,...&longitude=112.93,113.13,...&current=temperature_2m,precipitation,wind_speed_10m,weather_code&timezone=Asia%2FShanghai&wind_speed_unit=ms`。坐标见第 7 节的 12 点表，一次请求 12 个坐标。`state.cities[10]` 不是按坐标顺序截取，而是拿 `CITY_TABLE` 里的 10 个城市名（长沙、株洲、湘潭、衡阳、常德、岳阳、益阳、郴州、永州、怀化）到响应里逐个按 `name` 匹配，x、y 用原布局表；多出的邵阳、张家界只进 `state.stations[12]`，后者按坐标顺序取全部 12 个。侦察实测 10 城一次请求约 4.8 KB。
- **12 城市空气 `citiesAir`**：同样 12 个坐标，`current=us_aqi`，同样按城市名匹配后给 10 城面板的 `cities[].aqi`。
- **4×4 降水格点 `grid`**：16 个坐标，`current=precipitation`。经度取 108.8、110.6、112.4、114.2，纬度取 30.2、28.4、26.6、24.8。归一化：降水 ≥ 0.1 mm 的格点生成一个 `radar.cells` 单体；反射率按 Z = 200 R^1.6 由最大格点降水换算；无降水时 `cells` 为空数组。`radar.echoTop` 没有公开源，为 `null`。

### 1.7 许可、限频与引用

- **许可**：API 数据为 CC BY 4.0（<https://open-meteo.com/en/license>）。页面必须署名并带链接，建议写法 `<a href="https://open-meteo.com/">Weather data by Open-Meteo.com</a>`。底层数据来自 DWD、ECMWF、NOAA、CMC、Météo-France、JMA、CMA（CC-BY）、CAMS 等机构和国家气象服务的开放数据。
- **限频**：免费 API 面向非商业用途；侦察实测响应头 `X-RateLimit-Limit: 600`、`X-RateLimit-Window: 60`（每分钟 600 次）。页面每 5 分钟一轮、每轮 5 次 Open-Meteo 请求（全部重试时 10 次），远低于限额。
- **引用**：Zippenfenig (2023). Open-Meteo. Zenodo. <https://doi.org/10.5281/zenodo.7970649>

## 2. Open-Meteo 空气质量（`air`）

### 2.1 端点

```
https://air-quality-api.open-meteo.com/v1/air-quality?latitude=28.23&longitude=112.93
  &current=us_aqi,pm10,pm2_5,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide
  &timezone=Asia%2FShanghai
```

### 2.2 响应与映射

`current` 的字段名是 `us_aqi, pm2_5, pm10, ozone, nitrogen_dioxide, sulphur_dioxide, carbon_monoxide`，污染物单位 μg/m³。

| `state.current` 字段 | API 字段 | 口径 |
|---|---|---|
| `aqi` | `us_aqi` | US EPA 空气质量指数 |
| `pm25` / `pm10` | `pm2_5` / `pm10` | μg/m³ |
| `o3` / `no2` / `so2` / `co` | `ozone` / `nitrogen_dioxide` / `sulphur_dioxide` / `carbon_monoxide` | μg/m³ |

### 2.3 口径说明

- 实测接口**没有** `china_aqi` 字段（请求该字段返回 400 Invalid value），所以页面只能标 `AQI · US EPA（Open-Meteo / CAMS）`，不能冒充中国 HJ 633 口径。
- 底层模型是 CAMS（哥白尼大气监测服务），是再分析 / 预报值，不是站点监测。
- 许可与限频同第 1 节。

## 3. 中央气象台预警信号（`nmcAlarm`）

### 3.1 端点

```
https://www.nmc.cn/rest/findAlarm?pageNo=1&pageSize=1500&signalType=&signalLevel=&order=1
```

侦察实测（`pageSize=200` 时）：200，`access-control-allow-origin: *`，`content-type: application/json;charset=UTF-8`，约 31 KB。没有按省筛选的参数（实测 `province=` 返回 417，`area=` 无效），所以页面用 `pageSize=1500` 一次取回完整列表，再在本地筛湖南。实测这样一页就装得下当前全部预警（`data.page.list.length` 等于 `data.page.count`，例如 1204 / 1204）；列表一旦超过 1500 条，超出部分会漏掉。

### 3.2 响应样例（2026-12-16，侦察时 `pageSize=200`）

```json
{"msg":"success","code":0,"data":{"page":{"pageNo":1,"pageSize":200,"count":1239,"prev":null,"next":2,"list":[{"alertid":"43061141600000_20261216000545","issuetime":"2026/12/16 00:04","url":"/publish/alarm/...html","title":"湖南省岳阳市气象台发布暴雪蓝色预警信号","pic":"https://image.nmc.cn/assets/img/alarm/p0006004.png"}]}}}
```

列表项只有 `alertid`、`issuetime`、`url`、`title`、`pic`，没有结构化的省份、类型、等级字段。

### 3.3 解析与映射

| 步骤 | 规则 |
|---|---|
| 筛湖南 | `title` 命中 `/湖南\|长沙\|株洲\|湘潭\|衡阳\|邵阳\|岳阳\|常德\|张家界\|益阳\|郴州\|永州\|怀化\|娄底\|湘西/` |
| 解析标题 | `^(.+?)气象台发布(.+?)(红色\|橙色\|黄色\|蓝色)预警(?:信号)?$`，得到气象台（area）、类型（type）、等级（level）；结尾有「预警信号」和「预警」两种 |
| 排序 | red > orange > yellow > blue，同级新到旧 |
| 展示 | `state.warnings` 只放前 4 条：`{ id, type, level, area, title, issuedAt, date, detail, source: 'NMC' }` |
| 计数 | `state.warningsTotal` 是完整列表里命中的全部湖南条目数（`all.length`）；全国总数在 `meta.counts.nationalWarnings`（取 `page.count`） |
| 城市等级 | 城市名出现在某条湖南预警的 `area` 或 `title` 里即算命中；`state.cities[].level` 取命中预警的最高等级，没有则 `none` |

侦察时（`pageSize=200`）实测：全国 1239 条，第一页 200 条里湖南相关 41 条，例如「湖南省岳阳市气象台发布暴雪蓝色预警信号」「湖南省岳阳市华容县气象台发布道路结冰黄色预警信号」；改为 `pageSize=1500` 后，`warningsTotal` 统计的是完整列表里的湖南条目。

### 3.4 合规

- 详情页 `https://www.nmc.cn/publish/alarm/<alertid>.html` 实测 200 但没有 CORS 头，页面不请求它。
- 这是中央气象台公开网站页面的内部接口，不是官方开放 API，可能随时变更，必须容错。
- 只读、低频（每 5 分钟一次），显著署名「数据来源：中央气象台」，不作再分发，不用于预警发布或决策。

## 4. 中央气象台台风路径（`nmcTyphoon`）

### 4.1 端点

```
https://typhoon.nmc.cn/weatherservice/typhoon/jsons/list_default?t=<epoch_ms>
https://typhoon.nmc.cn/weatherservice/typhoon/jsons/view_<id>?t=<epoch_ms>
```

两个接口实测 200，CORS `*`，正文是 JSONP（响应头是 `application/octet-stream`）。要用 `.text()` 取正文，再截取 `indexOf('((') + 2` 到 `lastIndexOf('))')` 之间做 `JSON.parse`，不要依赖响应头编码。

### 4.2 列表

```
typhoon_jsons_list_default(({"typhoonList":[[3382203,"CEMPAKA","查帕卡","2632","2632",null,"名称含义","stop"], ...]}))
```

数组字段：`[id, nameEn, nameCn, code, code2, null, 名称含义, status]`，`status` 为 `"stop"` 表示已停编。选择规则：有活跃台风（`status !== 'stop'`）取第一个活跃的，否则取列表第一个（最新）并标「已停编」。实测 2026-12-16 列表里 35 个台风全部 stop，没有活跃台风。

### 4.3 详情与点结构

`typhoon[0..7]` 同列表字段，`typhoon[8]` 是点数组（侦察样本 33 个点）。每个点：

```
[pointId, "202611070600", timestampMs, "TS", lon, lat, pressure, wind, "WNW", moveSpeed,
 [[ "30KTS", r1, r2, r3, r4, pid ], ...], { forecastObj }, ["202611111700", "2026年11月11日17时00分", null, null]]
```

| 下标 | 含义 |
|---|---|
| `[1]` | 时间 `YYYYMMDDHHmm` |
| `[3]` | 强度等级：TD / TS / STS / TY / STY / SuperTY |
| `[4]` / `[5]` | 经度 / 纬度 |
| `[6]` / `[7]` | 中心气压 hPa / 最大风速 m/s |
| `[8]` / `[9]` | 移向（16 方位英文缩写）/ 移速 km/h |
| `[10]` | 风圈数组，每行 `[code, q1, q2, q3, q4, pid]`，例如 `["30KTS",200,150,150,250]`；解析成 `{ code, quad: [q1, q2, q3, q4] }`，四个象限的半径（km），顺序沿用原始数组 |
| `[11]` | 预报对象，按机构分组，例如 `"BABJ":[[12,"202611070600",140.4,20.9,980,30,"BABJ","STS"], ...]`，每条是 `[leadHours, issueTime, lon, lat, pressure, wind, agency, level]` |

### 4.4 映射

| `state.typhoon` 字段 | 来源 |
|---|---|
| `active` / `name` / `nameEn` / `code` / `status` | 列表项 |
| `pressure` / `wind` / `lon` / `lat` | 最新点 |
| `moveDir` / `moveSpeed` | 最新点 `[8]` / `[9]`，移向由英文缩写换算成角度 |
| `track[]` | 全部点：`{ lon, lat, t（相对最新点的小时数，≤ 0）, wind, pressure, level, time }` |
| `forecast[]` | 最新点的 BABJ 预报，没有则取预报对象里第一个机构；可能只有 1 条，也可能为空 |
| `windCircles[]` | 最新点的风圈数组经 `normalizeWindCircles` 得到 `[{ code, quad: [q1, q2, q3, q4] }]`，只保留有 `code` 的行；每个 `track[]` 点也带自己的 `windCircles` |
| `updatedAtLabel` | 最新点时间 |

等级中文：TD 热带低压级、TS 热带风暴级、STS 强热带风暴级、TY 台风级、STY 强台风级、SuperTY 超强台风级。按风速换算等级时用下限 17.2 / 24.5 / 32.7 / 41.5 / 51 m/s。

界面口径：`forge` 有风圈数据时标注「风圈 · NMC 实况（四象限 km）」，摘要最多列 3 个风圈，写作 `code · q1/q2/q3/q4 km`，图例是「风圈 · NMC 四象限」；没有风圈数据时显示「风圈 · 暂无数据」。`hq` 的台风状态只有三种：暂无数据、活跃、已停编；已停编且没有预报点时显示「已停编 · 无预报」，活跃但没有预报点时显示「活跃 · 暂无预报」。

移向角度表：N 0、NNE 22.5、NE 45、ENE 67.5、E 90、ESE 112.5、SE 135、SSE 157.5、S 180、SSW 202.5、SW 225、WSW 247.5、W 270、WNW 292.5、NW 315、NNW 337.5。

## 5. RainViewer 雷达（`rainviewer`）

### 5.1 端点

```
https://api.rainviewer.com/public/weather-maps.json
```

实测 200，CORS `*`，818 字节。响应：

```json
{"version":"2.0","generated":<epoch>,"host":"https://tilecache.rainviewer.com",
 "radar":{"past":[{"time":<epoch>,"path":"/v2/radar/<hash>"}, ...],
          "nowcast":[{"time":<epoch>,"path":"/v2/radar/<hash>"}, ...]},
 "satellite":{ ... }}
```

### 5.2 瓦片

模板：`${host}${path}/256/{z}/{x}/{y}/{color}/{smooth}_{snow}.png`。侦察实测长沙区域两张瓦片都可用，均为 `image/png`、CORS `*`：

- `https://tilecache.rainviewer.com/v2/radar/<path>/256/7/104/53/2/1_1.png`，约 33 KB
- `https://tilecache.rainviewer.com/v2/radar/<path>/256/5/26/13/2/1_1.png`（z=5 的 x=26、y=13；页面固定取这一张）

### 5.3 用途与映射

数据层取最新一帧的 path 拼 1 张固定瓦片（`/256/5/26/13/2/1_1.png`，即 z=5、x=26、y=13）请求一次，目的只有三个：测可用性、量延迟、量字节数。`state.radar.frames = { past, nowcast, host, path, tileUrl }`，其中 `past` 只保留最近 13 帧。`state.radar.tileUrl` 暴露了瓦片地址，但 10 款主题源码里没有任何一处引用 `tileUrl`：页面不渲染雷达瓦片，也没有逐帧回波动画。数值型的 `radar.cells` 来自 Open-Meteo 格点降水（第 1.6 节），不是 RainViewer 数据。

### 5.4 许可

来源页 <https://www.rainviewer.com/api.html>：对个人、教育与小型社区项目免费（free for personal / educational / small community）；必须显示 "Weather data by RainViewer" 并链接到 <https://www.rainviewer.com/>；没有硬性限速，但要求积极缓存、不要滥用；不保证 SLA。

## 6. NASA EOSDIS GIBS 卫星云图（`gibs`）

### 6.1 端点

WMTS REST 模板（注意 y 在 x 前面）：

```
https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/Himawari_AHI_Band13_Clean_Infrared/default/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png
```

页面固定取长沙区域 z=5 的一张瓦片：`.../GoogleMapsCompatible_Level6/5/13/26.png`（侦察实测 200，`image/png`，69,350 字节，CORS `*`；`.jpg` 同样 200，47,873 字节）。

### 6.2 说明

- 图层 `Himawari_AHI_Band13_Clean_Infrared` 是向日葵-9 号的 Band13 红外云图；`default` 表示最新一帧；`GoogleMapsCompatible_Level6` 最大缩放到 z=6。
- 带日期的时间路径（`/default/2026-12-15/...`）侦察实测超时，页面不用。
- 映射：`state.satImagery = { url, layer, source: 'NASA EOSDIS GIBS', ok, fetchedAt }`；`state.satellites[0]` 是 HIMAWARI-9 实况（status 由这张瓦片的探测结果决定，latency 为实际秒数或 null）。风云系列（FY-4B、FY-4A、FY-3G、FY-3F）没有公开免密实况接口，状态为「未接入」，不伪造。

### 6.3 许可

NASA 数据公开（公有领域），署名 NASA EOSDIS GIBS，链接 <https://earthdata.nasa.gov/gibs>。

## 7. 坐标表

12 城市格点（`state.stations`，id `HN01` 到 `HN12`；归一化 `x = (lon - 108.5) / 6`，`y = (30.5 - lat) / 6`）：

| id | 城市 | 纬度 | 经度 | x | y |
|---|---|---|---|---|---|
| HN01 | 长沙 | 28.23 | 112.93 | 0.738 | 0.378 |
| HN02 | 株洲 | 27.83 | 113.13 | 0.772 | 0.445 |
| HN03 | 湘潭 | 27.85 | 112.90 | 0.733 | 0.442 |
| HN04 | 衡阳 | 26.89 | 112.57 | 0.678 | 0.602 |
| HN05 | 邵阳 | 27.24 | 111.47 | 0.495 | 0.543 |
| HN06 | 岳阳 | 29.36 | 113.13 | 0.772 | 0.190 |
| HN07 | 常德 | 29.03 | 111.70 | 0.533 | 0.245 |
| HN08 | 张家界 | 29.12 | 110.48 | 0.330 | 0.230 |
| HN09 | 益阳 | 28.55 | 112.36 | 0.643 | 0.325 |
| HN10 | 郴州 | 25.77 | 113.01 | 0.752 | 0.788 |
| HN11 | 永州 | 26.42 | 111.61 | 0.518 | 0.680 |
| HN12 | 怀化 | 27.55 | 109.99 | 0.248 | 0.492 |

10 城面板（`state.cities`）用其中长沙、株洲、湘潭、衡阳、常德、岳阳、益阳、郴州、永州、怀化，按城市名从 12 坐标响应里匹配，x、y 沿用原布局表；邵阳、张家界只出现在 `stations`。站点卡片上的「完整度」是该城温度 / 降水 / 风三项的非空比例，「新鲜度」由距上次成功刷新的时间算出（12 小时衰减到 0）。

4×4 降水格点：经度 108.8、110.6、112.4、114.2，纬度 30.2、28.4、26.6、24.8，共 16 点。

## 8. 刷新策略与合规红线

| 项 | 取值 |
|---|---|
| 自动刷新 | 每 300s，且仅在页面可见时 |
| 更新时间 | `meta.updatedAt` 只在主源 `forecast` 与 `air` 都成功时前进；主源失败时保留旧值并置 `stale` / `staleReason`（「异常源：…」或「本地缓存，等待网络更新」）；`meta.lastAttemptAt` 每次刷新开始时更新，不管成败 |
| 手动刷新 | 最短间隔 30s，进行中按钮禁用 |
| 逐请求超时 | 12s（`AbortSignal.timeout(12000)`），`cache: 'no-store'` |
| 重试 | 每个源首次失败后等约 500ms 重试一次，两次都失败才算该源失败 |
| 失败退避 | 失败后 60s 内不自动重试 |
| 请求预算 | 正常单次刷新 11 个；所有源都重试时最坏 22 个；离线 0 个 |
| 结算方式 | 9 个源 `Promise.allSettled`，逐源独立容错 |
| 缓存 | 只要有一源成功就把快照写 `localStorage['hf.weather.livecache.v2']`，`savedAt` 等于 `meta.updatedAt`（为 null 时不写），12 小时内可先展示（stale-while-revalidate） |
| 页面隐藏 | 不发请求；回到可见且距上次成功超过 300s 才刷新 |
| 离线 | `navigator.onLine === false` 时直接判全部失败，不发请求 |

红线：

1. 不冒充官方预警。页面和 README 必须写明「非官方发布渠道，不得用于预警发布、防灾决策或航海 / 航空等安全关键用途」。
2. 离线或失败不伪造气象值。已有真实数据后单源失败，保留上次真实值并标 stale，不改回模拟；只有关键源 forecast 拿不到且没有缓存时才进「离线演示 · 模拟数据 DEMO」。
3. 只用免密公开接口，不爬登录页和付费墙；中央气象台接口只做低频只读访问并署名。
4. 常显署名：Open-Meteo（CC BY 4.0）、中央气象台、RainViewer、NASA GIBS，链接可点击。
5. 加新源必须同样满足跨域 `*`、12s 超时、逐源容错，不要把请求预算（正常 11 次）推高，并补齐署名与许可。

## 9. 界面上的口径标签

- 顶栏品牌是「天枢气象」（悬停提示「气象态势中枢」），页面标题「天枢气象 · TIANSHU METEOROLOGICAL MESH」；`factory` 的英文名是 DATA ASSEMBLY。
- 徽标文案由 `updateBadge()` 产生，共 7 种：`◌ 正在获取实时数据…`；`● 离线演示 · 模拟数据 DEMO`；读缓存时 `● 真实数据（缓存 HH:MM）`，后缀按情况为 ` · 更新中`、` · 部分源异常` 或无；网络成功时 `● 真实数据 LIVE`，有源失败时加 ` · 部分源异常`。
- 署名条 `#hf-attr` 与 `i` 面板的署名区原文显示 `Weather data by Open-Meteo.com`、`Weather data by RainViewer`、`NASA EOSDIS GIBS`、`中央气象台`，各带链接；`i` 面板另有逐源状态表（来源 / 使用的数据 / 状态 / 延迟与字节数 / 更新 / 许可链接）。
- 城市格点卡片：`signal` 是字段完整度（温度 / 降水 / 风三项的非空比例），`battery` 是数据新鲜度（距更新时间满 12 小时衰减到 0）；界面上写作「完整度 / 新鲜度」。
- `ion` 顶部 KPI 标签是 `ingest /s`、`延迟 ms`、`失败率`、`进行中`，对应 `ops` 里的本轮字节数、本轮耗时、失败率、进行中请求数。
- `ops` 的 8 路通道柱显示当前值；右下「数据源明细」（STATUS · MS · B · LOAD）逐行列出 8 路数据源的状态、延迟、字节数和负载；底栏有「下一轮刷新」提示。

## 10. 局限与未接入

- 模式格点不是国家级地面站实测，12 城市格点、4×4 降水格点和长沙实况都是 Open-Meteo 的格点值。
- AQI 是 US EPA 口径，不是 HJ 633。
- `radar.cells` 是格点降水推算，不是雷达测量；RainViewer 只做 1 张瓦片的探测，页面不渲染雷达瓦片。
- 中央气象台接口是公开页面内部接口，可能变更；台风季之外没有活跃台风，显示的是最近已停编的台风；最新点的预报常只有 1 条。
- 雷电定位：侦察没有找到免费、免密钥、跨域友好的实时雷电定位源（Open-Meteo 的 `lightning_potential` 实测不可用），因此 `state.lightning = []`、`meta.unavailable.lightning` 给出说明，相关主题显示「未接入」。
- 风云系列卫星没有公开免密实况接口，显示「未接入」。
- RainViewer 没有 SLA；NASA GIBS 可能很慢或超时。

侦察中排除的源：HKO（`data.weather.gov.hk` 返回 "Please include valid parameters" 且无 CORS）；wttr.in（可用但与 Open-Meteo 重复）；和风天气、彩云天气、OpenWeatherMap（需要 API Key）。

## 11. 参考

- Open-Meteo 许可：<https://open-meteo.com/en/license>
- Open-Meteo 文档（含 WMO Weather interpretation codes）：<https://open-meteo.com/en/docs>
- Open-Meteo 引用：Zippenfenig (2023). Zenodo. <https://doi.org/10.5281/zenodo.7970649>
- RainViewer API 与条款：<https://www.rainviewer.com/api.html>、<https://www.rainviewer.com/>
- NASA EOSDIS GIBS：<https://earthdata.nasa.gov/gibs>
- 中央气象台：<https://www.nmc.cn/>、台风页面 <https://typhoon.nmc.cn/>
- 本项目内部记录：`_work/recon/REALDATA-RECON.md`（端点实测）、`_work/REALDATA-CONTRACT.md`（字段契约）、`NOTICE`、`README.md`
