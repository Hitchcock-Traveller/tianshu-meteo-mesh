# REALDATA-CONTRACT — 真实数据接入契约（core / themes / verify 必读）

> 目标：把「全部模拟」改为**真实公开数据为主 + 字段级来源标注 + 离线明确降级为演示**。保留单文件 / 无构建 / 无后端 / 无库；新增的只是对公开 CORS API 的 `fetch`。
> 侦察事实见 `_work/recon/REALDATA-RECON.md`（端点、字段、CORS、许可、频率红线）。

## 0. 总原则
1. **真实优先**：上线态（`state.meta.mode==='live'`）下，所有气象数值必须来自真实 API 响应或由真实响应直接换算；禁止伪造/随机生成气象数值。无公开源的字段必须**留空/未接入**并标注（例：雷电定位）。
2. **诚实标注**：`state.meta` 记录来源、更新时间、逐源 ok/延迟；UI 常显数据来源署名 + 模式徽标（真实/缓存/离线演示）；信息抽屉列明口径（US AQI、降水回波为格点推算等）与免责声明。
3. **优雅降级**：加载中/全部失败 → 继续用内置模拟状态但徽标必须明确「离线演示 · 模拟数据 DEMO」；已有真实数据后刷新失败 → 保留上次真实值 + stale 标记，不改回模拟。
4. **公开安全**：只用 `REALDATA-RECON.md` 列出的免密公开接口；5 分钟自动刷新、手动刷新 ≥30s 节流、逐源超时 12s、逐源容错、离线不请求；单次刷新总请求 ≤14。
5. **不改主题渲染架构**：仍由 `api.createRuntime` 每帧调用 `HF.sim.step(dt)`；live 模式下 step 只推进 `state.t` 与真实时钟（不再模拟演化）。

## 1. 数据层对象 `HF.data`（core 新增）
```
HF.data = {
  start(),                 // boot 时调用：立刻读 localStorage 缓存（若新鲜）→ 应用为 live(cache) → 触发 refresh()
  refresh(force),          // 手动/定时刷新；force=true 忽略 30s 节流；返回 Promise<status>
  status(),                // → state.meta 深拷贝摘要
  sources: [...],          // 最近一次各源结果
  CACHE_KEY: 'hf.weather.livecache.v2'
}
```
- 自动刷新定时器 300s（`state.meta.refreshSec=300`）；`visibilitychange` 回到可见且距上次成功 >300s 触发刷新；隐藏时不新开请求。
- 刷新流程：并发 fetch（每个 `AbortSignal.timeout(12000)`）→ 归一化 → `applyLive(snapshot)`；单源失败只标记该源 `ok:false` 并保留上次真实数据（若有）；全部关键源（forecast+air）失败且无 live 数据 → `mode='demo'`。
- 成功快照写入 localStorage（`{savedAt, snapshot}`；只存归一化后的 live 数据，≤~120KB）；boot 时缓存年龄 <12h 可先展示（`origin:'cache'`, `stale:true`，徽标「真实数据（缓存 HH:MM）· 更新中」），随后网络刷新成功再覆盖。
- 日志/事件：每次刷新把真实结果追加到 `state.ops.logs`（≤40，旧→新）与 `state.alerts`（≤40，旧→新），内容必须是真实事实（如 `Open-Meteo 预报更新 · 长沙 1.0℃ 小雨`、`NMC 湖南预警 41 条`、`NASA GIBS 云图 69KB · 420ms`、`RainViewer 雷达帧 12+3`）；失败写入 warn/alert 日志。
- 暴露给测试：`HF.data.status()`、`HF.data.refresh()`、`HF.data.sources`；`window.HF.ready` 仍表示页面可交互（不等待网络；可另外设 `HF.dataReady` Promise / `HF.data.firstSettled` 布尔，供验证脚本等待）。

