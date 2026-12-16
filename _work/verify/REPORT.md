# 天枢气象 · REAL-DATA acceptance report

## Final round verdict

**PASS — round 2, 14/14 criteria passed; exit code 0.**

- Suite: C1–C14 on final `index.html`, including live data, offline demo, stale cache, reduced motion and refresh throttling.
- Console errors: **0**; page errors: **0**; console warnings: **0**.
- External/non-file requests: **224** across **7 hosts**; non-whitelisted requests: **0**.
- Request hosts: `{"api.open-meteo.com":66,"air-quality-api.open-meteo.com":44,"www.nmc.cn":22,"typhoon.nmc.cn":36,"api.rainviewer.com":22,"gibs.earthdata.nasa.gov":22,"tilecache.rainviewer.com":12}`.
- Screenshots: **10/10**, overwritten in `_work/shots/<id>.png` and measured with PIL when available.

## Multi-round summary

```text
SUMMARY round=1 total=14 pass=14 fail=0 consoleErrors=0 consoleWarnings=0 pageErrors=0 nonFileRequests=233 externalHosts=7 screenshots=10 exitCode=0
SUMMARY round=2 total=14 pass=14 fail=0 consoleErrors=0 consoleWarnings=0 pageErrors=0 nonFileRequests=224 externalHosts=7 screenshots=10 exitCode=0
```

Two consecutive clean rounds: **PASS**. Offline, cache and reduced-motion checks run inside every round.

## Per-criterion results (final round)

| Criterion | Result | Duration ms | Diagnostic |
|---|---|---:|---|
| C1 | PASS | 207 |  |
| C2 | PASS | 4 |  |
| C3 | PASS | 1370 |  |
| C4 | PASS | 65820 |  |
| C5 | PASS | 8 |  |
| C6 | PASS | 485 |  |
| C7 | PASS | 39182 |  |
| C8 | PASS | 7868 |  |
| C9 | PASS | 7093 |  |
| C10 | PASS | 67 |  |
| C11 | PASS | 9968 |  |
| C12 | PASS | 5314 |  |
| C13 | PASS | 17244 |  |
| C14 | PASS | 2138 |  |

## Screenshot PIL/runtime evidence

| Theme | Bytes | Dimensions | Unique colors | Stddev | Center stddev | FPS | Shell FPS | Warnings |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| paper | 742945 | 1920×1080 | 3598 | 18.6135 | 10.3189 | 60.99390060993901 | 61 | 0 |
| spider | 890563 | 1920×1080 | 3254 | 15.196 | 10.5248 | 60.98760574463897 | 61 | 0 |
| neural | 475208 | 1920×1080 | 3107 | 16.9242 | 10.1112 | 46 | 46 | 0 |
| factory | 479511 | 1920×1080 | 6318 | 26.7221 | 32.1741 | 46 | 46 | 0 |
| forge | 1198662 | 1920×1080 | 10307 | 34.3065 | 49.4824 | 61 | 61 | 0 |
| loom | 758126 | 1920×1080 | 3577 | 17.9068 | 12.722 | 60.99360550909985 | 61 | 0 |
| ion | 384056 | 1920×1080 | 3225 | 17.7656 | 11.9624 | 60.9939006099391 | 61 | 0 |
| park | 431909 | 1920×1080 | 5771 | 31.4233 | 37.9601 | 30.490803580210354 | 30 | 0 |
| hq | 573631 | 1920×1080 | 6104 | 26.0106 | 29.4222 | 35 | 35 | 0 |
| ops | 429811 | 1920×1080 | 3558 | 23.8283 | 21.9035 | 60.98760574463908 | 61 | 0 |

## Live-data diagnostics

