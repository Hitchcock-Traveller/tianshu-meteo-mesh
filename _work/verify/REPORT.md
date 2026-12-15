# 天枢气象 · REAL-DATA acceptance report

## Final round verdict

**PASS — round 2, 14/14 criteria passed; exit code 0.**

- Suite: C1–C14 on final `index.html`, including live data, offline demo, stale cache, reduced motion and refresh throttling.
- Console errors: **0**; page errors: **0**; console warnings: **0**.
- External/non-file requests: **232** across **7 hosts**; non-whitelisted requests: **0**.
- Request hosts: `{"api.open-meteo.com":66,"air-quality-api.open-meteo.com":44,"www.nmc.cn":22,"typhoon.nmc.cn":39,"api.rainviewer.com":22,"gibs.earthdata.nasa.gov":22,"tilecache.rainviewer.com":17}`.
- Screenshots: **10/10**, overwritten in `_work/shots/<id>.png` and measured with PIL when available.

## Multi-round summary

```text
SUMMARY round=1 total=14 pass=14 fail=0 consoleErrors=0 consoleWarnings=0 pageErrors=0 nonFileRequests=229 externalHosts=7 screenshots=10 exitCode=0
SUMMARY round=2 total=14 pass=14 fail=0 consoleErrors=0 consoleWarnings=0 pageErrors=0 nonFileRequests=232 externalHosts=7 screenshots=10 exitCode=0
```

Two consecutive clean rounds: **PASS**. Offline, cache and reduced-motion checks run inside every round.

## Per-criterion results (final round)

| Criterion | Result | Duration ms | Diagnostic |
|---|---|---:|---|
| C1 | PASS | 378 |  |
| C2 | PASS | 4 |  |
| C3 | PASS | 1267 |  |
| C4 | PASS | 61114 |  |
| C5 | PASS | 6 |  |
| C6 | PASS | 463 |  |
| C7 | PASS | 40319 |  |
| C8 | PASS | 7967 |  |
| C9 | PASS | 7208 |  |
| C10 | PASS | 66 |  |
| C11 | PASS | 10493 |  |
| C12 | PASS | 2479 |  |
| C13 | PASS | 2891 |  |
| C14 | PASS | 3891 |  |

## Screenshot PIL/runtime evidence