## 2. `state.meta`（新增；所有字段始终存在）
```
state.meta = {
  mode: 'live' | 'demo',
  origin: 'network' | 'cache' | 'demo',
  loading: false,
  updatedAt: epochMs | null, updatedLabel: 'HH:MM:SS' | '--:--:--',
  stale: false, staleReason: '',
  refreshSec: 300,
  dataTimezone: 'Asia/Shanghai',
  aqiStandard: 'US EPA (Open-Meteo/CAMS)',
  radarNote: 'radar.cells 由 Open-Meteo 多格点降水推算，非雷达实测',
  sources: [ { id, name, provider, url, ok, status, latencyMs, bytes, updatedAt, error } ],
    // id ∈ forecast, air, citiesForecast, citiesAir, grid, nmcAlarm, nmcTyphoon, rainviewer, gibs
  unavailable: { lightning: '暂无公开免密钥雷电定位源（未接入）' },
  attribution: [ {text:'Weather data by Open-Meteo.com', url:'https://open-meteo.com/'}, {text:'Weather data by RainViewer', url:'https://www.rainviewer.com/'}, {text:'NASA EOSDIS GIBS', url:'https://earthdata.nasa.gov/gibs'}, {text:'预警/台风：中央气象台', url:'https://www.nmc.cn/'} ],
  counts: { nationalWarnings, hunanWarnings, typhoonActive, records, fieldsFilled, fieldsTotal }
}
```
- `state.warningsTotal` = 本次抓到的湖南预警总数（`warnings.length` 只是展示前 ≤4 条）。

## 3. `state` 字段（live 模式必须真实；形状兼容原主题）
- `env`: 真实北京时间（Asia/Shanghai）：hour, minute, minuteOfDay, dayIndex, timeLabel 'HH:MM', dateLabel 'MM-DD', weekday, diurnal（按分钟的计算值）。`state.t` 仍累加秒数。
- `location`: `{city:'长沙', province:'湖南', station:'长沙 28.23°N, 112.93°E（格点）', lat:28.23, lon:112.93, tz:'UTC+8'}`。
- `current`: 原 15 字段全为真实值：`temp, feels, humidity, pressure, wind, windDir, gust, rain, precip24, visibility(km), aqi(US AQI), pm25, uv, cloud, dew`；**新增**：`pm10, o3, no2, so2, co, weatherCode, weatherText, windLevel(0–17 蒲福风级), windDirText(16方位), uvLevel(0–5级/或文字), tempChange24h, pressureChange3h, sunrise, sunset`。单位：℃/%、hPa、m/s、mm、km。缺失值用 `null`（不要编造）。
- `hourly`: 24 项（从当前小时起）：`{h, hour:'HH:00', temp, rainProb, rain, wind, windDir, cond, code, windLevel?, windDirText?}`。
- `daily`: 7 项（今天起）：`{day:'周三', date:'MM-DD', high, low, rainProb, wind, cond, aqi:null, precipSum, sunrise, sunset, code}`。
- `warnings`: 湖南预警前 ≤4 条（按级别 red>orange>yellow>blue、同级新→旧）：`{id, type, level:'blue'|'yellow'|'orange'|'red', area:'岳阳市', title:'湖南省岳阳市气象台发布暴雪蓝色预警信号', issuedAt:'HH:MM', date:'YYYY-MM-DD', detail:title, source:'NMC'}`；可能为 `[]`（无预警）。`warningsTotal` 为总数。解析失败条目不进入 warnings。
- `cities`: 10 项（真实 Open-Meteo 多城）：`{name, temp, rain, wind, aqi, level, x, y}`；`level` 由“该市命中湖南预警（warning.area 含城市名）”的最高级别决定，否则 `'none'`；`x,y` 沿用原布局。
- `typhoon`: 真实 NMC：`{active, name, nameEn, code, category, pressure, wind, lon, lat, moveDir(数字角度), moveSpeed, status, agency:'BABJ', updatedAtLabel:'MM-DD HH:MM', source:'NMC', track:[{lon,lat,t(相对最新点的小时,≤0),wind,pressure,level,time}], forecast:[{lon,lat,h,wind,pressure,level}]}`。无活跃取最新已停编台风（active:false）；无数据时 `{active:false,name:'—',code:'--',track:[],forecast:[], ...数值 null}`。forecast 可为 0..N 条（实测最新点常 1 条），track 一般 10–40 条。
- `radar`: `{ cells:[{id,x,y,r,intensity,vx:0,vy:0}]（来自 4×4 格点降水：precip≥0.1 才生成；可为空数组）, reflectivity(dBZ, Z=200R^1.6 换算最大格点降水；无降水=5 或 0), echoTop:null, maxRain(格点最大降水 mm/h，可 0), frames:{past:[{time,path}],nowcast:[...],host,path,tileUrl}, tileUrl, source:'Open-Meteo 格点降水推算' }`。
- `lightning`: 始终 `[]`（live）；`meta.unavailable.lightning` 说明。demo 模式沿用原模拟。
- `satellites`: 5 项：`[{name:'向日葵-9号', code:'HIMAWARI-9', type:'静止轨道 · NASA GIBS', lon:140.7, alt:35786, status: giibsOk?'正常':'降级', latency:秒(数字|null), products:['Band13 红外云图']}, {name:'风云四号B', code:'FY-4B', type:'静止轨道 · CMA', lon:105, alt:35786, status:'未接入', latency:null, products:[]}, FY-4A, FY-3G, FY-3F 同 '未接入']`。另 `state.satImagery = {url, layer:'Himawari_AHI_Band13_Clean_Infrared', source:'NASA EOSDIS GIBS', ok, fetchedAt}`。
- `stations`: 12 项（湖南 12 城市格点，见 RECON §6）：`{id:'HN01'..'HN12', name:'长沙'..., type:'城市格点', status:'online'|'offline', signal: 完整度%(0–100 整数), battery: 新鲜度%(100→0), temp, rain, wind, x, y, lat, lon}`。真实 Open-Meteo 多格点数据，不是气象站实测。
- `model`: 数据管线质量（8 层对应 8 个数据维度）：`{name:'Open-Meteo 数据管线', version:'best_match', status:'running', acc: 完整度0..1, latencyMs: 本轮总延迟, tasks: 记录数, layers:[{name:'实况观测'|'逐时预报'|'7日预报'|'空气质量'|'城市格点'|'预警信号'|'台风路径'|'卫星/雷达', load: 新鲜度0..1, acc: 完整度0..1}]}`。
- `factory`: 数据装配线（真实管线指标）：`{produced: 已填字段数, target: 计划字段数, yieldRate: 完整度(0..1), lines:[{name:'预报线'|'空气质量线'|'城市线'|'监测线', status:'running'|'warn'|'down', oee: 该线成功率0..1, speed: 记录/秒}], jobs:[{id:'J-01'.., name:'Open-Meteo 预报'|'空气质量'|'NMC 预警/台风'|'雷达/云图', progress: 0..1}]}`。
- `ops`: 真实端点遥测：`{ingestRate: 本轮字节数, latencyMs: 本轮总耗时, packetLoss: 失败率0..1, queueDepth: 进行中请求数, uptime: 本轮成功率*100, channels:[{name:'Open-Meteo 预报'|'空气质量'|'城市格点'|'NMC 预警'|'NMC 台风'|'RainViewer'|'NASA GIBS'|'本地缓存', status:'ok'|'warn'|'down', rate: 延迟ms 或 字节/轮, load: 0..1(延迟/新鲜度), latencyMs, bytes, ok}], logs:[{t:'HH:MM:SS', level:'info'|'warn'|'alert', text}]}`。
- `alerts`: 真实事件流（旧→新，≤40）：来自 NMC 湖南预警（`src:'预警'`, level warn/alert 按颜色）、刷新事件（`src:'数据'`/`'雷达'`/`'卫星'`/`'台风'`）。
- demo 模式（离线兜底）：全部沿用现有模拟器状态（旧行为），但 `meta.mode='demo'`、`meta.origin='demo'`、`meta.updatedAt=null`。