```json
{
  "okSources": [
    "forecast",
    "air",
    "citiesForecast",
    "citiesAir",
    "grid",
    "nmcAlarm",
    "nmcTyphoon",
    "rainviewer",
    "gibs"
  ],
  "independentOpenMeteo": {
    "url": "https://api.open-meteo.com/v1/forecast?latitude=28.23&longitude=112.93&current=temperature_2m&hourly=temperature_2m&timezone=Asia%2FShanghai&forecast_days=2&past_days=1",
    "currentTemp": 1.8,
    "pageCurrentTemp": 1.8,
    "currentDelta": 0,
    "hourlyTemp": 1.5,
    "pageHourlyTemp": 1.5,
    "hourlyDelta": 0
  },
  "current": {
    "temp": 1.8,
    "feels": -2.6,
    "humidity": 79,
    "pressure": 1023.9,
    "wind": 3.79,
    "windDir": 337,
    "gust": 9.4,
    "rain": 0,
    "precip24": 13.2,
    "visibility": 7.9,
    "aqi": 55,
    "pm25": 11.1,
    "uv": 1.95,
    "cloud": 100,
    "dew": -1.4,
    "pm10": 11.5,
    "o3": 44,
    "no2": 13.1,
    "so2": 19.2,
    "co": 737,
    "weatherCode": 3,
    "weatherText": "阴",
    "windLevel": 3,
    "windDirText": "北西北",
    "uvLevel": 1,
    "tempChange24h": -1.2,
    "pressureChange3h": -1.1,
    "sunrise": "07:12",
    "sunset": "17:34"
  },
  "warningsTotal": 159,
  "typhoon": {
    "name": "查帕卡",
    "active": false,
    "trackLength": 33,
    "forecastLength": 1,
    "windCircles": [
      {
        "code": "30KTS",
        "quad": [
          300,
          280,
          220,
          300
        ]
      },
      {
        "code": "50KTS",
        "quad": [
          80,
          60,
          120,
          100
        ]
      }
    ]
  }
}
```

## Offline/cache diagnostics