| Theme | Bytes | Dimensions | Unique colors | Stddev | Center stddev | FPS | Shell FPS | Warnings |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| paper | 748243 | 1920×1080 | 3842 | 19.5519 | 10.3187 | 60.99999999999997 | 61 | 0 |
| spider | 897918 | 1920×1080 | 3339 | 15.5016 | 10.6312 | 61 | 61 | 0 |
| neural | 475588 | 1920×1080 | 3138 | 17.0111 | 10.1114 | 42.29785559708839 | 42 | 0 |
| factory | 484391 | 1920×1080 | 6656 | 27.1291 | 33.7346 | 52 | 52 | 0 |
| forge | 1202009 | 1920×1080 | 10363 | 34.4902 | 49.482 | 60.98760574463886 | 61 | 0 |
| loom | 763838 | 1920×1080 | 3844 | 18.1835 | 13.7581 | 61 | 61 | 0 |
| ion | 392601 | 1920×1080 | 3265 | 17.8216 | 11.8412 | 61 | 61 | 0 |
| park | 411523 | 1920×1080 | 5315 | 30.3268 | 36.6433 | 30.49380287231954 | 30 | 0 |
| hq | 546199 | 1920×1080 | 7812 | 43.6585 | 54.0542 | 60 | 60 | 0 |
| ops | 390597 | 1920×1080 | 3127 | 21.7604 | 18.1752 | 60.98760574463908 | 61 | 0 |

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
    "currentTemp": 0.6,
    "pageCurrentTemp": 0.6,
    "currentDelta": 0,
    "hourlyTemp": 0.6,
    "pageHourlyTemp": 0.6,
    "hourlyDelta": 0
  },
  "current": {
    "temp": 0.6,
    "feels": -3.8,
    "humidity": 94,
    "pressure": 1024,
    "wind": 4.21,
    "windDir": 344,
    "gust": 10,
    "rain": 0.03,
    "precip24": 8.6,
    "visibility": 4.8,
    "aqi": 61,
    "pm25": 11.1,
    "uv": 0,
    "cloud": 100,
    "dew": -0.2,
    "pm10": 11.5,
    "o3": 24,
    "no2": 23.1,
    "so2": 10.4,
    "co": 645,
    "weatherCode": 51,
    "weatherText": "小毛毛雨",
    "windLevel": 3,
    "windDirText": "北西北",
    "uvLevel": 1,
    "tempChange24h": -2.1,
    "pressureChange3h": -0.2,
    "sunrise": "07:12",
    "sunset": "17:34"
  },
  "warningsTotal": 172,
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
  "cacheBytes": 77333,
  "cacheSavedAt": 1797363348155,
  "previousLiveTemp": 0.6,
  "storageStateOrigins": [],
  "offline": {
    "meta": {
      "mode": "demo",
      "origin": "demo",
      "loading": false,
      "updatedAt": null,
      "lastAttemptAt": 1797363351945,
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
      "updatedAt": 1797363348155,
      "lastAttemptAt": 1797363354649,
      "updatedLabel": "03:35:48",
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
          "updatedAt": 1797363348155,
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
          "updatedAt": 1797363348155,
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
          "updatedAt": 1797363348155,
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
          "updatedAt": 1797363348155,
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
          "updatedAt": 1797363348155,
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
          "updatedAt": 1797363348155,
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
          "updatedAt": 1797363348155,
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
          "updatedAt": 1797363348155,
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
          "updatedAt": 1797363348155,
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
        "nationalWarnings": 1214,
        "hunanWarnings": 172,
        "typhoonActive": 0,
        "records": 278,
        "fieldsFilled": 105,
        "fieldsTotal": 105
      }
    },
    "temp": 0.6,
    "badge": "● 真实数据（缓存 03:35） · 部分源异常",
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
  "toast": "刷新过于频繁（30 秒间隔）",
  "before": 11,
  "afterFirst": 22,
  "afterSecond": 22,
  "firstRequests": 11,
  "throttledRequests": 0,
  "cacheExists": true,
  "cacheBytes": 77332,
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
TIANSHU_ACCEPTANCE round=1 file=file:///<repo>/index.html viewport=1920x1080 browser=Chromium-headless softwareWebGL=angle-swiftshader screenshotSettleMs=2800 liveSettleTimeoutMs=45000
[PASS] C1 network whitelist, file:// execution, and clean runtime durationMs=703
[PASS] C2 ten registered templates and open Shadow DOM mounts durationMs=4
[PASS] C3 lazy mount and idempotent theme switching durationMs=1271
[PASS] C4 native WebGL and non-blank 1920x1080 live rendering durationMs=60625
[PASS] C5 real-data schema, array bounds, and domain content durationMs=8
[PASS] C6 single simulation seam and honest live-data declarations durationMs=486
[PASS] C7 three-strike FPS degradation, toast, warmup, and cap durationMs=39575
[PASS] C8 host/document pause and bounded resume dt durationMs=8057
[PASS] C9 reduced motion flags with continuing clock advancement durationMs=7165
[PASS] C10 README/LICENSE/NOTICE and per-theme source notes durationMs=68
[PASS] C11 hash/storage/keyboard and in-theme interactions durationMs=11055
[PASS] C12 live source health and independent Open-Meteo integrity durationMs=2505
[PASS] C13 offline demo and stale local-cache restoration durationMs=7496
[PASS] C14 manual refresh throttle, cache key, and request budget durationMs=2709
THEME paper mountOk=true mountMs=27 canvases=["1920x1080"] stats={"fps":60.98760574463897,"frames":169,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.01669999999999982,"hostId":"host-paper","id":"paper","themeId":"paper"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\paper.png","width":1920,"height":1080,"uniqueColors":3839,"stddev":19.5596,"centerStddev":10.3141,"bytes":748669,"method":"PIL"}
THEME spider mountOk=true mountMs=10 canvases=["1920x1080"] stats={"fps":60.98760574463897,"frames":181,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.01669999999999891,"hostId":"host-spider","id":"spider","themeId":"spider"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\spider.png","width":1920,"height":1080,"uniqueColors":3335,"stddev":15.5055,"centerStddev":10.6475,"bytes":898115,"method":"PIL"}
THEME neural mountOk=true mountMs=475 canvases=["1920x1080","1920x1080"] stats={"fps":41,"frames":114,"level":0,"visible":true,"hiddenSkips":725,"lastDt":0.033400000000001456,"hostId":"host-neural","id":"neural","themeId":"neural"} shellFps="41" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\neural.png","width":1920,"height":1080,"uniqueColors":3131,"stddev":17.0206,"centerStddev":10.129,"bytes":476847,"method":"PIL"}
THEME factory mountOk=true mountMs=50 canvases=["1920x1080","1920x1080"] stats={"fps":56.069250442652056,"frames":148,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016700000000000728,"hostId":"host-factory","id":"factory","themeId":"factory"} shellFps="56" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\factory.png","width":1920,"height":1080,"uniqueColors":6755,"stddev":27.5681,"centerStddev":34.3491,"bytes":483343,"method":"PIL"}
THEME forge mountOk=true mountMs=90 canvases=["1152x648","1920x1080"] stats={"fps":60.98760574463886,"frames":154,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016599999999998546,"hostId":"host-forge","id":"forge","themeId":"forge"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\forge.png","width":1920,"height":1080,"uniqueColors":10357,"stddev":34.4983,"centerStddev":49.4821,"bytes":1202543,"method":"PIL"}
THEME loom mountOk=true mountMs=72 canvases=["1920x1080","1920x1080"] stats={"fps":60.98760574463908,"frames":170,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016600000000005822,"hostId":"host-loom","id":"loom","themeId":"loom"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\loom.png","width":1920,"height":1080,"uniqueColors":3845,"stddev":18.197,"centerStddev":13.7583,"bytes":764130,"method":"PIL"}
THEME ion mountOk=true mountMs=17 canvases=["1920x1080"] stats={"fps":61,"frames":169,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016700000000004364,"hostId":"host-ion","id":"ion","themeId":"ion"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\ion.png","width":1920,"height":1080,"uniqueColors":3268,"stddev":17.8484,"centerStddev":11.8796,"bytes":392974,"method":"PIL"}
THEME park mountOk=true mountMs=23 canvases=["1920x1080"] stats={"fps":30.00096777315389,"frames":91,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.01669999999999709,"hostId":"host-park","id":"park","themeId":"park"} shellFps="30" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\park.png","width":1920,"height":1080,"uniqueColors":5345,"stddev":30.3145,"centerStddev":37.6284,"bytes":410469,"method":"PIL"}
THEME hq mountOk=true mountMs=98 canvases=["1920x1080","1920x1080","336x110"] stats={"fps":54,"frames":128,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016599999999998546,"hostId":"host-hq","id":"hq","themeId":"hq"} shellFps="54" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\hq.png","width":1920,"height":1080,"uniqueColors":7847,"stddev":43.6646,"centerStddev":54.0466,"bytes":545661,"method":"PIL"}
THEME ops mountOk=true mountMs=9 canvases=["1920x1080"] stats={"fps":61,"frames":158,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016700000000004364,"hostId":"host-ops","id":"ops","themeId":"ops"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\ops.png","width":1920,"height":1080,"uniqueColors":3130,"stddev":21.7572,"centerStddev":18.1499,"bytes":390974,"method":"PIL"}
WEBGL_RUNTIME forge {"visibleCanvasCount":1,"forgeCanvasVisible":true,"ionFallbackBannerVisible":null,"contextLostWarnings":[],"park":null,"hq":null}
WEBGL_RUNTIME ion {"visibleCanvasCount":1,"forgeCanvasVisible":null,"ionFallbackBannerVisible":false,"contextLostWarnings":[],"park":null,"hq":null}
WEBGL_RUNTIME park {"visibleCanvasCount":1,"forgeCanvasVisible":null,"ionFallbackBannerVisible":null,"contextLostWarnings":[],"park":{"noticeHidden":true,"noticeVisible":false,"canvasVisible":true,"webglActive":true,"contextLost":false},"hq":null}
WEBGL_RUNTIME hq {"visibleCanvasCount":2,"forgeCanvasVisible":null,"ionFallbackBannerVisible":null,"contextLostWarnings":[],"park":null,"hq":{"notePresent":true,"noteHidden":true,"noteVisible":false,"fallbackDisplay":"none","glDisplay":"block","glVisible":true}}
SCREENSHOT <repo>\_work\shots\paper.png bytes=748669 1920x1080
SCREENSHOT <repo>\_work\shots\spider.png bytes=898115 1920x1080
SCREENSHOT <repo>\_work\shots\neural.png bytes=476847 1920x1080
SCREENSHOT <repo>\_work\shots\factory.png bytes=483343 1920x1080
SCREENSHOT <repo>\_work\shots\forge.png bytes=1202543 1920x1080
SCREENSHOT <repo>\_work\shots\loom.png bytes=764130 1920x1080
SCREENSHOT <repo>\_work\shots\ion.png bytes=392974 1920x1080
SCREENSHOT <repo>\_work\shots\park.png bytes=410469 1920x1080
SCREENSHOT <repo>\_work\shots\hq.png bytes=545661 1920x1080
SCREENSHOT <repo>\_work\shots\ops.png bytes=390974 1920x1080
WEBGL_IDS ["neural","factory","forge","loom","ion","park","hq"]
CONSOLE_ERRORS 0 PAGE_ERRORS 0 []
CONSOLE_WARNINGS 0 []
NON_FILE_REQUESTS 229 HOSTS {"api.open-meteo.com":66,"air-quality-api.open-meteo.com":44,"www.nmc.cn":22,"typhoon.nmc.cn":38,"api.rainviewer.com":22,"gibs.earthdata.nasa.gov":22,"tilecache.rainviewer.com":15} INVALID []
README_PENDING false
SUMMARY round=1 total=14 pass=14 fail=0 consoleErrors=0 consoleWarnings=0 pageErrors=0 nonFileRequests=229 externalHosts=7 screenshots=10 exitCode=0
```

### Round 2 — run-round2.log

```text
TIANSHU_ACCEPTANCE round=2 file=file:///<repo>/index.html viewport=1920x1080 browser=Chromium-headless softwareWebGL=angle-swiftshader screenshotSettleMs=2800 liveSettleTimeoutMs=45000
[PASS] C1 network whitelist, file:// execution, and clean runtime durationMs=378
[PASS] C2 ten registered templates and open Shadow DOM mounts durationMs=4
[PASS] C3 lazy mount and idempotent theme switching durationMs=1267
[PASS] C4 native WebGL and non-blank 1920x1080 live rendering durationMs=61114
[PASS] C5 real-data schema, array bounds, and domain content durationMs=6
[PASS] C6 single simulation seam and honest live-data declarations durationMs=463
[PASS] C7 three-strike FPS degradation, toast, warmup, and cap durationMs=40319
[PASS] C8 host/document pause and bounded resume dt durationMs=7967
[PASS] C9 reduced motion flags with continuing clock advancement durationMs=7208
[PASS] C10 README/LICENSE/NOTICE and per-theme source notes durationMs=66
[PASS] C11 hash/storage/keyboard and in-theme interactions durationMs=10493
[PASS] C12 live source health and independent Open-Meteo integrity durationMs=2479
[PASS] C13 offline demo and stale local-cache restoration durationMs=2891
[PASS] C14 manual refresh throttle, cache key, and request budget durationMs=3891
THEME paper mountOk=true mountMs=26 canvases=["1920x1080"] stats={"fps":60.99999999999997,"frames":180,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.01669999999999982,"hostId":"host-paper","id":"paper","themeId":"paper"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\paper.png","width":1920,"height":1080,"uniqueColors":3842,"stddev":19.5519,"centerStddev":10.3187,"bytes":748243,"method":"PIL"}
THEME spider mountOk=true mountMs=13 canvases=["1920x1080"] stats={"fps":61,"frames":174,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016600000000000364,"hostId":"host-spider","id":"spider","themeId":"spider"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\spider.png","width":1920,"height":1080,"uniqueColors":3339,"stddev":15.5016,"centerStddev":10.6312,"bytes":897918,"method":"PIL"}
THEME neural mountOk=true mountMs=268 canvases=["1920x1080","1920x1080"] stats={"fps":42.29785559708839,"frames":131,"level":0,"visible":true,"hiddenSkips":759,"lastDt":0.016599999999998546,"hostId":"host-neural","id":"neural","themeId":"neural"} shellFps="42" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\neural.png","width":1920,"height":1080,"uniqueColors":3138,"stddev":17.0111,"centerStddev":10.1114,"bytes":475588,"method":"PIL"}
THEME factory mountOk=true mountMs=83 canvases=["1920x1080","1920x1080"] stats={"fps":52,"frames":147,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.033299999999999275,"hostId":"host-factory","id":"factory","themeId":"factory"} shellFps="52" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\factory.png","width":1920,"height":1080,"uniqueColors":6656,"stddev":27.1291,"centerStddev":33.7346,"bytes":484391,"method":"PIL"}
THEME forge mountOk=true mountMs=94 canvases=["1152x648","1920x1080"] stats={"fps":60.98760574463886,"frames":152,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016700000000000728,"hostId":"host-forge","id":"forge","themeId":"forge"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\forge.png","width":1920,"height":1080,"uniqueColors":10363,"stddev":34.4902,"centerStddev":49.482,"bytes":1202009,"method":"PIL"}
THEME loom mountOk=true mountMs=71 canvases=["1920x1080","1920x1080"] stats={"fps":61,"frames":170,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016700000000004364,"hostId":"host-loom","id":"loom","themeId":"loom"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\loom.png","width":1920,"height":1080,"uniqueColors":3844,"stddev":18.1835,"centerStddev":13.7581,"bytes":763838,"method":"PIL"}
THEME ion mountOk=true mountMs=20 canvases=["1920x1080"] stats={"fps":61,"frames":170,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.01669999999999709,"hostId":"host-ion","id":"ion","themeId":"ion"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\ion.png","width":1920,"height":1080,"uniqueColors":3265,"stddev":17.8216,"centerStddev":11.8412,"bytes":392601,"method":"PIL"}
THEME park mountOk=true mountMs=21 canvases=["1920x1080"] stats={"fps":30.49380287231954,"frames":86,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.05,"hostId":"host-park","id":"park","themeId":"park"} shellFps="30" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\park.png","width":1920,"height":1080,"uniqueColors":5315,"stddev":30.3268,"centerStddev":36.6433,"bytes":411523,"method":"PIL"}
THEME hq mountOk=true mountMs=144 canvases=["1920x1080","1920x1080","336x110"] stats={"fps":60,"frames":135,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.016600000000005822,"hostId":"host-hq","id":"hq","themeId":"hq"} shellFps="60" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\hq.png","width":1920,"height":1080,"uniqueColors":7812,"stddev":43.6585,"centerStddev":54.0542,"bytes":546199,"method":"PIL"}
THEME ops mountOk=true mountMs=9 canvases=["1920x1080"] stats={"fps":60.98760574463908,"frames":149,"level":0,"visible":true,"hiddenSkips":0,"lastDt":0.01669999999999709,"hostId":"host-ops","id":"ops","themeId":"ops"} shellFps="61" warnings=0 contextLostWarnings=0 pixels={"path":"<repo>\\_work\\shots\\ops.png","width":1920,"height":1080,"uniqueColors":3127,"stddev":21.7604,"centerStddev":18.1752,"bytes":390597,"method":"PIL"}
WEBGL_RUNTIME forge {"visibleCanvasCount":1,"forgeCanvasVisible":true,"ionFallbackBannerVisible":null,"contextLostWarnings":[],"park":null,"hq":null}
WEBGL_RUNTIME ion {"visibleCanvasCount":1,"forgeCanvasVisible":null,"ionFallbackBannerVisible":false,"contextLostWarnings":[],"park":null,"hq":null}
WEBGL_RUNTIME park {"visibleCanvasCount":1,"forgeCanvasVisible":null,"ionFallbackBannerVisible":null,"contextLostWarnings":[],"park":{"noticeHidden":true,"noticeVisible":false,"canvasVisible":true,"webglActive":true,"contextLost":false},"hq":null}
WEBGL_RUNTIME hq {"visibleCanvasCount":2,"forgeCanvasVisible":null,"ionFallbackBannerVisible":null,"contextLostWarnings":[],"park":null,"hq":{"notePresent":true,"noteHidden":true,"noteVisible":false,"fallbackDisplay":"none","glDisplay":"block","glVisible":true}}
SCREENSHOT <repo>\_work\shots\paper.png bytes=748243 1920x1080
SCREENSHOT <repo>\_work\shots\spider.png bytes=897918 1920x1080
SCREENSHOT <repo>\_work\shots\neural.png bytes=475588 1920x1080
SCREENSHOT <repo>\_work\shots\factory.png bytes=484391 1920x1080
SCREENSHOT <repo>\_work\shots\forge.png bytes=1202009 1920x1080
SCREENSHOT <repo>\_work\shots\loom.png bytes=763838 1920x1080
SCREENSHOT <repo>\_work\shots\ion.png bytes=392601 1920x1080
SCREENSHOT <repo>\_work\shots\park.png bytes=411523 1920x1080
SCREENSHOT <repo>\_work\shots\hq.png bytes=546199 1920x1080
SCREENSHOT <repo>\_work\shots\ops.png bytes=390597 1920x1080
WEBGL_IDS ["neural","factory","forge","loom","ion","park","hq"]
CONSOLE_ERRORS 0 PAGE_ERRORS 0 []
CONSOLE_WARNINGS 0 []
NON_FILE_REQUESTS 232 HOSTS {"api.open-meteo.com":66,"air-quality-api.open-meteo.com":44,"www.nmc.cn":22,"typhoon.nmc.cn":39,"api.rainviewer.com":22,"gibs.earthdata.nasa.gov":22,"tilecache.rainviewer.com":17} INVALID []
README_PENDING false
SUMMARY round=2 total=14 pass=14 fail=0 consoleErrors=0 consoleWarnings=0 pageErrors=0 nonFileRequests=232 externalHosts=7 screenshots=10 exitCode=0
```