## 4. 外壳 UI（core）
- `#hf-badge` 动态文案 + class：
  - loading 且无 live：`◌ 正在获取实时数据…`
  - live && origin cache && stale：`● 真实数据（缓存 HH:MM）· 更新中`
  - live（network）：`● 真实数据 LIVE`（title 列来源/更新时间）
  - live 但部分源失败：`● 真实数据 LIVE · 部分源异常`
  - demo：`● 离线演示 · 模拟数据 DEMO`（醒目但不刺眼， amber/red）
  样式：live 绿/青、loading 青、demo/stale 琥珀。
- 顶栏新增 `↻ 刷新` 按钮（id `hf-refresh`）：调用 `HF.data.refresh(true)`，进行中禁用/旋转，完成后 toast「实时数据已更新 · HH:MM:SS」或「刷新失败：…」。
- 顶栏右下/底部常显署名条（id `hf-attr`，小字 9–10px、半透明、可点击链接）：`数据：Open-Meteo（CC BY 4.0） · 中央气象台 · RainViewer · NASA GIBS`。链接 `target=_blank rel=noopener`。若与主题底栏冲突，用可读的半透明底 pill。
- 信息抽屉（`i`）：标题改「数据来源与边界」。顶部声明改为：
  「本页面气象数据来自 Open-Meteo（CC BY 4.0）、中央气象台公开页面、RainViewer、NASA EOSDIS GIBS 等公开接口，实时拉取后本地渲染；非官方发布渠道，不得用于预警发布、防灾决策或航海/航空等安全关键用途。雷电定位无公开免密源，未接入；AQI 为 US EPA 标准；降水回波为格点降水推算。」
  下方：逐源状态表（name/provider/ok/延迟/更新时间/许可+链接）；口径与局限说明；离线降级说明（离线时显示模拟演示数据）；仍保留逐主题 THEME_DATA_NOTES。