```json
{
  "cacheBytes": 72067,
  "cacheSavedAt": 1797396089357,
  "previousLiveTemp": 1.8,
  "storageStateOrigins": [],
  "offline": {
    "meta": {
      "mode": "demo",
      "origin": "demo",
      "loading": false,
      "updatedAt": null,
      "lastAttemptAt": 1797396103374,
      "updatedLabel": "--:--:--",
      "stale": true,
      "staleReason": "关键源 forecast 不可用：forecast、air、citiesForecast、citiesAir、grid、nmcAlarm、nmcTyphoon、rainviewer、gibs",
      "refreshSec": 300,
      "dataTimezone": "Asia/Shanghai",
      "aqiStandard": "US EPA (Open-Meteo/CAMS)",
      "radarNote": "radar.cells 由 Open-Meteo 多格点降水推算，非雷达实测",
      "sources": [
        {
          "id": "forecast",
          "name": "长沙预报",
          "provider": "Open-Meteo",
          "url": "https://api.open-meteo.com/v1/forecast?latitude=28.23&longitude=112.93&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,surface_pressure&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_direction_10m,visibility,uv_index,dew_point_2m,surface_pressure&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,sunrise,sunset&timezone=Asia%2FShanghai&forecast_days=7&past_days=1&wind_speed_unit=ms",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": null,
          "error": "offline"
        },
        {
          "id": "air",
          "name": "长沙空气质量",
          "provider": "Open-Meteo / CAMS",
          "url": "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=28.23&longitude=112.93&current=us_aqi,pm10,pm2_5,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide&timezone=Asia%2FShanghai",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": null,
          "error": "offline"
        },
        {
          "id": "citiesForecast",
          "name": "12 城市预报",
          "provider": "Open-Meteo",
          "url": "https://api.open-meteo.com/v1/forecast?latitude=28.23,27.83,27.85,26.89,27.24,29.36,29.03,29.12,28.55,25.77,26.42,27.55&longitude=112.93,113.13,112.9,112.57,111.47,113.13,111.7,110.48,112.36,113.01,111.61,109.99&current=temperature_2m,precipitation,wind_speed_10m,weather_code&timezone=Asia%2FShanghai&wind_speed_unit=ms",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": null,
          "error": "offline"
        },
        {
          "id": "citiesAir",
          "name": "12 城市空气",
          "provider": "Open-Meteo / CAMS",
          "url": "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=28.23,27.83,27.85,26.89,27.24,29.36,29.03,29.12,28.55,25.77,26.42,27.55&longitude=112.93,113.13,112.9,112.57,111.47,113.13,111.7,110.48,112.36,113.01,111.61,109.99&current=us_aqi&timezone=Asia%2FShanghai",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": null,
          "error": "offline"
        },
        {
          "id": "grid",
          "name": "4×4 降水格点",
          "provider": "Open-Meteo",
          "url": "https://api.open-meteo.com/v1/forecast?latitude=30.2,30.2,30.2,30.2,28.4,28.4,28.4,28.4,26.6,26.6,26.6,26.6,24.8,24.8,24.8,24.8&longitude=108.8,110.6,112.4,114.2,108.8,110.6,112.4,114.2,108.8,110.6,112.4,114.2,108.8,110.6,112.4,114.2&current=precipitation&timezone=Asia%2FShanghai",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": null,
          "error": "offline"
        },
        {
          "id": "nmcAlarm",
          "name": "预警信号",
          "provider": "中央气象台 NMC",
          "url": "https://www.nmc.cn/rest/findAlarm?pageNo=1&pageSize=1500&signalType=&signalLevel=&order=1",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": null,
          "error": "offline"
        },
        {
          "id": "nmcTyphoon",
          "name": "台风路径",
          "provider": "中央气象台 NMC",
          "url": "https://typhoon.nmc.cn/weatherservice/typhoon/jsons/list_default",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": null,
          "error": "offline"
        },
        {
          "id": "rainviewer",
          "name": "雷达帧与瓦片",
          "provider": "RainViewer",
          "url": "https://api.rainviewer.com/public/weather-maps.json",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": null,
          "error": "offline"
        },
        {
          "id": "gibs",
          "name": "向日葵-9 云图",
          "provider": "NASA EOSDIS GIBS",
          "url": "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/Himawari_AHI_Band13_Clean_Infrared/default/GoogleMapsCompatible_Level6/5/13/26.png",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": null,
          "error": "offline"
        }
      ],
      "unavailable": {
        "lightning": "暂无公开免密钥雷电定位源（未接入）"
      },
      "attribution": [
        {
          "text": "Weather data by Open-Meteo.com",
          "url": "https://open-meteo.com/"
        },
        {
          "text": "Weather data by RainViewer",
          "url": "https://www.rainviewer.com/"
        },
        {
          "text": "NASA EOSDIS GIBS",
          "url": "https://earthdata.nasa.gov/gibs"
        },
        {
          "text": "中央气象台",
          "url": "https://www.nmc.cn/"
        }
      ],
      "counts": {
        "nationalWarnings": 0,
        "hunanWarnings": 0,
        "typhoonActive": 0,
        "records": 0,
        "fieldsFilled": 0,
        "fieldsTotal": 0
      }
    },
    "badge": "● 离线演示 · 模拟数据 DEMO",
    "canvasCount": 2,
    "externalRequests": 0,
    "errors": [],
    "switchedTo": "paper"
  },
  "cache": {
    "meta": {
      "mode": "live",
      "origin": "cache",
      "loading": false,
      "updatedAt": 1797396089357,
      "lastAttemptAt": 1797396112760,
      "updatedLabel": "12:41:29",
      "stale": true,
      "staleReason": "异常源：forecast、air、citiesForecast、citiesAir、grid、nmcAlarm、nmcTyphoon、rainviewer、gibs",
      "refreshSec": 300,
      "dataTimezone": "Asia/Shanghai",
      "aqiStandard": "US EPA (Open-Meteo/CAMS)",
      "radarNote": "radar.cells 由 Open-Meteo 多格点降水推算，非雷达实测",
      "sources": [
        {
          "id": "forecast",
          "name": "长沙预报",
          "provider": "Open-Meteo",
          "url": "https://api.open-meteo.com/v1/forecast?latitude=28.23&longitude=112.93&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m,surface_pressure&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_direction_10m,visibility,uv_index,dew_point_2m,surface_pressure&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,sunrise,sunset&timezone=Asia%2FShanghai&forecast_days=7&past_days=1&wind_speed_unit=ms",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": 1797396089357,
          "error": "offline"
        },
        {
          "id": "air",
          "name": "长沙空气质量",
          "provider": "Open-Meteo / CAMS",
          "url": "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=28.23&longitude=112.93&current=us_aqi,pm10,pm2_5,ozone,nitrogen_dioxide,sulphur_dioxide,carbon_monoxide&timezone=Asia%2FShanghai",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": 1797396089357,
          "error": "offline"
        },
        {
          "id": "citiesForecast",
          "name": "12 城市预报",
          "provider": "Open-Meteo",
          "url": "https://api.open-meteo.com/v1/forecast?latitude=28.23,27.83,27.85,26.89,27.24,29.36,29.03,29.12,28.55,25.77,26.42,27.55&longitude=112.93,113.13,112.9,112.57,111.47,113.13,111.7,110.48,112.36,113.01,111.61,109.99&current=temperature_2m,precipitation,wind_speed_10m,weather_code&timezone=Asia%2FShanghai&wind_speed_unit=ms",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": 1797396089357,
          "error": "offline"
        },
        {
          "id": "citiesAir",
          "name": "12 城市空气",
          "provider": "Open-Meteo / CAMS",
          "url": "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=28.23,27.83,27.85,26.89,27.24,29.36,29.03,29.12,28.55,25.77,26.42,27.55&longitude=112.93,113.13,112.9,112.57,111.47,113.13,111.7,110.48,112.36,113.01,111.61,109.99&current=us_aqi&timezone=Asia%2FShanghai",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": 1797396089357,
          "error": "offline"
        },
        {
          "id": "grid",
          "name": "4×4 降水格点",
          "provider": "Open-Meteo",
          "url": "https://api.open-meteo.com/v1/forecast?latitude=30.2,30.2,30.2,30.2,28.4,28.4,28.4,28.4,26.6,26.6,26.6,26.6,24.8,24.8,24.8,24.8&longitude=108.8,110.6,112.4,114.2,108.8,110.6,112.4,114.2,108.8,110.6,112.4,114.2,108.8,110.6,112.4,114.2&current=precipitation&timezone=Asia%2FShanghai",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": 1797396089357,
          "error": "offline"
        },
        {
          "id": "nmcAlarm",
          "name": "预警信号",
          "provider": "中央气象台 NMC",
          "url": "https://www.nmc.cn/rest/findAlarm?pageNo=1&pageSize=1500&signalType=&signalLevel=&order=1",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": 1797396089357,
          "error": "offline"
        },
        {
          "id": "nmcTyphoon",
          "name": "台风路径",
          "provider": "中央气象台 NMC",
          "url": "https://typhoon.nmc.cn/weatherservice/typhoon/jsons/list_default",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": 1797396089357,
          "error": "offline"
        },
        {
          "id": "rainviewer",
          "name": "雷达帧与瓦片",
          "provider": "RainViewer",
          "url": "https://api.rainviewer.com/public/weather-maps.json",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": 1797396089357,
          "error": "offline"
        },
        {
          "id": "gibs",
          "name": "向日葵-9 云图",
          "provider": "NASA EOSDIS GIBS",
          "url": "https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/Himawari_AHI_Band13_Clean_Infrared/default/GoogleMapsCompatible_Level6/5/13/26.png",
          "ok": false,
          "status": "offline",
          "latencyMs": null,
          "bytes": 0,
          "updatedAt": 1797396089357,
          "error": "offline"
        }
      ],
      "unavailable": {
        "lightning": "暂无公开免密钥雷电定位源（未接入）"
      },
      "attribution": [
        {
          "text": "Weather data by Open-Meteo.com",
          "url": "https://open-meteo.com/"
        },
        {
          "text": "Weather data by RainViewer",
          "url": "https://www.rainviewer.com/"
        },
        {
          "text": "NASA EOSDIS GIBS",
          "url": "https://earthdata.nasa.gov/gibs"
        },
        {
          "text": "中央气象台",
          "url": "https://www.nmc.cn/"
        }
      ],
      "counts": {
        "nationalWarnings": 997,
        "hunanWarnings": 159,
        "typhoonActive": 0,
        "records": 261,
        "fieldsFilled": 105,
        "fieldsTotal": 105
      }
    },
    "temp": 1.8,
    "badge": "● 真实数据（缓存 12:41） · 部分源异常",
    "externalRequests": 0,
    "errors": []
  }
}
```

