# HALOFLUX 风格气象大屏 · 实现契约（所有实现/验证 agent 必读）

交付物是**单个 index.html**（file:// 双击即用、零外链、零库、零后端）。下面是强制接口，任何偏离都会导致装配/验收失败。

## 0. 硬约束（违反即返工）
- **零外部资源**：禁止 `<script src>`、`<link rel="stylesheet">`、`@import`、`url(http`、`fetch(`、`XMLHttpRequest`、`import`、CDN、Google Fonts、three.js、echarts 或任何库。字体只用系统栈：`ui-monospace,'Cascadia Mono',Consolas,'Courier New',monospace` 与 `'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif`。图标用内联 SVG/Unicode 字符。
- **无构建要求**：最终 `index.html` 直接可开；`_work/` 下的拼装脚本只是作者工具，不属交付运行依赖。
- **Shadow DOM 隔离**：主题内所有 DOM 查询用 `root.querySelector(...)`（`root` 是 shadowRoot），禁止 `document.getElementById`/`document.querySelector` 查主题内部元素；禁止污染 `window`（除了规定的 `mountXxx` 与 `window.THEME_DATA_NOTES`）。
- 所有 CSS 选择器写在主题 `<template>` 内的 `<style>` 中；`:host{display:block;position:absolute;inset:0;overflow:hidden}`。基准 1920×1080，兼容 1280×720~2560×1440；**顶部 58px 为外壳栏安全区**（关键信息/标题别压进去，背景可全屏铺）。文字不得溢出容器（`min-width:0`、`text-overflow`、`clamp()` 等）。
- 中文为主，可配少量英文 mono 小字；赛博朋克/科幻数据大屏质感：暗底、霓虹青(#39f6ff)/品红(#ff4bd8)/琥珀(#ffb547)/危险红(#ff3b5c)/成功绿(#4dff9a)、细网格、扫描线、角标、等宽数字、微光晕；**每款主题必须有独立辨识度**（配色/构图/母题不同）。
- 性能目标：1920×1080 稳稳 60fps；粒子/绘制数量受控；WebGL 主题控制 draw calls，避免每帧 new 大量对象（复用 typed array / buffer）；Canvas 2D 不要每帧重建渐变/路径库。
- **WebGL 主题必须优雅降级**：`canvas.getContext('webgl')` 失败时，不抛异常，在 2D canvas 或 DOM 上画降级画面 + 提示「WebGL 不可用 · 已切换 2D 降级」，HUD 数据面板照常运行（数据来自 sim，照常更新）。WebGL 主题禁止依赖 three.js。
- 禁止使用 emoji 当图标（可用几何符号 ◈ ▸ ✦ ● ◆ ▲ 等）。
- 时间/日期不要用 `new Date()` 的真实当前值作为气象场景时间——统一读 `state.env`（sim 时钟）；外壳时钟除外。

## 1. 片段文件格式（10 个主题）

路径：`<repo>\_work\themes\<id>.html`（id ∈ paper, spider, neural, factory, forge, loom, ion, park, hq, ops）

```html
<!-- ==================== <id> : <中文名> ==================== -->
<template id="tpl-<id>">
<style>
  :host { display:block; position:absolute; inset:0; overflow:hidden; background:#04060c; color:#dfe9f5; font-family:'Microsoft YaHei','PingFang SC',sans-serif; }
  /* 其余样式全部在这里，前缀自定但建议 .<id>-xxx 防混淆（本来已在 shadow 内） */
</style>
<div class="<id>-wrap"> ... 主题 DOM（canvas + HUD 面板）... </div>
</template>
<script>
/* ---------- <中文名>：<一句话画面说明> ---------- */
window.THEME_DATA_NOTES = window.THEME_DATA_NOTES || {};
window.THEME_DATA_NOTES['<id>'] = {
  title: '<中文名> · <英文副标题>',
  vars: ['HF.sim.state.current', 'HF.sim.state.stations', '...'],   // 真实用到的模拟状态
  advance: 'HF.sim.step(dt)（由 API.createRuntime 每帧调用）',        // 推进函数
  replace: '接入真实数据时：用真实 XXX 接口替换 HF.sim.state.xxx 的初始化 + 推进；...', // 改造方向
  keys: '鼠标悬停/点击 XX 可 XX；数字键 1-9/0 由外壳切换主题'           // 交互说明
};

function mount<Name>(root, host, api) {
  const rt = api.createRuntime(host, {
    id: '<id>',
    baseDpr: 1,                 // 可选，默认 1
    simScale: 1,                // 可选，sim 时钟倍速
    // 可选自定义降级链（从 level 0 起）：
    levels: [
      { dpr: 1,    particleScale: 1,   glow: true,  shadows: true,  label: null },
      { dpr: 0.75, particleScale: 1,   glow: true,  shadows: true,  label: '已自动降清晰度 (DPR 0.75)' },
      { dpr: 0.75, particleScale: 0.5, glow: true,  shadows: true,  label: '粒子规模已减半' },
      { dpr: 0.6,  particleScale: 0.5, glow: false, shadows: false, label: '已关闭辉光/阴影' }
    ],
    onResize(w, h, dpr, q) { /* 设置 canvas 像素尺寸 = round(w*dpr) 等；GL viewport；重建依赖尺寸的资源 */ },
    onFrame(dt, t, state, q) { /* 渲染一帧；必须尊重 q.particleScale / q.glow / q.shadows / q.motion / q.reducedMotion */ },
    onDowngrade(level, q) { /* 可选：主题侧额外联动（如关掉某层特效）；toast 由 runtime 自动弹 label */ },
    onKey(e) { /* 可选：仅 host 可见时触发；外壳已占用键：0-9、ArrowLeft/Right、f、i、Escape，勿冲突 */ },
    onVisible(visible) { /* 可选 */ }
  });
}
</script>
```

- `<Name>`：Paper, Spider, Neural, Factory, Forge, Loom, Ion, Park, Hq, Ops。
- 每个片段**必须实际运行渲染并在 `onFrame` 中消费 `state`**（不是静态占位）。每个主题至少 1 个自身交互（按钮/点击/悬停在 `root` 内绑定，或 `onKey`）。
- 主题间零依赖：不调用其他主题的函数，不共享主题内全局变量（可用 `HF.util` / `HF.math`）。
- 可以假定 `api` 提供：`api.HF`（= `window.HF`）、`api.createRuntime`、`api.util`、`api.sim`、`api.reducedMotion`、`api.toast(msg)`、`api.svg/`? 不用。只依赖契约列出的。

## 2. 共享运行时 API（由 core 提供，`window.HF`）

### 2.1 `api.createRuntime(host, cfg)` → `rt`
自动完成：
1. `requestAnimationFrame` 循环。每帧第一行逻辑（rt 内部实现，主题不用自己写循环）：
   `if (host.hidden || document.hidden) { lastNow = now; return; }` → 该帧**不调用 onFrame、不推进 sim**（零渲染成本）。
2. 可见时：`dt = Math.min((now - lastNow) / 1000, 0.05); lastNow = now;`（恢复首帧不瞬移）。
3. `HF.sim.step(dt * simScale * (HF.reducedMotion ? 0.5 : 1))` 自动推进模拟（单一接缝）。
4. 构造质量对象 `q = { level, dpr, particleScale, glow, shadows, reducedMotion: HF.reducedMotion, motion: HF.reducedMotion ? 0.35 : 1 }`。主题做装饰动画用 `dt * q.motion`；数据/流程模拟已在第 3 步放慢但照常跑。
5. 尺寸：用 `ResizeObserver(host)` → 调 `onResize(w, h, q.dpr, q)`；挂载时也会先调一次（此时 host 可见）。降档导致 `q.dpr` 变化时也重调 `onResize`。
6. FPS 计量：每秒一个窗口统计真实帧数（挂载后/恢复可见后跳过 1.5s 预热，不参与判定）。每窗口结束：
   - `fps < 30` → `lowStreak++`；一旦 `fps >= 30` → `lowStreak = 0`。
   - `lowStreak >= 3` 且 `level < levels.length-1` → `level++`，`lowStreak = 0`，更新 `q`，调用 `onResize(...)` + `onDowngrade(level,q)` + `HF.toast(levels[level].label)`。
   - 偶发 1-2 秒低帧不触发。
   - 测试口：`rt.forceFps(fps)` 直接喂入一个 FPS 样本（走同一状态机，用于自动化验收）；`rt.getStats()` 返回 `{ fps, frames, level, visible, hiddenSkips, lastDt, hostId }`；`HF.activeRuntime` 指向当前可见主题的 runtime；`HF.mountedIds()` 返回已挂载主题 id 数组。
7. 默认 `levels`（不传时）：
   `[{dpr:1,particleScale:1,glow:true,shadows:true,label:null}, {dpr:0.75,particleScale:1,glow:true,shadows:true,label:'已自动降清晰度 (DPR 0.75)'}, {dpr:0.75,particleScale:0.5,glow:true,shadows:true,label:'粒子规模已减半'}, {dpr:0.6,particleScale:0.5,glow:false,shadows:false,label:'已关闭辉光/阴影'}]`
   （自定义 `levels` 时必须 ≥2 档、level0 为初始档；recommended 用默认或主题具名变体，如 neural 第 4 档只关粒子不关 gl、factory 关阴影、park 关 IK 等；但降档序列必须包含 dpr 1→0.75 与粒子/特效削减。）
8. `rt` 还会在隐藏/恢复时回调 `onVisible(false/true)`（可选）。`onKey(e)` 仅在 host 可见时转发 window keydown（忽略外壳键 `0-9, ArrowLeft, ArrowRight, f, i, Escape`）。

`HF.reducedMotion`：布尔，`matchMedia('(prefers-reduced-motion: reduce)').matches` 的启动值，并监听变化。主题读 `q.reducedMotion` 即可。

### 2.2 工具：`HF.util`
`clamp(x,a,b)`、`lerp(a,b,t)`、`invLerp(a,b,x)`、`smoothstep(a,b,x)`、`TAU`、`PI`、`pad2(n)`、`fmt(n, d=0)`（千分位可选）、`nowSec()`、`rand01(seed)`? 另有 `HF.util.noise1(x)`（平滑一维噪声 [-1,1]）、`HF.util.ease(t)`。不要依赖未列出的 util，找不到就主题内自己实现。

## 3. 模拟状态 `HF.sim.state`（只读消费；字段必须始终存在）

```js
HF.sim.state = {
  t,                                  // 模拟经过秒数
  env: { hour, minute, minuteOfDay, dayIndex, timeLabel:'09:41', dateLabel:'12-15', weekday:'周二', diurnal }, // 每步更新；1 实际秒 = 2 模拟分钟，从 2026-12-15 09:41 周二开始
  location: { city:'长沙', province:'湖南', station:'长沙国家基准气候站', lat:28.23, lon:112.93, tz:'UTC+8' },
  current: {
    temp: 11.8, feels: 9.9, humidity: 68, pressure: 1008.4,
    wind: 3.4,          // m/s
    windDir: 185,       // 度，0=北 90=东
    gust: 7.2, rain: 0.6, precip24: 12.4, visibility: 9.2,
    aqi: 58, pm25: 31, uv: 3, cloud: 72, dew: 6.2
  },
  hourly: [ /* 24 项，从当前小时起 */ { h: 10, hour: '10:00', temp, rainProb, rain, wind, windDir, cond: '小雨' } ],
  daily:  [ /* 7 项 */ { day: '周三', date: '12-16', high, low, rainProb, wind, cond: '中雨', aqi } ],
  warnings: [ /* 1..4 项当前生效预警 */ { id, type: '暴雨', level: 'blue'|'yellow'|'orange'|'red', area: '长沙市', title: '暴雨橙色预警', issuedAt: '09:20', detail: '...' } ],
  cities: [ /* 10 项 */ { name: '长沙', temp, rain, wind, aqi, level: 'blue'|'yellow'|'orange'|'red'|'none', x, y } ], // x,y∈[0,1] 示意地图坐标
  typhoon: {
    active: true, name: '海葵', code: '2625', category: '台风级', pressure: 955, wind: 42,
    lon: 118.6, lat: 20.4, moveDir: 315, moveSpeed: 22,
    track:    [ /* ≥12 点：历史+当前 */ { lon, lat, t: -36, wind, pressure, level: 'TD'|'TS'|'STS'|'TY'|'STY'|'SuperTY' } ],
    forecast: [ /* ≥6 点 */ { lon, lat, h: 12, wind, pressure } ]
  },
  radar: { cells: [ /* 18 项 */ { id, x, y, r, intensity, vx, vy } ], reflectivity: 42, echoTop: 9.2, maxRain: 38.6 }, // x,y∈[0,1], r∈[0.02,0.12], intensity∈[0,1]
  lightning: [ /* 活动闪电 0..20 项 */ { id, x, y, age, strength } ], // age 秒递增，超 2.5s 移除
  satellites: [ /* 5 项 */ { name:'风云四号B', code:'FY-4B', type:'静止轨道', lon:105, alt:35786, status:'正常'|'降级'|'维护', latency:1.2, products:['红外云图','水汽','闪电'] } ],
  stations: [ /* 12 项 */ { id:'HN01', name:'长沙', type:'基准站'|'自动站'|'雷达站'|'探空站', status:'online'|'degraded'|'offline', signal:0..100, battery:0..100, temp, rain, wind, x, y } ],
  model: { name:'湘江气象大模型', version:'v3.2', status:'running', acc:0.92, latencyMs:38, tasks:128,
           layers: [ /* 8 项 */ { name:'L1 观测同化', load:0.62, acc:0.97 } ] },
  factory: { produced: 128, target: 200, yieldRate: 0.96,
             lines: [ /* 4 项 */ { name:'探空仪线', status:'running', oee:0.88, speed:1.0 } ],
             jobs:  [ /* 4 项 */ { id:'J-1201', name:'探空仪 批次 12', progress:0.4 } ] },
  ops: { ingestRate:1280, latencyMs:24, packetLoss:0.002, queueDepth:12, uptime:99.98,
         channels: [ /* 8 项 */ { name:'地面站', status:'ok'|'warn'|'down', rate:120, load:0.4 } ],
         logs: [ /* ≥30 条滚动 */ { t:'09:41:02', level:'info'|'warn'|'alert', text:'...' } ] },
  alerts: [ /* ≥30 条滚动事件流 */ { t:'09:41', level:'info'|'warn'|'alert', src:'雷达', text:'...' } ]
}
```

模拟行为要求（core 实现）：`HF.sim.step(dt)` 唯一推进入口且幂等安全（dt≤0.05）；`env` 时钟推进；`current` 平滑波动（温度按日变化+噪声，湿度/风速/降水联动）；`hourly` 逐小时更新（随 sim 时钟推进重算）；`radar.cells` 平流移动+强度衰减再生；`lightning` 生成/老化；`typhoon.track` 按移动方向缓慢推进（保持合理经纬度）；`warnings` 周期轮换（至少包含蓝/黄/橙/红四类在演示中循环可见）；`cities` 数值联动；`stations` 偶发状态抖动；`model/factory/ops` 指标平滑演化并追加 logs/alerts；全部用固定种子 PRNG，确保可复现（seeded mulberry32，步进用连续函数，不每帧 Math.random 跳变——可混入少量随机事件）。

## 4. 外壳（core.html）要求
- 结构：`<div id="hf-topbar">`（高约 52px，`pointer-events` 仅控件可点）+ `<div id="stage">`（固定全屏，内含 `#host-<id>` 10 个 div，默认除首主题外 `hidden`）+ `#hf-toast` + 信息面板抽屉。
- 顶栏：品牌「气象灾害监测预警中枢 / METEOROLOGICAL MESH CONSOLE」；主题切换条（10 个按钮，显示序号+中文名，激活态高亮，键盘 1-9,0/←→）；右侧：`● 模拟数据 SIMULATED` 徽标（琥珀，常显）、`FPS` 与 `Q<level>` 指示、实时时钟 HH:MM:SS、`数据边界`按钮（打开信息抽屉）、`全屏`按钮。
- 懒挂载：`THEMES` 数组 10 项 `{ id, name, en, tpl:'tpl-'+id, mount:'mountPaper' ... }`；首次切到才 `host.attachShadow({mode:'open'})` + clone template + 调 `window[mount](shadowRoot, host, api)`；已挂载直接显示。挂载失败 catch 后在该 host 内显示错误信息，其它主题不受影响。
- 切换优先级：加载时 `location.hash.slice(1)` 合法 → 用它；否则 `localStorage['hf.weather.theme']` 合法；否则默认 `'neural'`（默认主题以首屏冲击力为准，可改但需固定）。切换时写 localStorage 并 `history.replaceState/ location.hash` 同步 hash；监听 `hashchange`。
- 信息抽屉（`i` 或按钮）：顶部加粗声明「本页面所有气象数据均为本地模拟示例数据，非真实观测/预报」；全局数据接缝说明（`HF.sim.step(dt)`、`HF.sim.state` 字段、替换方法）；逐主题渲染 `THEME_DATA_NOTES`（title/vars/advance/replace/keys）；快捷键表；关闭按钮。Esc 关闭。
- 外壳 toast：`HF.toast(msg)` 底部居中，2.6s 自动消失，多条排队/堆叠。
- 全局暴露（供验证脚本）：`window.HF = { util, sim, createRuntime, toast, themeList, switchTheme, mountedIds(), activeThemeId, activeRuntime, mountedMeta }`；启动时设 `window.HF.ready = true`（DOMContentLoaded 后）。`HF.switchTheme(id)` 返回 Promise（同步即可）。
- 外壳自身也必须零外链、系统字体、暗色科幻风、不遮挡主题顶部 58px 以外内容。
- **默认主题建议 `neural`**（第一屏即 3D 星环冲击）；顺序：1 paper / 2 spider / 3 neural / 4 factory / 5 forge / 6 loom / 7 ion / 8 park / 9 hq / 0 ops。

## 5. 交付与自检
- 每个实现 agent 完成后：`node --check` 不适用于 HTML；用简单提取 `<script>` 内容 `new Function` 或 Playwright 验证无 SyntaxError（片段脚本可单测：包裹成 `(function(){ ... })()` 用 node --check）。
- 片段文件只写自己的 `_work/themes/<id>.html`，不得改其他 agent 文件。
- 完成后回报：文件路径、行数、使用的 sim 字段、交互说明、任何未决风险。