- 顶栏/底部时钟继续用真实本机时间（与 env 同为北京时间）。

## 5. 主题改动（只改文案/容错，不重写渲染）
通用：
- THEME_DATA_NOTES 的 `vars/advance/replace` 改为反映真实源（如 `vars:['current（Open-Meteo 实况）','warnings（NMC 湖南预警）',...]`，`replace:'替换 HF.data 中的 fetch/normalize 即可，渲染不用改'`）。
- 任何静态「模拟」字样在 live 下不得误导：用 `state.meta.mode==='live' ? '实时 · Open-Meteo' : '离线演示 · 模拟数据'` 之类的动态文案；「模拟数据 SIMULATED」水印/日期行/尾注改为动态。
- 空数组容错：`warnings.length===0`（渲染「当前无湖南生效预警」）、`lightning.length===0` + `state.meta.unavailable.lightning`（显示「雷电定位 · 未接入」而不是「0 次闪电活动」）、`radar.cells.length===0`（跳过绘制不报错）、`typhoon.forecast.length===0`、`typhoon.active===false`（显示「当前无活跃台风 · 最近：查帕卡（已停编）」）。
- `satellites[].latency===null` 的格式化（显示 `--` 而非 `null`）；`radar.echoTop===null` 显示 `--`。
逐主题：
- **paper**：站点详情标签「信号/电池」→「完整度/新鲜度」；水印动态；标题副标「十二站遥测 · 模拟工程图面」→「湖南 12 城市格点 · 实时数据」；站型显示 `城市格点`。
- **spider**：预警计数用 `state.warningsTotal||warnings.length`；「雷达 / 雷电摘要」在雷电未接入时显示「雷电定位：未接入」；雷达标签注明「降水回波（格点）」；台风弧使用真实 track/forecast（可空）。
- **neural**：标题「湘江气象大模型」→「Open-Meteo 数据管线」；「准确率」→「数据完整度」（acc）；「风云卫星链路 FY SERIES」→「卫星数据源 · NASA GIBS」；卫星 latency null 显示 `--`；THEME_DATA_NOTES 更新。
- **factory**：主题改「数据装配车间 / DATA ASSEMBLY」；「探空仪」→「数据记录/数据产品」；「探空仪线/批次」→「预报线/空气质量线/城市线/监测线」等真实 lines/jobs 名；「质检舱」→「数据质检」；「OEE」→「成功率」；三维流水线/机械臂视觉保留（象征数据装配）。
- **forge**：落雷面板在 lightning 未接入时显示「未接入 · 暂无公开真实源」，不显示「0 次」；「雷达回波 · 强度 TOP 5」→「降水回波（格点）· 强度 TOP 5」；台风标题用真实 name + 状态（已停编/活跃）；「模拟观测」→「Open-Meteo 实时」；卫星列表 null latency 容错。
- **loom**：「雷达回波」→「降水回波（格点）」；说明文案同步；notes 更新。
- **ion**：「雷电活动 · 近1小时」在未接入时显示「未接入」；「在轨卫星 · 5 路」→「卫星数据源 · 5 路」；「传感芯片 / 信号·状态」→「城市格点 / 完整度·状态」；PM10/O3/NO2 改读 `state.current.pm10/o3/no2`（缺失再回退原推算）；notes 更新。
- **park**：站点详情「信号/电池」→「完整度/新鲜度」；「卫星链路 FY SERIES」→「卫星数据源」；标题副标保留微缩观测场但站型显示城市格点；latency null 容错。
- **hq**：台风卡去掉「模拟」，显示 `台风「name」· active ? '活跃' : '已停编' · 中央气象台 · time`；预警面板显示总数/湖南；卫星/站点健康信号含义改为完整度；空预警/空闪电容错；notes 更新。
- **ops**：标题/标签适配真实遥测：「通道负载」→「数据源健康（延迟/新鲜度）」」；「pkt/s」「条」等 kpi 单位按真实含义改（ingest → 本轮字节、packetLoss → 失败率、queueDepth → 进行中、uptime → 本轮成功率）；「卫星状态条 5 DOWNLINKS」→「卫星数据源 · 5 路」；tooltip「电池」→「新鲜度」；logs 显示真实 fetch 日志；空数据安全。
- 所有主题：`q.motion`/降级链/暂停/交互保持不动；不新增外部库；不直接 fetch（全部经 `HF.data`）。