## Refresh throttle/request budget

```json
{
  "first": {
    "ok": true,
    "status": "ok",
    "reason": ""
  },
  "second": {
    "ok": false,
    "status": "throttled",
    "reason": "刷新过于频繁（30 秒间隔）"
  },
  "toast": "粒子规模已减半刷新过于频繁（30 秒间隔）",
  "before": 11,
  "afterFirst": 22,
  "afterSecond": 22,
  "firstRequests": 11,
  "throttledRequests": 0,
  "cacheExists": true,
  "cacheBytes": 72066,
  "refreshSec": 300
}
```

## Exact failures

```text
# Tianshu acceptance failures

No failed criteria in this run.

```
## Embedded full round logs


### Round 1 — run-round1.log

```text
TIANSHU_ACCEPTANCE round=1 file=index.html viewport=1920x1080 browser=Chromium-headless softwareWebGL=angle-swiftshader screenshotSettleMs=2800 liveSettleTimeoutMs=45000
[PASS] C1 network whitelist, file:// execution, and clean runtime durationMs=210
[PASS] C2 ten registered templates and open Shadow DOM mounts durationMs=4
[PASS] C3 lazy mount and idempotent theme switching durationMs=1269
[PASS] C4 native WebGL and non-blank 1920x1080 live rendering durationMs=62823
[PASS] C5 real-data schema, array bounds, and domain content durationMs=7
[PASS] C6 single simulation seam and honest live-data declarations durationMs=492
[PASS] C7 three-strike FPS degradation, toast, warmup, and cap durationMs=40226
[PASS] C8 host/document pause and bounded resume dt durationMs=8096
[PASS] C9 reduced motion flags with continuing clock advancement durationMs=7136
[PASS] C10 README/LICENSE/NOTICE and per-theme source notes durationMs=69
[PASS] C11 hash/storage/keyboard and in-theme interactions durationMs=10893
[PASS] C12 live source health and independent Open-Meteo integrity durationMs=3722
[PASS] C13 offline demo and stale local-cache restoration durationMs=9851
[PASS] C14 manual refresh throttle, cache key, and request budget durationMs=2981
THEME paper mountOk=true mountMs=24 canvases=["1920x1080"] stats={"fps":60.98760574463897,"frames":174,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016600000000000364,"hostId":"host-paper","id":"paper","themeId":"paper"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\paper.png","width":1920,"height":1080,"uniqueColors":3589,"stddev":18.6176,"centerStddev":10.3158,"bytes":742721,"method":"PIL"}
THEME spider mountOk=true mountMs=11 canvases=["1920x1080"] stats={"fps":60.98760574463897,"frames":172,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016600000000000364,"hostId":"host-spider","id":"spider","themeId":"spider"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\spider.png","width":1920,"height":1080,"uniqueColors":3247,"stddev":15.1929,"centerStddev":10.5133,"bytes":889956,"method":"PIL"}
THEME neural mountOk=true mountMs=37 canvases=["1920x1080","1920x1080"] stats={"fps":43.2815266574858,"frames":157,"level":0,"visible":true,"hiddenSkips":763,"lastDt":0.016700000000000728,"hostId":"host-neural","id":"neural","themeId":"neural"} shellFps="43" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\neural.png","width":1920,"height":1080,"uniqueColors":3111,"stddev":16.9106,"centerStddev":10.1483,"bytes":475729,"method":"PIL"}
THEME factory mountOk=true mountMs=67 canvases=["1920x1080","1920x1080"] stats={"fps":47.21621089907541,"frames":136,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016700000000000728,"hostId":"host-factory","id":"factory","themeId":"factory"} shellFps="47" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\factory.png","width":1920,"height":1080,"uniqueColors":6300,"stddev":26.7284,"centerStddev":32.4944,"bytes":479999,"method":"PIL"}
THEME forge mountOk=true mountMs=112 canvases=["1152x648","1920x1080"] stats={"fps":60.98760574463886,"frames":145,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016700000000000728,"hostId":"host-forge","id":"forge","themeId":"forge"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\forge.png","width":1920,"height":1080,"uniqueColors":10295,"stddev":34.3064,"centerStddev":49.4493,"bytes":1197915,"method":"PIL"}
THEME loom mountOk=true mountMs=15 canvases=["1920x1080","1920x1080"] stats={"fps":61,"frames":175,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016700000000004364,"hostId":"host-loom","id":"loom","themeId":"loom"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\loom.png","width":1920,"height":1080,"uniqueColors":3589,"stddev":17.8887,"centerStddev":12.9186,"bytes":757496,"method":"PIL"}
THEME ion mountOk=true mountMs=19 canvases=["1920x1080"] stats={"fps":61,"frames":169,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016599999999998546,"hostId":"host-ion","id":"ion","themeId":"ion"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\ion.png","width":1920,"height":1080,"uniqueColors":3210,"stddev":17.7699,"centerStddev":11.9852,"bytes":384221,"method":"PIL"}
THEME park mountOk=true mountMs=26 canvases=["1920x1080"] stats={"fps":29,"frames":90,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.03330000000000291,"hostId":"host-park","id":"park","themeId":"park"} shellFps="29" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\park.png","width":1920,"height":1080,"uniqueColors":5748,"stddev":31.3365,"centerStddev":38.9302,"bytes":427636,"method":"PIL"}
THEME hq mountOk=true mountMs=91 canvases=["1920x1080","1920x1080","336x110"] stats={"fps":37.37950029510137,"frames":88,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016700000000004364,"hostId":"host-hq","id":"hq","themeId":"hq"} shellFps="37" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\hq.png","width":1920,"height":1080,"uniqueColors":6057,"stddev":26.0215,"centerStddev":29.5958,"bytes":572627,"method":"PIL"}
THEME ops mountOk=true mountMs=9 canvases=["1920x1080"] stats={"fps":61,"frames":162,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.05,"hostId":"host-ops","id":"ops","themeId":"ops"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\ops.png","width":1920,"height":1080,"uniqueColors":3575,"stddev":23.8688,"centerStddev":22.0636,"bytes":429868,"method":"PIL"}
WEBGL_RUNTIME forge {"visibleCanvasCount":1,"forgeCanvasVisible":true,"ionFallbackBannerVisible":null,"contextLostWarnings":[],"park":null,"hq":null}
WEBGL_RUNTIME ion {"visibleCanvasCount":1,"forgeCanvasVisible":null,"ionFallbackBannerVisible":false,"contextLostWarnings":[],"park":null,"hq":null}
WEBGL_RUNTIME park {"visibleCanvasCount":1,"forgeCanvasVisible":null,"ionFallbackBannerVisible":null,"contextLostWarnings":[],"park":{"noticeHidden":true,"noticeVisible":false,"canvasVisible":true,"webglActive":true,"contextLost":false},"hq":null}
WEBGL_RUNTIME hq {"visibleCanvasCount":2,"forgeCanvasVisible":null,"ionFallbackBannerVisible":null,"contextLostWarnings":[],"park":null,"hq":{"notePresent":true,"noteHidden":true,"noteVisible":false,"fallbackDisplay":"none","glDisplay":"block","glVisible":true}}
SCREENSHOT .\_work\shots\paper.png bytes=742721 1920x1080
SCREENSHOT .\_work\shots\spider.png bytes=889956 1920x1080
SCREENSHOT .\_work\shots\neural.png bytes=475729 1920x1080
SCREENSHOT .\_work\shots\factory.png bytes=479999 1920x1080
SCREENSHOT .\_work\shots\forge.png bytes=1197915 1920x1080
SCREENSHOT .\_work\shots\loom.png bytes=757496 1920x1080
SCREENSHOT .\_work\shots\ion.png bytes=384221 1920x1080
SCREENSHOT .\_work\shots\park.png bytes=427636 1920x1080
SCREENSHOT .\_work\shots\hq.png bytes=572627 1920x1080
SCREENSHOT .\_work\shots\ops.png bytes=429868 1920x1080
WEBGL_IDS ["neural","factory","forge","loom","ion","park","hq"]
CONSOLE_ERRORS 0 PAGE_ERRORS 0 []
CONSOLE_WARNINGS 0 []
NON_FILE_REQUESTS 233 HOSTS {"api.open-meteo.com":66,"air-quality-api.open-meteo.com":44,"www.nmc.cn":22,"typhoon.nmc.cn":40,"api.rainviewer.com":22,"gibs.earthdata.nasa.gov":22,"tilecache.rainviewer.com":17} INVALID []
README_PENDING false
SUMMARY round=1 total=14 pass=14 fail=0 consoleErrors=0 consoleWarnings=0 pageErrors=0 nonFileRequests=233 externalHosts=7 screenshots=10 exitCode=0
```

### Round 2 — run-round2.log

```text
TIANSHU_ACCEPTANCE round=2 file=index.html viewport=1920x1080 browser=Chromium-headless softwareWebGL=angle-swiftshader screenshotSettleMs=2800 liveSettleTimeoutMs=45000
[PASS] C1 network whitelist, file:// execution, and clean runtime durationMs=207
[PASS] C2 ten registered templates and open Shadow DOM mounts durationMs=4
[PASS] C3 lazy mount and idempotent theme switching durationMs=1370
[PASS] C4 native WebGL and non-blank 1920x1080 live rendering durationMs=65820
[PASS] C5 real-data schema, array bounds, and domain content durationMs=8
[PASS] C6 single simulation seam and honest live-data declarations durationMs=485
[PASS] C7 three-strike FPS degradation, toast, warmup, and cap durationMs=39182
[PASS] C8 host/document pause and bounded resume dt durationMs=7868
[PASS] C9 reduced motion flags with continuing clock advancement durationMs=7093
[PASS] C10 README/LICENSE/NOTICE and per-theme source notes durationMs=67
[PASS] C11 hash/storage/keyboard and in-theme interactions durationMs=9968
[PASS] C12 live source health and independent Open-Meteo integrity durationMs=5314
[PASS] C13 offline demo and stale local-cache restoration durationMs=17244
[PASS] C14 manual refresh throttle, cache key, and request budget durationMs=2138
THEME paper mountOk=true mountMs=23 canvases=["1920x1080"] stats={"fps":60.99390060993901,"frames":180,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.01669999999999982,"hostId":"host-paper","id":"paper","themeId":"paper"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\paper.png","width":1920,"height":1080,"uniqueColors":3598,"stddev":18.6135,"centerStddev":10.3189,"bytes":742945,"method":"PIL"}
THEME spider mountOk=true mountMs=11 canvases=["1920x1080"] stats={"fps":60.98760574463897,"frames":180,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016600000000000364,"hostId":"host-spider","id":"spider","themeId":"spider"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\spider.png","width":1920,"height":1080,"uniqueColors":3254,"stddev":15.196,"centerStddev":10.5248,"bytes":890563,"method":"PIL"}
THEME neural mountOk=true mountMs=31 canvases=["1920x1080","1920x1080"] stats={"fps":46,"frames":148,"level":0,"visible":true,"hiddenSkips":864,"lastDt":0.016700000000000728,"hostId":"host-neural","id":"neural","themeId":"neural"} shellFps="46" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\neural.png","width":1920,"height":1080,"uniqueColors":3107,"stddev":16.9242,"centerStddev":10.1112,"bytes":475208,"method":"PIL"}
THEME factory mountOk=true mountMs=60 canvases=["1920x1080","1920x1080"] stats={"fps":46,"frames":140,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016600000000002182,"hostId":"host-factory","id":"factory","themeId":"factory"} shellFps="46" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\factory.png","width":1920,"height":1080,"uniqueColors":6318,"stddev":26.7221,"centerStddev":32.1741,"bytes":479511,"method":"PIL"}
THEME forge mountOk=true mountMs=135 canvases=["1152x648","1920x1080"] stats={"fps":61,"frames":154,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016700000000004364,"hostId":"host-forge","id":"forge","themeId":"forge"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\forge.png","width":1920,"height":1080,"uniqueColors":10307,"stddev":34.3065,"centerStddev":49.4824,"bytes":1198662,"method":"PIL"}
THEME loom mountOk=true mountMs=14 canvases=["1920x1080","1920x1080"] stats={"fps":60.99360550909985,"frames":169,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016799999999995634,"hostId":"host-loom","id":"loom","themeId":"loom"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\loom.png","width":1920,"height":1080,"uniqueColors":3577,"stddev":17.9068,"centerStddev":12.722,"bytes":758126,"method":"PIL"}
THEME ion mountOk=true mountMs=21 canvases=["1920x1080"] stats={"fps":60.9939006099391,"frames":170,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016599999999998546,"hostId":"host-ion","id":"ion","themeId":"ion"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\ion.png","width":1920,"height":1080,"uniqueColors":3225,"stddev":17.7656,"centerStddev":11.9624,"bytes":384056,"method":"PIL"}
THEME park mountOk=true mountMs=25 canvases=["1920x1080"] stats={"fps":30.490803580210354,"frames":96,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016599999999998546,"hostId":"host-park","id":"park","themeId":"park"} shellFps="30" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\park.png","width":1920,"height":1080,"uniqueColors":5771,"stddev":31.4233,"centerStddev":37.9601,"bytes":431909,"method":"PIL"}
THEME hq mountOk=true mountMs=97 canvases=["1920x1080","1920x1080","336x110"] stats={"fps":35,"frames":86,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.03330000000000291,"hostId":"host-hq","id":"hq","themeId":"hq"} shellFps="35" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\hq.png","width":1920,"height":1080,"uniqueColors":6104,"stddev":26.0106,"centerStddev":29.4222,"bytes":573631,"method":"PIL"}
THEME ops mountOk=true mountMs=9 canvases=["1920x1080"] stats={"fps":60.98760574463908,"frames":159,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.05,"hostId":"host-ops","id":"ops","themeId":"ops"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":".\\_work\\shots\\ops.png","width":1920,"height":1080,"uniqueColors":3558,"stddev":23.8283,"centerStddev":21.9035,"bytes":429811,"method":"PIL"}
WEBGL_RUNTIME forge {"visibleCanvasCount":1,"forgeCanvasVisible":true,"ionFallbackBannerVisible":null,"contextLostWarnings":[],"park":null,"hq":null}
WEBGL_RUNTIME ion {"visibleCanvasCount":1,"forgeCanvasVisible":null,"ionFallbackBannerVisible":false,"contextLostWarnings":[],"park":null,"hq":null}
WEBGL_RUNTIME park {"visibleCanvasCount":1,"forgeCanvasVisible":null,"ionFallbackBannerVisible":null,"contextLostWarnings":[],"park":{"noticeHidden":true,"noticeVisible":false,"canvasVisible":true,"webglActive":true,"contextLost":false},"hq":null}
WEBGL_RUNTIME hq {"visibleCanvasCount":2,"forgeCanvasVisible":null,"ionFallbackBannerVisible":null,"contextLostWarnings":[],"park":null,"hq":{"notePresent":true,"noteHidden":true,"noteVisible":false,"fallbackDisplay":"none","glDisplay":"block","glVisible":true}}
SCREENSHOT .\_work\shots\paper.png bytes=742945 1920x1080
SCREENSHOT .\_work\shots\spider.png bytes=890563 1920x1080
SCREENSHOT .\_work\shots\neural.png bytes=475208 1920x1080
SCREENSHOT .\_work\shots\factory.png bytes=479511 1920x1080
SCREENSHOT .\_work\shots\forge.png bytes=1198662 1920x1080
SCREENSHOT .\_work\shots\loom.png bytes=758126 1920x1080
SCREENSHOT .\_work\shots\ion.png bytes=384056 1920x1080
SCREENSHOT .\_work\shots\park.png bytes=431909 1920x1080
SCREENSHOT .\_work\shots\hq.png bytes=573631 1920x1080
SCREENSHOT .\_work\shots\ops.png bytes=429811 1920x1080
WEBGL_IDS ["neural","factory","forge","loom","ion","park","hq"]
CONSOLE_ERRORS 0 PAGE_ERRORS 0 []
CONSOLE_WARNINGS 0 []
NON_FILE_REQUESTS 224 HOSTS {"api.open-meteo.com":66,"air-quality-api.open-meteo.com":44,"www.nmc.cn":22,"typhoon.nmc.cn":36,"api.rainviewer.com":22,"gibs.earthdata.nasa.gov":22,"tilecache.rainviewer.com":12} INVALID []
README_PENDING false
SUMMARY round=2 total=14 pass=14 fail=0 consoleErrors=0 consoleWarnings=0 pageErrors=0 nonFileRequests=224 externalHosts=7 screenshots=10 exitCode=0
```