## 6. 验证（verify.mjs 改动）
- **C1 改写**：静态扫描只禁止 `<script src>`、`<link stylesheet>`、`@import`、`import `、库引用、`eval` 等；允许的运行时外链域名白名单 = `api.open-meteo.com, air-quality-api.open-meteo.com, www.nmc.cn, typhoon.nmc.cn, api.rainviewer.com, tilecache.rainviewer.com, gibs.earthdata.nasa.gov`；断言运行时非 file 请求 **>0 且全部在白名单**、无其他域。console error / pageerror 仍须 0（网络失败测试除外）。
- **C5 调整**：`warnings.length` 允许 0..4；`warningsTotal>=warnings.length`；`typhoon.forecast` 允许 0..N；`radar.cells` 允许 0..16；`lightning` live 下为 0；其余长度：cities 10、stations 12、hourly 24、daily 7、satellites 5、model.layers 8、factory.lines 4、factory.jobs 4、ops.channels 8、ops.logs>=0、alerts>=0。域名词断言保留（主题文案仍含 温度/湿度/…）。
- **新增 C12 实时数据**：等待 `HF.data.firstSettled`（或轮询 `meta.loading===false`，超时 40s）；断言 `meta.mode==='live'`、`meta.origin==='network'`、`updatedAt` 在最近 10 分钟内、`sources` 中 forecast+air 等 ok 数 ≥3、`current.temp` 在 -40..50、`hourly` 时间戳与当前北京时区一致（取页面 `state.hourly[0].hour` 与真实小时匹配 ±1）、且**独立再拉一次 Open-Meteo** 对比 `current.temp` 差值 ≤ 2℃、`daily` 7 项日期递增、`cities` 10 城 temp 均非 null、`stations` 12 个非 null；`warningsTotal` 为整数；徽标含「真实数据」；信息抽屉含来源/许可/免责声明；`hf-attr` 署名链接存在。
- **新增 C13 离线降级**：新 context `page.route('**/*', abort non-file)` 打开页面，等 `meta.loading===false` 且 `meta.mode==='demo'`（等待 ≤15s），断言徽标含「离线演示」/「模拟」，主题仍渲染、console error 0（网络错误被捕获为状态不抛）、`warnings`/`current` 为演示状态；再取消拦截 reload → 变 live。
- **C14 刷新节流/缓存**：连续点两次刷新按钮，第二次被 30s 节流或正常完成但不产生 > 阈值请求（统计请求数 ≤ 上限）；localStorage 存在缓存 key；reload 后首屏显示缓存（origin cache）然后更新 network。
- C2/C3/C4/C6(部分)/C7/C8/C9/C10/C11 保持；C6 的徽标断言改为 live 模式（含 真实数据）而非 模拟数据；C10 README 检查改新声明（含数据来源、许可署名、免责声明、接入说明、10 主题等）。
- 多轮稳定性：verify 连跑 ≥2 轮均 PASS；单独跑 offline 降级轮；记录 `run.log` 时间戳。

## 7. 文档（README/PLAN/CONTRACT）
- README：顶部替换为真实数据声明（来源、许可/署名、口径、局限、非官方/不得用于安全关键用途）；新增「数据源与字段映射」表（字段→源 API→换算/口径）；更新「接入/替换」为如何换源/加源（HF.data）；许可与署名（Open-Meteo CC BY 4.0 链接、RainViewer 链接、NASA GIBS、中央气象台）；离线降级说明；保留 10 主题表与架构说明；移除「全部模拟」旧声明。
- 开源：选 MIT（代码原创）；NOTICE/数据源条款注明第三方数据各自许可；HALOFLUX 仅灵感致谢。
