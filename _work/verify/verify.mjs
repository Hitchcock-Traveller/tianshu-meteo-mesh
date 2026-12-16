import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const VERIFY_DIR = path.join(ROOT, '_work', 'verify');
const SHOTS_DIR = path.join(ROOT, '_work', 'shots');
const INDEX_PATH = path.join(ROOT, 'index.html');
const README_PATH = path.join(ROOT, 'README.md');
const LICENSE_PATH = path.join(ROOT, 'LICENSE');
const NOTICE_PATH = path.join(ROOT, 'NOTICE');
const FILE_URL = pathToFileURL(INDEX_PATH).href;
const IDS = ['paper', 'spider', 'neural', 'factory', 'forge', 'loom', 'ion', 'park', 'hq', 'ops'];
const CACHE_KEY = 'hf.weather.livecache.v2';
/* Seven runtime API hosts plus documentation/attribution hosts embedded in anchors. */
const WHITELIST = new Set([
  'api.open-meteo.com', 'air-quality-api.open-meteo.com',
  'www.nmc.cn', 'typhoon.nmc.cn',
  'api.rainviewer.com', 'tilecache.rainviewer.com',
  'gibs.earthdata.nasa.gov',
  'open-meteo.com', 'rainviewer.com', 'www.rainviewer.com', 'earthdata.nasa.gov',
]);
const roundMatch = process.argv.find((arg) => /^--round=\d+$/.test(arg));
const ROUND = Number(roundMatch ? roundMatch.split('=')[1] : process.env.HF_ROUND || 1);
const TITLES = {
  C1: 'network whitelist, file:// execution, and clean runtime',
  C2: 'ten registered templates and open Shadow DOM mounts',
  C3: 'lazy mount and idempotent theme switching',
  C4: 'native WebGL and non-blank 1920x1080 live rendering',
  C5: 'real-data schema, array bounds, and domain content',
  C6: 'single simulation seam and honest live-data declarations',
  C7: 'three-strike FPS degradation, toast, warmup, and cap',
  C8: 'host/document pause and bounded resume dt',
  C9: 'reduced motion flags with continuing clock advancement',
  C10: 'README/LICENSE/NOTICE and per-theme source notes',
  C11: 'hash/storage/keyboard and in-theme interactions',
  C12: 'live source health and independent Open-Meteo integrity',
  C13: 'offline demo and stale local-cache restoration',
  C14: 'manual refresh throttle, cache key, and request budget',
};
const html = fs.readFileSync(INDEX_PATH, 'utf8');
const themeSources = Object.fromEntries(IDS.map((id) => {
  const p = path.join(ROOT, '_work', 'themes', id + '.html');
  return [id, { path: p, text: fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '' }];
}));
fs.mkdirSync(SHOTS_DIR, { recursive: true });

const results = [];
const evidence = { themes: {}, screenshots: [], startedAt: new Date().toISOString(), round: ROUND, whitelist: [...WHITELIST].sort() };
const allErrors = [];
const allWarnings = [];
const allPageErrors = [];
const allRequests = [];
let browser;
let main;

function lineOf(text, needle) {
  const i = text.indexOf(needle);
  return i < 0 ? null : text.slice(0, i).split(/\r?\n/).length;
}
function matchesFor(text, re) {
  const out = [];
  const rx = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
  let m;
  while ((m = rx.exec(text)) && out.length < 30) {
    out.push({ match: m[0], line: text.slice(0, m.index).split(/\r?\n/).length });
    if (m[0] === '') rx.lastIndex++;
  }
  return out;
}
function instrument(page, label) {
  const t = { label, errors: [], warnings: [], pageErrors: [], requests: [] };
  page.on('console', (m) => {
    if (m.type() === 'error') {
      const entry = { page: label, kind: 'console.error', text: m.text() };
      t.errors.push(entry); allErrors.push(entry);
    } else if (m.type() === 'warning' || m.type() === 'warn') {
      const entry = { page: label, kind: 'console.warning', text: m.text() };
      t.warnings.push(entry); allWarnings.push(entry);
    }
  });
  page.on('pageerror', (e) => {
    const entry = { page: label, kind: 'pageerror', text: e.message };
    t.errors.push(entry); t.pageErrors.push(entry); allErrors.push(entry); allPageErrors.push(entry);
  });
  page.on('request', (r) => {
    if (!r.url().startsWith('file:')) {
      const entry = { page: label, url: r.url(), method: r.method() };
      t.requests.push(entry); allRequests.push(entry);
    }
  });
  return t;
}
async function makePage(label, reducedMotion = 'no-preference', contextOptions = {}) {
  const context = await browser.newContext({
    ...contextOptions,
    viewport: { width: 1920, height: 1080 },
    reducedMotion,
  });
  const page = await context.newPage();
  const telemetry = instrument(page, label);
  return { context, page, telemetry, label };
}
async function ready(page) {
  await page.waitForFunction(() => window.HF && window.HF.ready === true, null, { timeout: 15000 });
}
async function openFresh(id, label, reducedMotion = 'no-preference') {
  const p = await makePage(label, reducedMotion);
  await p.page.goto(FILE_URL + (id ? '#' + id : ''), { waitUntil: 'load' });
  await ready(p.page);
  return p;
}
async function getMain() {
  if (!main) {
    main = await makePage('main');
    await main.page.goto(FILE_URL, { waitUntil: 'load' });
    await ready(main.page);
  }
  return main;
}
async function waitLive(group, timeout = 45000) {
  await group.page.waitForFunction(() => {
    const m = window.HF && window.HF.sim.state.meta;
    return !!(window.HF.data && window.HF.data.firstSettled === true && m &&
      m.loading === false && m.mode === 'live' && m.origin === 'network');
  }, null, { timeout });
  return group.page.evaluate(() => window.HF.data.status());
}
async function switchTo(page, id) {
  await page.evaluate(async (themeId) => { await window.HF.switchTheme(themeId); }, id);
}
async function test(id, fn) {
  const started = Date.now();
  try {
    const detail = await fn();
    results.push({ id, title: TITLES[id], status: 'PASS', detail, durationMs: Date.now() - started });
  } catch (error) {
    results.push({
      id, title: TITLES[id], status: 'FAIL', detail: evidence[id.toLowerCase()] || null,
      error: error && error.message ? error.message : String(error),
      stack: error && error.stack ? error.stack : null,
      durationMs: Date.now() - started,
    });
  }
}
async function closeGroup(group) {
  if (group && group.context) await group.context.close();
}
function activeSnapshot() {
  const rt = window.HF.activeRuntime;
  return {
    active: window.HF.activeThemeId,
    mounted: window.HF.mountedIds(),
    stats: rt ? rt.getStats() : null,
    q: rt ? { ...rt.q } : null,
    levels: rt ? rt.levels.map((x) => ({ ...x })) : [],
  };
}

async function analyzeWithPIL(paths) {
  const probe = spawnSync('python', ['-c', 'from PIL import Image'], { encoding: 'utf8' });
  if (probe.status !== 0) return null;
  const code = `
import sys,json,os
from PIL import Image,ImageStat
out=[]
for p in sys.argv[1:]:
 im=Image.open(p).convert('RGB')
 w,h=im.size
 sm=im.resize((240,135))
 colors=sm.getcolors(maxcolors=32400)
 unique=len(colors) if colors is not None else 32400
 std=sum(ImageStat.Stat(sm).stddev)/3.0
 cw,ch=sm.size
 crop=sm.crop((cw//4,ch//4,cw*3//4,ch*3//4))
 centerStd=sum(ImageStat.Stat(crop).stddev)/3.0
 out.append({'path':p,'width':w,'height':h,'uniqueColors':unique,'stddev':round(std,4),'centerStddev':round(centerStd,4),'bytes':os.path.getsize(p),'method':'PIL'})
print(json.dumps(out))
`;
  const run = spawnSync('python', ['-c', code, ...paths], { encoding: 'utf8', maxBuffer: 8 * 1024 * 1024 });
  assert.equal(run.status, 0, 'PIL screenshot analysis failed: ' + run.stderr);
  return JSON.parse(run.stdout.trim());
}
async function analyzeWithBrowser(paths) {
  const group = await makePage('png-fallback');
  const out = [];
  try {
    for (const p of paths) {
      await group.page.goto(pathToFileURL(p).href);
      await group.page.waitForFunction(() => {
        const im = document.querySelector('img');
        return im && im.complete && im.naturalWidth > 0;
      });
      const stats = await group.page.evaluate(() => {
        const im = document.querySelector('img');
        const c = document.createElement('canvas');
        c.width = 240; c.height = 135;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(im, 0, 0, 240, 135);
        const d = ctx.getImageData(0, 0, 240, 135).data;
        const colors = new Set();
        let sum = 0, sum2 = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) {
          const v = (d[i] + d[i + 1] + d[i + 2]) / 3;
          sum += v; sum2 += v * v; n++;
          colors.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]);
        }
        const mean = sum / n;
        return { width: im.naturalWidth, height: im.naturalHeight, uniqueColors: colors.size,
          stddev: Math.sqrt(Math.max(0, sum2 / n - mean * mean)), centerStddev: null };
      });
      out.push({ ...stats, path: p, bytes: fs.statSync(p).size, method: 'Playwright-PNG-fallback' });
    }
  } finally { await closeGroup(group); }
  return out;
}
async function analyzeScreenshots(paths) {
  const analyzed = await analyzeWithPIL(paths);
  return analyzed || await analyzeWithBrowser(paths);
}

browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'],
});

await test('C1', async () => {
  const group = await getMain();
  const patterns = {
    scriptSrc: /<script[^>]+src=/gi,
    stylesheetLink: /<link[^>]+rel=["']?stylesheet/gi,
    importCss: /@import/gi,
    moduleImport: /\bimport\s+['"(]/g,
    threeLibrary: /three(\.min)?\.js|THREE\./g,
    echartsLibrary: /echarts/gi,
    evalCall: /\beval\s*\(/g,
  };
  const staticMatches = {};
  for (const [name, re] of Object.entries(patterns)) staticMatches[name] = matchesFor(html, re);
  const total = Object.values(staticMatches).reduce((n, a) => n + a.length, 0);
  const urlLiterals = Array.from(html.matchAll(/https?:\/\/[^\s<>"'`\\)]+/g), (m) => ({ url: m[0], line: html.slice(0, m.index).split(/\r?\n/).length }));
  const invalidStaticUrls = [];
  for (const entry of urlLiterals) {
    try {
      const u = new URL(entry.url);
      if (!WHITELIST.has(u.hostname)) invalidStaticUrls.push({ ...entry, host: u.hostname });
    } catch { invalidStaticUrls.push({ ...entry, error: 'invalid URL literal' }); }
  }
  evidence.c1 = {
    fileUrl: FILE_URL, currentUrl: group.page.url(), staticMatches, urlLiterals, invalidStaticUrls,
    staticHosts: [...new Set(urlLiterals.map((x) => { try { return new URL(x.url).hostname; } catch { return null; } }).filter(Boolean))].sort(),
    whitelist: [...WHITELIST].sort(),
  };
  assert.ok(group.page.url().startsWith('file:'), 'main page is not file://');
  assert.equal(total, 0, 'forbidden static patterns: ' + JSON.stringify(staticMatches));
  assert.deepEqual(invalidStaticUrls, [], 'non-whitelisted static URL hosts');
  assert.ok(urlLiterals.length > 0, 'no real-data URL literals found');
  return evidence.c1;
});

await test('C3', async () => {
  const group = await openFresh(null, 'C3');
  try {
    await group.page.evaluate(() => localStorage.clear());
    await group.page.goto(FILE_URL, { waitUntil: 'load' });
    await ready(group.page);
    const states = [await group.page.evaluate(activeSnapshot)];
    assert.equal(states[0].active, 'neural');
    assert.deepEqual(states[0].mounted, ['neural']);
    for (const id of ['paper', 'neural', 'paper']) {
      await switchTo(group.page, id);
      states.push(await group.page.evaluate(activeSnapshot));
    }
    assert.equal(states[1].active, 'paper');
    assert.deepEqual(states[1].mounted.slice().sort(), ['neural', 'paper']);
    assert.equal(states[2].mounted.length, 2, 'double mount after returning to neural');
    assert.equal(states[3].mounted.length, 2, 'double mount after returning to paper');
    evidence.c3 = states.map((s) => ({ active: s.active, mounted: s.mounted }));
    return evidence.c3;
  } finally { await closeGroup(group); }
});

await test('C4', async () => {
  const group = await getMain();
  evidence.c4LiveMeta = await waitLive(group);
  const webglIds = IDS.filter((id) => /getContext\(\s*['"]webgl/i.test(themeSources[id].text));
  evidence.c4Static = { webglIds };
  for (const id of IDS) {
    const warningStart = group.telemetry.warnings.length;
    await switchTo(group.page, id);
    await group.page.waitForTimeout(2800);
    let fpsWaitError = null;
    try {
      await group.page.waitForFunction(() => {
        const rt = window.HF.activeRuntime;
        const text = (document.getElementById('hf-fps') || {}).textContent || '';
        return !!(rt && rt.getStats().fps > 0 && /^[0-9]+$/.test(text));
      }, null, { timeout: 15000 });
    } catch (error) { fpsWaitError = error.message; }
    let parkWaitError = null;
    if (id === 'park') {
      try {
        await group.page.waitForFunction(() => {
          const sr = document.getElementById('host-park').shadowRoot;
          const notice = sr && sr.querySelector('.park-notice');
          const canvas = sr && sr.querySelector('.park-canvas');
          const gl = canvas && canvas.getContext('webgl');
          return !!(notice && notice.hidden && gl && !gl.isContextLost());
        }, null, { timeout: 10000 });
      } catch (error) { parkWaitError = error.message; }
    }
    const info = await group.page.evaluate((themeId) => {
      const meta = window.HF.mountedMeta[themeId];
      const host = document.getElementById('host-' + themeId);
      const sr = host && host.shadowRoot;
      const isVisible = (el) => {
        if (!el) return false;
        const cs = getComputedStyle(el), r = el.getBoundingClientRect();
        return !el.hidden && cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) !== 0 && r.width > 0 && r.height > 0;
      };
      const canvases = sr ? Array.from(sr.querySelectorAll('canvas')).map((c) => ({
        className: c.className, width: c.width, height: c.height,
        clientWidth: c.clientWidth, clientHeight: c.clientHeight,
        display: getComputedStyle(c).display, visibility: getComputedStyle(c).visibility, visible: isVisible(c),
      })) : [];
      const ionNotice = sr ? sr.querySelector('.ion-notice') : null;
      const hqNote = sr ? sr.querySelector('[data-fallback-note]') : null;
      const hqFallback = sr ? sr.querySelector('.hq-fallback') : null;
      const hqGl = sr ? sr.querySelector('.hq-gl') : null;
      const parkNotice = sr ? sr.querySelector('.park-notice') : null;
      const parkCanvas = sr ? sr.querySelector('.park-canvas') : null;
      const parkGl = themeId === 'park' && parkCanvas ? parkCanvas.getContext('webgl') : null;
      const rt = window.HF.activeRuntime;
      return {
        id: themeId, meta: { ...meta }, shadowOpen: !!sr && sr.mode === 'open',
        active: window.HF.activeThemeId, canvases, textLength: sr ? sr.textContent.length : 0,
        stats: rt ? rt.getStats() : null,
        shellFpsText: (document.getElementById('hf-fps') || {}).textContent || '',
        visibleCanvasCount: canvases.filter((c) => c.visible).length,
        forgeCanvasVisible: themeId === 'forge' ? canvases.some((c) => c.visible) : null,
        ionFallbackBannerPresent: !!ionNotice,
        ionFallbackBannerVisible: themeId === 'ion' ? !!(ionNotice && isVisible(ionNotice) && ionNotice.textContent.includes('WebGL 不可用')) : null,
        hq: themeId === 'hq' ? {
          notePresent: !!hqNote, noteHidden: !!(hqNote && hqNote.hidden),
          noteVisible: isVisible(hqNote),
          fallbackDisplay: hqFallback ? getComputedStyle(hqFallback).display : null,
          glDisplay: hqGl ? getComputedStyle(hqGl).display : null,
          glVisible: isVisible(hqGl),
        } : null,
        park: themeId === 'park' ? {
          noticeHidden: !!(parkNotice && parkNotice.hidden), noticeVisible: isVisible(parkNotice),
          canvasVisible: isVisible(parkCanvas), webglActive: !!parkGl,
          contextLost: parkGl ? parkGl.isContextLost() : null,
        } : null,
        q: rt ? { level: rt.q.level, dpr: rt.q.dpr, reducedMotion: rt.q.reducedMotion, motion: rt.q.motion } : null,
      };
    }, id);
    const shot = path.join(SHOTS_DIR, id + '.png');
    await group.page.screenshot({ path: shot });
    info.screenshot = shot;
    info.bytes = fs.statSync(shot).size;
    info.fpsWaitError = fpsWaitError;
    info.parkWaitError = parkWaitError;
    info.consoleWarnings = group.telemetry.warnings.slice(warningStart);
    info.contextLostWarnings = info.consoleWarnings.filter((w) => /webglcontextlost|webgl\s*context\s*lost/i.test(w.text));
    evidence.themes[id] = info;
  }
  const analyzed = await analyzeScreenshots(IDS.map((id) => path.join(SHOTS_DIR, id + '.png')));
  evidence.screenshots = analyzed;
  for (const s of analyzed) {
    const id = path.basename(s.path, '.png');
    evidence.themes[id].pixels = s;
    assert.equal(s.width, 1920, id + ' screenshot width');
    assert.equal(s.height, 1080, id + ' screenshot height');
    assert.ok(s.stddev > 5 || s.uniqueColors > 50,
      id + ' appears blank: ' + JSON.stringify(s));
    if (id === 'forge') assert.ok(s.centerStddev > 1, 'forge center is blank: ' + JSON.stringify(s));
    if (s.method !== 'PIL') assert.ok(s.bytes > 30000, id + ' fallback file size <=30000');
  }
  assert.ok(webglIds.length >= 5, 'fewer than five native WebGL themes: ' + webglIds.join(','));
  for (const id of IDS) {
    const info = evidence.themes[id];
    assert.equal(info.active, id);
    assert.equal(info.meta.mounted, true, id + ' not mounted');
    assert.equal(info.meta.ok, true, id + ' mount error: ' + info.meta.error);
    assert.ok(info.stats && info.stats.fps > 0, id + ' has no completed FPS sample after 2800ms');
    assert.ok(/^[0-9]+$/.test(info.shellFpsText), id + ' shell FPS readout is not measured: ' + info.shellFpsText);
    assert.equal(info.contextLostWarnings.length, 0, id + ' emitted WebGL context-lost warnings');
    assert.ok(info.canvases.length > 0, id + ' has no canvas');
    for (const c of info.canvases) assert.ok(c.width > 0 && c.height > 0, id + ' zero-sized canvas');
    if (id === 'forge') assert.ok(info.forgeCanvasVisible, 'forge WebGL canvas is not visible');
    if (id === 'ion') {
      assert.ok(info.visibleCanvasCount > 0, 'ion has no visible canvas');
      assert.equal(info.ionFallbackBannerVisible, false, 'ion WebGL fallback banner is visible');
      assert.equal(info.contextLostWarnings.length, 0,
        'ion emitted WebGL context-lost warnings: ' + JSON.stringify(info.contextLostWarnings));
    }
    if (id === 'park') {
      assert.equal(info.parkWaitError, null, 'park WebGL initialization wait failed: ' + JSON.stringify(info.park));
      assert.equal(info.park.noticeHidden, true, 'park .park-notice is not hidden');
      assert.equal(info.park.noticeVisible, false, 'park WebGL fallback notice is visible');
      assert.ok(info.park.canvasVisible, 'park canvas is not visible');
      assert.ok(info.park.webglActive && info.park.contextLost === false, 'park WebGL context is not active');
    }
    if (id === 'hq') {
      assert.equal(info.hq.notePresent, true, 'hq fallback note is missing');
      assert.equal(info.hq.noteHidden, true, 'hq [data-fallback-note] is not hidden');
      assert.equal(info.hq.noteVisible, false, 'hq fallback note is visible');
      assert.equal(info.hq.fallbackDisplay, 'none', 'hq .hq-fallback display is not none');
      assert.notEqual(info.hq.glDisplay, 'none', 'hq .hq-gl display is none');
      assert.ok(info.hq.glVisible, 'hq .hq-gl is not visible');
    }
  }
  return { static: evidence.c4Static, screenshots: evidence.screenshots };
});

await test('C2', async () => {
  const group = await getMain();
  const templateIds = Array.from(html.matchAll(/<template\s+id=["']tpl-([a-z0-9-]+)["']/gi), (m) => m[1]);
  const runtime = await group.page.evaluate(() => ({
    list: window.HF.themeList.map((t) => ({ ...t })),
    meta: Object.fromEntries(Object.entries(window.HF.mountedMeta).map(([id, m]) => [id, { ...m }])),
    hosts: window.HF.themeList.map((t) => {
      const host = document.getElementById('host-' + t.id);
      return { id: t.id, exists: !!host, shadowOpen: !!(host && host.shadowRoot), mode: host && host.shadowRoot ? host.shadowRoot.mode : null,
        mountFunction: typeof window[t.mount] };
    }),
  }));
  evidence.c2 = { templateIds, runtime };
  assert.equal(templateIds.length, 10);
  assert.deepEqual(templateIds, IDS);
  assert.equal(runtime.list.length, 10);
  assert.deepEqual(runtime.list.map((t) => t.id), IDS);
  for (const t of runtime.list) {
    const m = runtime.meta[t.id], h = runtime.hosts.find((x) => x.id === t.id);
    assert.ok(m && m.tpl && m.mount, t.id + ' missing tpl/mount metadata');
    assert.equal(m.tpl, 'tpl-' + t.id);
    assert.ok(h.exists && h.shadowOpen && h.mode === 'open', t.id + ' lacks open shadowRoot');
    assert.equal(h.mountFunction, 'function', t.id + ' mount function missing');
  }
  return evidence.c2;
});

await test('C5', async () => {
  const group = await getMain();
  const data = await group.page.evaluate(() => {
    const s = window.HF.sim.state;
    const numericCurrentFields = [
      'temp', 'feels', 'humidity', 'pressure', 'wind', 'windDir', 'gust', 'rain', 'precip24',
      'visibility', 'aqi', 'pm25', 'uv', 'cloud', 'dew',
      'pm10', 'o3', 'no2', 'so2', 'co', 'weatherCode', 'windLevel', 'uvLevel',
      'tempChange24h', 'pressureChange3h',
    ];
    const textCurrentFields = ['weatherText', 'windDirText', 'sunrise', 'sunset'];
    const textByTheme = {};
    for (const t of window.HF.themeList) {
      const host = document.getElementById('host-' + t.id);
      textByTheme[t.id] = host && host.shadowRoot ? host.shadowRoot.textContent : '';
    }
    return {
      lengths: { cities: s.cities.length, stations: s.stations.length, hourly: s.hourly.length, daily: s.daily.length,
        typhoonTrack: s.typhoon.track.length, typhoonForecast: s.typhoon.forecast.length, radarCells: s.radar.cells.length,
        satellites: s.satellites.length, modelLayers: s.model.layers.length, factoryLines: s.factory.lines.length,
        factoryJobs: s.factory.jobs.length, opsChannels: s.ops.channels.length, opsLogs: s.ops.logs.length,
        alerts: s.alerts.length, warnings: s.warnings.length, lightning: s.lightning.length },
      warningsTotal: s.warningsTotal,
      current: { ...s.current }, numericCurrentFields, textCurrentFields,
      cityValues: s.cities.map((c) => ({ name: c.name, temp: c.temp, aqi: c.aqi })),
      stationValues: s.stations.map((st) => ({ id: st.id, temp: st.temp, status: st.status })),
      satelliteStates: s.satellites.map((sat) => ({ code: sat.code, status: sat.status })),
      textByTheme,
    };
  });
  const text = Object.values(data.textByTheme).join('\n');
  const terms = ['温度', '湿度', '气压', '风速', '降水', '能见度', 'AQI', '预警', '台风', '卫星', '数据完整度'];
  const alternatives = { lightning: ['雷电', '未接入'], radar: ['雷达', '降水回波'] };
  const termPresence = Object.fromEntries(terms.map((t) => [t, text.includes(t)]));
  const alternativePresence = Object.fromEntries(Object.entries(alternatives).map(([k, values]) => [k, Object.fromEntries(values.map((v) => [v, text.includes(v)]))]));
  const extras = ['小时', '7日', '七日', '7天', '七天', '体感', '风向', '阵风', 'PM2.5', 'UV', '云量', '露点', '事件流'];
  const extraPresence = Object.fromEntries(extras.map((t) => [t, text.includes(t)]));
  evidence.c5 = { ...data, textByTheme: Object.fromEntries(Object.entries(data.textByTheme).map(([k, v]) => [k, v.length])), termPresence, alternativePresence, extraPresence };
  const expected = { cities: 10, stations: 12, hourly: 24, daily: 7, satellites: 5,
    modelLayers: 8, factoryLines: 4, factoryJobs: 4, opsChannels: 8 };
  for (const [k, n] of Object.entries(expected)) assert.equal(data.lengths[k], n, 'state.' + k);
  assert.ok(data.lengths.warnings >= 0 && data.lengths.warnings <= 4, 'warnings must contain 0..4 displayed items');
  assert.ok(Number.isInteger(data.warningsTotal) && data.warningsTotal >= data.lengths.warnings, 'warningsTotal must cover displayed warnings');
  assert.ok(Array.isArray(data.satelliteStates) && data.satelliteStates[0].code === 'HIMAWARI-9');
  assert.equal(data.satelliteStates.filter((sat) => sat.code !== 'HIMAWARI-9' && sat.status === '未接入').length, 4);
  assert.ok(data.lengths.radarCells >= 0 && data.lengths.radarCells <= 16, 'radar.cells must contain 0..16 grid cells');
  assert.equal(data.lengths.lightning, 0, 'live lightning must remain an honest empty array');
  assert.ok(data.lengths.typhoonTrack >= 0 && data.lengths.typhoonForecast >= 0);
  assert.ok(data.lengths.opsLogs >= 0 && data.lengths.alerts >= 0);
  for (const k of data.numericCurrentFields) assert.ok(Number.isFinite(data.current[k]), 'current.' + k + ' must be a non-null finite number');
  for (const k of data.textCurrentFields) assert.ok(typeof data.current[k] === 'string' && data.current[k].length > 0, 'current.' + k + ' missing');
  for (const city of data.cityValues) {
    assert.ok(Number.isFinite(city.temp), city.name + ' temp missing');
    assert.ok(Number.isFinite(city.aqi), city.name + ' aqi missing');
  }
  for (const station of data.stationValues) {
    assert.ok(Number.isFinite(station.temp), station.id + ' temp missing');
    assert.ok(typeof station.status === 'string' && station.status.length > 0, station.id + ' status missing');
  }
  for (const [t, present] of Object.entries(termPresence)) assert.ok(present, 'domain term absent from theme text: ' + t);
  for (const [k, values] of Object.entries(alternativePresence)) assert.ok(Object.values(values).some(Boolean), 'domain alternative absent: ' + k);
  assert.ok(extraPresence['小时'], 'hourly label absent');
  assert.ok(extraPresence['7日'] || extraPresence['七日'] || extraPresence['7天'] || extraPresence['七天'], '7-day label absent');
  return evidence.c5;
});

await test('C6', async () => {
  const group = await getMain();
  const before = await group.page.evaluate(() => ({ temp: window.HF.sim.state.current.temp, t: window.HF.sim.state.t }));
  const advanceStarted = Date.now();
  await group.page.waitForTimeout(300);
  try {
    await group.page.waitForFunction((t0) => window.HF.sim.state.t > t0, before.t, { timeout: 2000 });
  } catch (error) {
    const diagnostic = await group.page.evaluate(() => ({
      active: window.HF.activeThemeId, documentHidden: document.hidden,
      stats: window.HF.activeRuntime ? window.HF.activeRuntime.getStats() : null,
      temp: window.HF.sim.state.current.temp, t: window.HF.sim.state.t,
    }));
    throw new Error('live HF.sim.step did not advance state.t within 2300ms: ' + JSON.stringify(diagnostic));
  }
  const after = await group.page.evaluate(() => ({ temp: window.HF.sim.state.current.temp, t: window.HF.sim.state.t }));
  const advanceWaitMs = Date.now() - advanceStarted;
  assert.equal(after.temp, before.temp, 'live HF.sim.step mutated current.temp');
  assert.ok(after.t > before.t, 'live HF.sim.step did not advance state.t');
  const badge = await group.page.evaluate(() => {
    const top = document.getElementById('hf-topbar');
    const el = document.getElementById('hf-badge');
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return { topbarText: top.textContent, badgeText: el.textContent, visible: r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' };
  });
  assert.ok(badge.badgeText.includes('真实数据'), 'live badge does not declare 真实数据');
  assert.ok(!badge.badgeText.includes('模拟数据'), 'live badge still declares simulated data');
  assert.ok(badge.visible, 'live-data badge not visible');
  assert.equal(await group.page.evaluate(() => typeof window.HF.sim.step), 'function');
  assert.ok(html.includes('sim.step(dt * simScale'), 'core does not route runtime through HF.sim.step');
  await group.page.keyboard.press('i');
  await group.page.waitForTimeout(100);
  const info = await group.page.evaluate(() => {
    const drawer = document.getElementById('hf-info');
    const notes = window.THEME_DATA_NOTES || {};
    const attr = document.getElementById('hf-attr');
    return {
      visible: !drawer.hidden, text: drawer.textContent, noteCount: drawer.querySelectorAll('.hf-note').length,
      titles: window.HF.themeList.map((t) => notes[t.id] && notes[t.id].title).filter(Boolean),
      attrExists: !!attr, attrLinks: attr ? Array.from(attr.querySelectorAll('a')).map((a) => a.href) : [],
      refreshExists: !!document.getElementById('hf-refresh'),
      lightningUnavailable: window.HF.sim.state.meta.unavailable.lightning,
    };
  });
  assert.ok(info.visible, 'info drawer did not open with i');
  for (const term of ['数据来源', 'Open-Meteo', 'CC BY 4.0', 'RainViewer', 'NASA', '中央气象台', '不得用于', '非官方']) {
    assert.ok(info.text.includes(term), 'info drawer lacks declaration: ' + term);
  }
  const missingTitles = info.titles.filter((t) => !info.text.includes(t));
  assert.equal(info.noteCount, 10, 'info drawer does not contain ten theme notes');
  assert.equal(info.titles.length, 10, 'fewer than ten THEME_DATA_NOTES titles registered');
  assert.deepEqual(missingTitles, [], 'info drawer missing note titles');
  assert.ok(info.attrExists && info.refreshExists, 'attribution bar or refresh button missing');
  for (const domain of ['open-meteo.com', 'rainviewer.com', 'earthdata.nasa.gov', 'nmc.cn']) {
    assert.ok(info.attrLinks.some((href) => { try { return new URL(href).hostname.endsWith(domain); } catch { return false; } }), 'attribution link missing: ' + domain);
  }
  assert.ok(info.lightningUnavailable.includes('未接入'), 'lightning limitation not declared');
  evidence.c6 = { badge, liveStep: { before, after, advanceWaitMs }, info: { visible: info.visible, noteCount: info.noteCount, titles: info.titles, textLength: info.text.length, attrLinks: info.attrLinks, lightningUnavailable: info.lightningUnavailable } };
  await group.page.keyboard.press('Escape');
  return evidence.c6;
});

await test('C7', async () => {
  const closedCachedMain = !!main;
  if (main) { await closeGroup(main); main = null; }
  const records = [];
  evidence.c7 = { records, closedCachedMain };
  for (const id of IDS) {
    const group = await openFresh(id, 'C7-' + id);
    try {
      const initial = await group.page.evaluate(activeSnapshot);
      assert.equal(initial.stats.level, 0, id + ' initial level is not zero');
      await group.page.waitForTimeout(800);
      const warmup = await group.page.evaluate(activeSnapshot);
      assert.equal(warmup.stats.level, 0, id + ' degraded during 800ms warmup');
      const sequence = await group.page.evaluate(() => {
        const rt = window.HF.activeRuntime;
        const out = [];
        for (const fps of [20, 20, 20, 60]) {
          const returned = rt.forceFps(fps);
          out.push({ fps, returned, level: rt.level, dpr: rt.q.dpr,
            toast: document.getElementById('hf-toast').textContent });
        }
        return { out, levels: rt.levels.map((x) => ({ ...x })) };
      });
      assert.equal(sequence.out[0].level, 0, id + ' first low FPS sample degraded');
      assert.equal(sequence.out[1].level, 0, id + ' second low FPS sample degraded');
      assert.equal(sequence.out[2].level, 1, id + ' third low FPS sample did not reach level 1');
      assert.ok(Math.abs(sequence.out[2].dpr - 0.75) < 1e-9, id + ' level-1 dpr is not 0.75');
      const expectedLabel = sequence.levels[1].label || '';
      assert.ok(sequence.out[2].toast.length > 0, id + ' downgrade toast empty');
      if (expectedLabel) assert.ok(sequence.out[2].toast.includes(expectedLabel), id + ' toast lacks level label: ' + expectedLabel);
      assert.equal(sequence.out[3].level, 1, id + ' FPS=60 caused a further level increase');
      const cap = await group.page.evaluate(() => {
        const rt = window.HF.activeRuntime;
        let calls = 0;
        while (rt.level < rt.levels.length - 1 && calls < 40) { rt.forceFps(20); calls++; }
        const reached = rt.level;
        for (let i = 0; i < 3; i++) rt.forceFps(20);
        return { calls, reached, afterExtra: rt.level, max: rt.levels.length - 1, q: { ...rt.q } };
      });
      assert.equal(cap.reached, cap.max, id + ' did not reach max level');
      assert.equal(cap.afterExtra, cap.max, id + ' exceeded max level');
      records.push({ id, initial: initial.stats, warmup: warmup.stats, sequence: sequence.out, levelCount: sequence.levels.length, cap });
    } finally { await closeGroup(group); }
  }
  const resetGroup = await openFresh('paper', 'C7-reset');
  let resetSequence;
  try {
    resetSequence = await resetGroup.page.evaluate(() => {
      const rt = window.HF.activeRuntime;
      return [20, 20, 60, 20, 20, 20].map((fps) => {
        const returned = rt.forceFps(fps);
        return { fps, returned, level: rt.level, lowStreakResetObserved: fps >= 30 };
      });
    });
    evidence.c7.resetSequence = resetSequence;
    assert.deepEqual(resetSequence.map((s) => s.level), [0, 0, 0, 0, 0, 1],
      'FPS>=30 did not reset the low-FPS streak: ' + JSON.stringify(resetSequence));
  } finally { await closeGroup(resetGroup); }

  const majGroup = await openFresh('paper', 'C7-MAJ-1');
  let maj1;
  try {
    await majGroup.page.waitForTimeout(2800);
    await majGroup.page.waitForFunction(() => {
      const rt = window.HF.activeRuntime;
      return !!(rt && rt.getStats().fps > 0);
    }, null, { timeout: 15000 });
    const before = await majGroup.page.evaluate(async () => {
      window.__paperRt = window.HF.activeRuntime;
      const stats = window.__paperRt.getStats();
      await window.HF.switchTheme('spider');
      return stats;
    });
    maj1 = { before };
    evidence.c7.maj1 = maj1;
    assert.ok(before.fps > 0, 'MAJ-1 setup did not reach a completed FPS window');
    assert.equal(before.level, 0, 'MAJ-1 setup level is not zero');
    await majGroup.page.waitForTimeout(2600);
    const hidden = await majGroup.page.evaluate(() => window.__paperRt.getStats());
    Object.assign(maj1, { hidden });
    assert.equal(hidden.frames, before.frames, 'MAJ-1 paper frames advanced while hidden: ' + JSON.stringify(maj1));

    await switchTo(majGroup.page, 'paper');
    const started = Date.now();
    const trace = [];
    while (trace.length === 0 || Date.now() - started < 6000) {
      const sample = await majGroup.page.evaluate(() => ({ ...window.__paperRt.getStats() }));
      trace.push({ t_ms: Date.now() - started, ...sample });
      if (Date.now() - started >= 6000) break;
      await majGroup.page.waitForTimeout(100);
    }
    const earlyLowSamples = trace.filter((s) => s.fps > 0 && s.fps < 30);
    const freshSamples = trace.filter((s) => s.t_ms >= 2500 && s.visible && s.frames > before.frames && s.fps >= 30);
    Object.assign(maj1, { trace, earlyLowSamples, freshSamples });
    assert.ok(trace.length > 0 && trace[0].lastDt <= 0.051,
      'MAJ-1 first return sample has unbounded lastDt: ' + JSON.stringify(trace[0] || null));
    assert.deepEqual(earlyLowSamples, [],
      'MAJ-1 stale hidden-window FPS produced a low sample somewhere in the 6000ms trace: ' + JSON.stringify(earlyLowSamples));
    assert.ok(trace.every((s) => s.level === 0),
      'MAJ-1 hidden-window regression changed quality level: ' + JSON.stringify(trace));
    assert.ok(freshSamples.length > 0,
      'MAJ-1 no fresh post-warmup FPS>=30 sample within 6000ms: ' + JSON.stringify(trace));
  } finally { await closeGroup(majGroup); }
  return evidence.c7;
});

await test('C8', async () => {
  const c8 = { staticDualPause: html.includes('host.hidden || document.hidden') };
  evidence.c8 = c8;
  assert.ok(c8.staticDualPause, 'static dual pause predicate missing');
  const group = await openFresh('paper', 'C8');
  const readPaper = () => group.page.evaluate(() => ({
    ...window.__verifyPaperRt.getStats(), documentHidden: document.hidden,
  }));
  const pollResume = async (baselineFrames) => {
    const started = Date.now();
    let current = await readPaper();
    const timeline = [{ elapsedMs: 0, ...current }];
    while (current.frames <= baselineFrames && Date.now() - started < 2000) {
      await group.page.waitForTimeout(100);
      current = await readPaper();
      timeline.push({ elapsedMs: Date.now() - started, ...current });
    }
    return { current, timeline, elapsedMs: Date.now() - started };
  };
  try {
    await group.page.waitForTimeout(500);
    const before = await group.page.evaluate(async () => {
      window.__verifyPaperRt = window.HF.activeRuntime;
      const stats = window.__verifyPaperRt.getStats();
      await window.HF.switchTheme('neural');
      return stats;
    });
    await group.page.waitForTimeout(900);
    const hiddenHost = await group.page.evaluate(() => window.__verifyPaperRt.getStats());
    Object.assign(c8, { before, hiddenHost });
    assert.equal(hiddenHost.frames, before.frames, 'paper frames advanced while host hidden: ' + JSON.stringify(c8));

    await switchTo(group.page, 'paper');
    const hostPoll = await pollResume(hiddenHost.frames);
    const resumedHost = hostPoll.current;
    Object.assign(c8, { resumedHost, hostResumeTimeline: hostPoll.timeline, hostResumeElapsedMs: hostPoll.elapsedMs });
    assert.ok(resumedHost.frames > hiddenHost.frames,
      'frames did not resume within 2000ms after host restore: ' + JSON.stringify({ hiddenHost, timeline: hostPoll.timeline }));
    assert.ok(resumedHost.lastDt <= 0.051, 'host resume lastDt >0.051: ' + JSON.stringify(resumedHost));

    const hiddenSetup = await group.page.evaluate(() => {
      const rt = window.__verifyPaperRt;
      const own = Object.getOwnPropertyDescriptor(document, 'hidden');
      window.__verifyHiddenOwn = own;
      try {
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      } catch (e) { return { overrideOk: false, error: String(e) }; }
      return { overrideOk: document.hidden === true, frames: rt.getStats().frames, simT: window.HF.sim.state.t,
        lastDt: rt.getStats().lastDt };
    });
    c8.hiddenSetup = hiddenSetup;
    assert.ok(hiddenSetup.overrideOk, 'could not override document.hidden: ' + JSON.stringify(hiddenSetup));
    await group.page.waitForTimeout(700);
    const hiddenDoc = await group.page.evaluate(() => ({ frames: window.__verifyPaperRt.getStats().frames, simT: window.HF.sim.state.t }));
    c8.hiddenDoc = hiddenDoc;
    assert.equal(hiddenDoc.frames, hiddenSetup.frames, 'frames advanced while document.hidden=true: ' + JSON.stringify(c8));
    assert.equal(hiddenDoc.simT, hiddenSetup.simT, 'sim.t advanced while document.hidden=true: ' + JSON.stringify(c8));

    const restored = await group.page.evaluate(() => {
      const own = window.__verifyHiddenOwn;
      if (own) Object.defineProperty(document, 'hidden', own);
      else delete document.hidden;
      return { hidden: document.hidden, frames: window.__verifyPaperRt.getStats().frames };
    });
    c8.restored = restored;
    assert.equal(restored.hidden, false, 'document.hidden was not restored: ' + JSON.stringify(restored));

    const documentPoll = await pollResume(restored.frames);
    const resumedDoc = documentPoll.current;
    Object.assign(c8, { resumedDoc, resumedDocTimeline: documentPoll.timeline, documentResumeElapsedMs: documentPoll.elapsedMs });
    assert.ok(resumedDoc.frames > restored.frames,
      'frames did not resume within 2000ms after document restore: ' + JSON.stringify({ restored, timeline: documentPoll.timeline }));
    assert.ok(resumedDoc.lastDt <= 0.051, 'document resume lastDt >0.051: ' + JSON.stringify(resumedDoc));
    return c8;
  } finally { await closeGroup(group); }
});

await test('C9', async () => {
  const motionStaticIds = IDS.filter((id) => /\bq\s*\.\s*(?:motion|reducedMotion)\b/.test(themeSources[id].text));
  evidence.c9 = { motionStaticIds };
  assert.deepEqual(motionStaticIds, IDS, 'themes missing static q.motion/q.reducedMotion reference');
  const group = await openFresh(null, 'C9', 'reduce');
  try {
    assert.equal(await group.page.evaluate(() => window.HF.reducedMotion), true);
    const themes = [];
    for (const id of IDS) {
      await switchTo(group.page, id);
      await group.page.waitForTimeout(500);
      const s = await group.page.evaluate(activeSnapshot);
      assert.ok(s.q && s.q.reducedMotion === true, id + ' q.reducedMotion is not true');
      assert.ok(Math.abs(s.q.motion - 0.35) < 1e-9, id + ' q.motion is not 0.35');
      themes.push({ id, stats: s.stats, q: s.q });
    }
    const t0 = await group.page.evaluate(() => window.HF.sim.state.t);
    await group.page.waitForTimeout(600);
    const t1 = await group.page.evaluate(() => window.HF.sim.state.t);
    assert.ok(t1 > t0, 'simulation did not advance under reduced motion');
    assert.equal(group.telemetry.errors.length, 0, 'reduced-motion run emitted errors: ' + JSON.stringify(group.telemetry.errors));
    Object.assign(evidence.c9, { reducedMotion: true, themes, simT0: t0, simT1: t1, errors: group.telemetry.errors });
    return evidence.c9;
  } finally { await closeGroup(group); }
});

await test('C11', async () => {
  const shell = {};
  /* A new incognito context has empty localStorage. A separate page is essential:
     navigating only from #neural to #hq would be a same-document hash change. */
  const hashGroup = await openFresh('hq', 'C11-hash');
  try {
    shell.hashFreshContext = true;
    shell.hash = await hashGroup.page.evaluate(activeSnapshot);
    assert.equal(shell.hash.active, 'hq');
    assert.deepEqual(shell.hash.mounted, ['hq']);
  } finally { await closeGroup(hashGroup); }

  const group = await makePage('C11-shell');
  try {
    await group.page.goto(FILE_URL, { waitUntil: 'load' });
    await ready(group.page);
    await group.page.evaluate(() => localStorage.clear());
    await switchTo(group.page, 'ops');
    shell.storageWritten = await group.page.evaluate(() => localStorage.getItem('hf.weather.theme'));
    assert.equal(shell.storageWritten, 'ops');
    /* Reopen the no-hash URL in a new page of the same context. This proves the
       stored preference path without letting the #ops hash take priority. */
    await group.page.close();
    group.page = await group.context.newPage();
    group.telemetry = instrument(group.page, 'C11-storage-reload');
    await group.page.goto(FILE_URL, { waitUntil: 'load' });
    await ready(group.page);
    shell.storageLoad = await group.page.evaluate(activeSnapshot);
    assert.equal(shell.storageLoad.active, 'ops', 'no-hash fresh page did not use stored ops');
    const keyStates = [];
    for (const [key, expected] of [['3', 'neural'], ['0', 'ops'], ['ArrowLeft', 'hq']]) {
      await group.page.keyboard.press(key);
      await group.page.waitForFunction((id) => window.HF.activeThemeId === id, expected);
      keyStates.push({ key, active: await group.page.evaluate(() => window.HF.activeThemeId) });
    }
    await group.page.keyboard.press('i');
    shell.infoOpened = await group.page.evaluate(() => !document.getElementById('hf-info').hidden);
    assert.ok(shell.infoOpened);
    await group.page.keyboard.press('Escape');
    shell.infoClosed = await group.page.evaluate(() => document.getElementById('hf-info').hidden);
    assert.ok(shell.infoClosed);
    const errorsBeforeF = group.telemetry.pageErrors.length;
    await group.page.keyboard.press('f');
    await group.page.waitForTimeout(100);
    shell.fullscreen = { pageErrorsBefore: errorsBeforeF, pageErrorsAfter: group.telemetry.pageErrors.length,
      active: await group.page.evaluate(() => !!document.fullscreenElement) };
    assert.equal(group.telemetry.pageErrors.length, errorsBeforeF, 'f key caused pageerror');
    await group.page.keyboard.press('f');
    shell.keyStates = keyStates;
  } finally { await closeGroup(group); }

  const mainGroup = await getMain();
  const interactions = [];
  for (const id of IDS) {
    await switchTo(mainGroup.page, id);
    await mainGroup.page.waitForTimeout(80);
    const beforeErrors = mainGroup.telemetry.pageErrors.length;
    const target = await mainGroup.page.evaluate((themeId) => {
      const host = document.getElementById('host-' + themeId), sr = host.shadowRoot;
      const buttons = Array.from(sr.querySelectorAll('button'));
      const candidates = [...buttons, ...Array.from(sr.querySelectorAll('[role="button"],.n-layer,canvas'))];
      const el = candidates.find((x) => {
        const r = x.getBoundingClientRect();
        return r.width > 4 && r.height > 4 && r.bottom > 0 && r.right > 0 && r.left < innerWidth && r.top < innerHeight;
      });
      if (!el) return { buttonCount: buttons.length, noteKeys: (window.THEME_DATA_NOTES[themeId] || {}).keys || '', found: false };
      const r = el.getBoundingClientRect();
      return { buttonCount: buttons.length, noteKeys: (window.THEME_DATA_NOTES[themeId] || {}).keys || '', found: true,
        tag: el.tagName, className: String(el.className || ''), text: (el.textContent || '').trim().slice(0, 80),
        x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }, id);
    const source = themeSources[id].text;
    const staticInteraction = /addEventListener\(\s*['"](?:click|pointerdown|pointermove|mousemove|wheel)|onKey\s*\(/.test(source);
    assert.ok(staticInteraction || target.noteKeys, id + ' has no evidence of self interaction');
    assert.ok(target.found, id + ' has no clickable in-theme target');
    await mainGroup.page.mouse.click(target.x, target.y);
    await mainGroup.page.waitForTimeout(60);
    const afterErrors = mainGroup.telemetry.pageErrors.length;
    assert.equal(afterErrors, beforeErrors, id + ' in-theme click caused pageerror');
    interactions.push({ id, ...target, staticInteraction, pageErrorsBefore: beforeErrors, pageErrorsAfter: afterErrors });
  }
  evidence.c11 = { shell, interactions };
  return evidence.c11;
});

function inspectDocumentation() {
  const readmeExists = fs.existsSync(README_PATH);
  const licenseExists = fs.existsSync(LICENSE_PATH);
  const noticeExists = fs.existsSync(NOTICE_PATH);
  const text = readmeExists ? fs.readFileSync(README_PATH, 'utf8') : '';
  const license = licenseExists ? fs.readFileSync(LICENSE_PATH, 'utf8') : '';
  const notice = noticeExists ? fs.readFileSync(NOTICE_PATH, 'utf8') : '';
  const lines = text.split(/\r?\n/);
  const first20 = lines.slice(0, 20).join('\n');
  const boldSegments = Array.from(first20.matchAll(/\*\*([\s\S]*?)\*\*/g), (m) => m[1]);
  const boldDisclaimer = boldSegments.some((s) => /Open-Meteo|公开接口/.test(s) && /不得用于|非官方/.test(s));
  const sourceSection = /^#{2,4}\s+.*(?:数据来源|数据源|字段映射).*$/m.test(text);
  const customSection = /^#{2,4}\s+.*(?:接入|自定义|换源).*$/m.test(text);
  const idsPresent = Object.fromEntries(IDS.map((id) => [id, text.includes('`' + id + '`') || new RegExp('\\|\\s*' + id + '\\s*\\|').test(text)]));
  const themeRows = lines.filter((line) => /^\s*\|/.test(line) && IDS.some((id) => new RegExp('\\b' + id + '\\b').test(line))).length;
  const mappingHeading = lines.findIndex((line) => /^#{2,4}\s+.*(?:数据源与字段映射|字段映射|数据映射)/.test(line));
  let dataMappingRows = 0;
  if (mappingHeading >= 0) {
    const section = [];
    for (let i = mappingHeading + 1; i < lines.length && !/^##\s+/.test(lines[i]); i++) section.push(lines[i]);
    const tableLines = section.filter((line) => /^\s*\|/.test(line) && !/^\s*\|[\s:|-]+\|?\s*$/.test(line));
    dataMappingRows = Math.max(0, tableLines.length - 1);
  }
  const attribution = Object.fromEntries(['open-meteo.com', 'rainviewer.com', 'earthdata.nasa.gov', 'nmc.cn'].map((host) => [host, text.includes(host)]));
  const licenseMIT = /\bMIT\b/.test(license);
  const noticeChecks = {
    openMeteoCC: /Open-Meteo/.test(notice) && /CC BY 4\.0/i.test(notice),
    rainviewer: /RainViewer/.test(notice),
    nasaGibs: /NASA(?:\s+EOSDIS)?\s+GIBS/i.test(notice),
    nmc: /中央气象台/.test(notice),
  };
  const freshEnough = readmeExists && text.includes('Open-Meteo') && text.includes('天枢') && licenseExists && noticeExists;
  return { readmeExists, licenseExists, noticeExists, freshEnough, boldDisclaimer, sourceSection, customSection,
    idsPresent, themeRows, dataMappingRows, attribution, licenseMIT, noticeChecks,
    readmeBytes: Buffer.byteLength(text), licenseBytes: Buffer.byteLength(license), noticeBytes: Buffer.byteLength(notice) };
}
await test('C10', async () => {
  const group = await getMain();
  if (await group.page.evaluate(() => document.getElementById('hf-info').hidden)) await group.page.keyboard.press('i');
  const pageSide = await group.page.evaluate(() => {
    const drawer = document.getElementById('hf-info');
    return { visible: !drawer.hidden, noteCount: drawer.querySelectorAll('.hf-note').length,
      text: drawer.textContent, missingNotes: window.HF.themeList.map((t) => t.id).filter((id) => !window.THEME_DATA_NOTES[id]) };
  });
  assert.ok(pageSide.visible);
  assert.equal(pageSide.noteCount, 10);
  assert.deepEqual(pageSide.missingNotes, []);
  assert.ok(pageSide.text.includes('Open-Meteo') && pageSide.text.includes('不得用于'));
  let docs = inspectDocumentation();
  const docsWaitStarted = Date.now();
  while (!docs.freshEnough && Date.now() - docsWaitStarted < 300000) {
    await new Promise((resolve) => setTimeout(resolve, 5000));
    docs = inspectDocumentation();
  }
  docs.waitMs = Date.now() - docsWaitStarted;
  evidence.c10 = { docs, pageSide: { visible: pageSide.visible, noteCount: pageSide.noteCount, missingNotes: pageSide.missingNotes } };
  assert.ok(docs.freshEnough, 'README/LICENSE/NOTICE stayed missing or stale for five minutes: ' + JSON.stringify(docs));
  assert.ok(docs.boldDisclaimer, 'README lacks bold real-data source/disclaimer in first 20 lines');
  assert.ok(docs.sourceSection, 'README lacks data sources/field mapping section');
  assert.ok(docs.customSection, 'README lacks integration/customization section');
  assert.ok(Object.values(docs.idsPresent).every(Boolean), 'README does not mention every theme id');
  assert.ok(docs.themeRows >= 10, 'README has fewer than ten theme table rows');
  assert.ok(docs.dataMappingRows >= 10, 'README has fewer than ten data mapping table rows');
  assert.ok(Object.values(docs.attribution).every(Boolean), 'README attribution links/hosts incomplete');
  assert.ok(docs.licenseMIT, 'LICENSE does not contain MIT');
  assert.ok(Object.values(docs.noticeChecks).every(Boolean), 'NOTICE third-party data terms incomplete');
  await group.page.keyboard.press('Escape');
  return evidence.c10;
});

await test('C12', async () => {
  const group = await getMain();
  const settledMeta = await waitLive(group);
  const live = await group.page.evaluate(() => {
    const s = window.HF.sim.state;
    const rawTexts = {}, visibleTexts = {};
    for (const t of window.HF.themeList) {
      const sr = document.getElementById('host-' + t.id).shadowRoot;
      rawTexts[t.id] = sr ? sr.textContent : '';
      if (!sr) { visibleTexts[t.id] = ''; continue; }
      const walker = document.createTreeWalker(sr, NodeFilter.SHOW_TEXT);
      const chunks = [];
      let node;
      while ((node = walker.nextNode())) {
        const el = node.parentElement;
        if (!el || !el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') continue;
        chunks.push(node.textContent);
      }
      visibleTexts[t.id] = chunks.join(' ');
    }
    return {
      meta: window.HF.data.status(), current: { ...s.current }, hourly: s.hourly.map((h) => ({ ...h })),
      daily: s.daily.map((d) => ({ ...d })), warnings: s.warnings.map((w) => ({ ...w })), warningsTotal: s.warningsTotal,
      typhoon: { name: s.typhoon.name, active: s.typhoon.active, trackLength: s.typhoon.track.length, forecastLength: s.typhoon.forecast.length,
        windCircles: s.typhoon.windCircles },
      satellites: s.satellites.map((sat) => ({ ...sat })), badge: document.getElementById('hf-badge').textContent,
      rawTexts, visibleTexts,
    };
  });
  /* C11 can mount inactive themes before the live request settles. Visit every
     theme now so each gets a live onFrame, then inspect only actually visible
     text in that active host; hidden fallback DOM and the info drawer stay out. */
  for (const id of IDS) {
    await switchTo(group.page, id);
    // Wait for the newly activated runtime to draw real frames before sampling its DOM;
    // a fixed 120ms was flaky when this fresh main page mounted all themes under SwiftShader load.
    await group.page.waitForFunction((themeId) => {
      if (window.HF.activeThemeId !== themeId) return false;
      const rt = window.HF.activeRuntime, st = rt && rt.getStats ? rt.getStats() : null;
      return !!(st && st.visible && st.frames >= 3);
    }, id, { timeout: 10000 });
    await group.page.waitForTimeout(120);
    live.visibleTexts[id] = await group.page.evaluate((themeId) => {
      const sr = document.getElementById('host-' + themeId).shadowRoot;
      const walker = document.createTreeWalker(sr, NodeFilter.SHOW_TEXT);
      const chunks = [];
      let node;
      while ((node = walker.nextNode())) {
        const el = node.parentElement;
        if (!el || !el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') continue;
        chunks.push(node.textContent);
      }
      return chunks.join(' ');
    }, id);
  }
  const sources = live.meta.sources || [];
  evidence.c12 = { live: { ...live, rawTexts: Object.fromEntries(Object.entries(live.rawTexts).map(([k, v]) => [k, v.length])),
    visibleTexts: Object.fromEntries(Object.entries(live.visibleTexts).map(([k, v]) => [k, v.length])) }, settledMeta };
  const sourceMap = Object.fromEntries(sources.map((s) => [s.id, s]));
  const ageMs = Date.now() - live.meta.updatedAt;
  assert.equal(live.meta.mode, 'live');
  assert.equal(live.meta.origin, 'network');
  assert.equal(live.meta.loading, false);
  assert.ok(Number.isFinite(live.meta.updatedAt) && ageMs >= -60000 && ageMs <= 600000, 'updatedAt is not within the last ten minutes');
  assert.ok(sources.length >= 8, 'fewer than eight source states');
  for (const id of ['forecast', 'air', 'citiesForecast', 'citiesAir', 'grid']) {
    assert.equal(sourceMap[id] && sourceMap[id].ok, true, 'critical source is not ok: ' + id);
  }
  assert.ok(sources.filter((s) => s.ok === true).length >= 5, 'fewer than five healthy sources');
  const optionalFailures = [];
  for (const id of ['nmcAlarm', 'nmcTyphoon', 'rainviewer', 'gibs']) {
    const source = sourceMap[id];
    if (source && source.ok === true) continue;
    optionalFailures.push(id);
    assert.equal(live.meta.stale, true, 'optional source failure did not set meta.stale: ' + id);
    assert.ok(String(live.meta.staleReason || '').includes(id), 'staleReason does not mention failed optional source: ' + id);
    assert.ok(live.badge.includes('部分源异常') || live.badge.includes('缓存'), 'badge lacks partial/cache degradation for: ' + id);
    assert.equal(source && source.ok, false, 'optional source lacks ok:false entry: ' + id);
    assert.equal(source && source.status, 'error', 'optional source lacks error status: ' + id);
  }
  assert.ok(live.badge.includes('真实数据'));
  assert.ok(Number.isFinite(live.current.temp) && live.current.temp >= -40 && live.current.temp <= 50);
  const beijingNow = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Shanghai', year: 'numeric', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const beijingHour = Number(beijingNow.find((p) => p.type === 'hour').value);
  const pageHour = Number.parseInt(live.hourly[0].hour, 10);
  const hourDelta = Math.min((pageHour - beijingHour + 24) % 24, (beijingHour - pageHour + 24) % 24);
  assert.ok(hourDelta <= 1, 'first hourly point is not current Beijing hour ±1: ' + pageHour + ' vs ' + beijingHour);
  assert.equal(live.daily.length, 7);
  let year = Number(beijingNow.find((p) => p.type === 'year').value), previousDate = null, previousMonth = null;
  for (const day of live.daily) {
    const [month, date] = day.date.split('-').map(Number);
    if (previousMonth != null && month < previousMonth) year++;
    const currentDate = Date.UTC(year, month - 1, date);
    if (previousDate != null) assert.equal(currentDate - previousDate, 86400000, 'daily dates are not consecutive');
    previousDate = currentDate; previousMonth = month;
  }
  assert.ok(typeof live.typhoon.name === 'string' && live.typhoon.name.length > 0);
  assert.ok(live.typhoon.trackLength >= 0 && live.typhoon.forecastLength >= 0);
  const windCircles = live.typhoon.windCircles;
  assert.ok(Array.isArray(windCircles), 'state.typhoon.windCircles must be an array (empty allowed)');
  const legacyWindCircleHits = [];
  const forbiddenLegacyQuads = new Set([
    [250, 250, 250, 250], [200, 200, 200, 200], [300, 300, 300, 300],
    [80, 80, 80, 80], [150, 150, 150, 150], [30, 30, 30, 30],
    [200, 300, 200, 300], [300, 200, 300, 200],
    [80, 150, 80, 150], [150, 80, 150, 80],
    [30, 80, 30, 80], [80, 30, 80, 30],
  ].map((quad) => JSON.stringify(quad)));
  for (const [index, circle] of (Array.isArray(windCircles) ? windCircles : []).entries()) {
    assert.ok(circle && typeof circle.code === 'string' && circle.code.length > 0,
      'windCircles[' + index + '] code must be a non-empty string');
    assert.ok(Array.isArray(circle.quad) && circle.quad.length === 4 && circle.quad.every((v) => Number.isFinite(v)),
      'windCircles[' + index + '] quad must contain four finite numbers');
    if (forbiddenLegacyQuads.has(JSON.stringify(circle.quad))) legacyWindCircleHits.push({ index, ...circle });
  }
  assert.deepEqual(legacyWindCircleHits, [], 'windCircles contain forbidden legacy fixed radii');
  assert.equal(live.satellites[0].code, 'HIMAWARI-9');
  const independentUrl = 'https://api.open-meteo.com/v1/forecast?latitude=28.23&longitude=112.93&current=temperature_2m&hourly=temperature_2m&timezone=Asia%2FShanghai&forecast_days=2&past_days=1';
  const response = await fetch(independentUrl, { signal: AbortSignal.timeout(20000) });
  assert.ok(response.ok, 'independent Open-Meteo request failed: HTTP ' + response.status);
  const independentJson = await response.json();
  const independentTemp = independentJson.current.temperature_2m;
  const hourKey = independentJson.current.time.slice(0, 13);
  const independentHourIndex = independentJson.hourly.time.findIndex((t) => t.slice(0, 13) === hourKey);
  const independentHourlyTemp = independentJson.hourly.temperature_2m[independentHourIndex];
  const currentDelta = Math.abs(independentTemp - live.current.temp);
  const hourlyDelta = Math.abs(independentHourlyTemp - live.hourly[0].temp);
  assert.ok(currentDelta <= 2.5, 'page current.temp differs from independent Open-Meteo by ' + currentDelta);
  assert.ok(Number.isFinite(independentHourlyTemp) && hourlyDelta <= 3, 'page first hourly temp differs by ' + hourlyDelta);
  const aggregatedRawText = Object.values(live.rawTexts).join('\n');
  const visibleLiveText = Object.values(live.visibleTexts).join('\n') + '\n' + live.badge;
  assert.ok(!/\b(?:NaN|undefined)\b/.test(aggregatedRawText), 'shadow text contains NaN/undefined');
  const legacyVisibleTerms = ['模拟数据', '探空仪', 'RADIOSONDE', '7级 250km', '200–300km', '80–150km', '30–80km'];
  const legacyVisibleHits = legacyVisibleTerms.filter((term) => visibleLiveText.includes(term));
  const legacyVisibleHitsByTheme = Object.fromEntries(Object.entries(live.visibleTexts).map(([id, text]) => {
    const terms = legacyVisibleTerms.filter((term) => text.includes(term));
    return [id, { terms, excerpts: terms.map((term) => {
      const at = text.indexOf(term); return text.slice(Math.max(0, at - 50), at + term.length + 50);
    }) }];
  }).filter(([, hit]) => hit.terms.length > 0));
  evidence.c12.legacyVisibleHitsByTheme = legacyVisibleHitsByTheme;
  assert.deepEqual(legacyVisibleHitsByTheme, {}, 'visible live UI contains legacy misleading text');
  evidence.c12 = {
    live: { ...live, rawTexts: Object.fromEntries(Object.entries(live.rawTexts).map(([k, v]) => [k, v.length])),
      visibleTexts: Object.fromEntries(Object.entries(live.visibleTexts).map(([k, v]) => [k, v.length])) },
    settledMeta, sourceCount: sources.length, okSources: sources.filter((s) => s.ok).map((s) => s.id), optionalFailures, updatedAgeMs: ageMs,
    legacyVisibleTerms, legacyVisibleHits, legacyVisibleHitsByTheme, windCircleCount: Array.isArray(windCircles) ? windCircles.length : null,
    forbiddenLegacyWindCircleHits: legacyWindCircleHits,
    beijingHour, pageHour, independentOpenMeteo: { url: independentUrl, currentTemp: independentTemp, pageCurrentTemp: live.current.temp,
      currentDelta, hourlyTemp: independentHourlyTemp, pageHourlyTemp: live.hourly[0].temp, hourlyDelta },
  };
  for (const warning of live.warnings) {
    assert.ok(['blue', 'yellow', 'orange', 'red'].includes(warning.level), 'invalid warning level: ' + JSON.stringify(warning));
    assert.ok(typeof warning.title === 'string' && warning.title.length > 0, 'warning title missing');
    assert.ok(typeof warning.issuedAt === 'string' && warning.issuedAt.length > 0, 'warning issuedAt missing');
  }
  if (sourceMap.nmcAlarm && sourceMap.nmcAlarm.ok === true && live.warningsTotal > 0) {
    assert.ok(live.warnings.length >= 1 && live.warnings.length <= 4,
      'healthy nmcAlarm with warningsTotal>0 must expose 1..4 warnings');
  }
  return evidence.c12;
});

await test('C13', async () => {
  const liveGroup = await getMain();
  const cacheRaw = await liveGroup.page.evaluate((key) => localStorage.getItem(key), CACHE_KEY);
  assert.ok(cacheRaw, 'live cache key missing before offline cache test');
  const cached = JSON.parse(cacheRaw);
  assert.ok(Number.isFinite(cached.savedAt) && Date.now() - cached.savedAt >= 0 && Date.now() - cached.savedAt < 600000, 'cache savedAt is not recent');
  const previousLiveTemp = await liveGroup.page.evaluate(() => window.HF.sim.state.current.temp);
  const storageState = await liveGroup.context.storageState();
  const c13 = { cacheBytes: Buffer.byteLength(cacheRaw), cacheSavedAt: cached.savedAt, previousLiveTemp, storageStateOrigins: storageState.origins.map((o) => o.origin) };
  evidence.c13 = c13;

  const offline = await makePage('C13-offline');
  try {
    await offline.page.route('**/*', (route) => route.request().url().startsWith('file:') ? route.continue() : route.abort());
    await offline.context.setOffline(true);
    await offline.page.goto(FILE_URL, { waitUntil: 'load' });
    await ready(offline.page);
    await offline.page.waitForFunction(() => window.HF.data && window.HF.data.firstSettled === true, null, { timeout: 15000 });
    const demo = await offline.page.evaluate(() => ({
      meta: window.HF.data.status(), badge: document.getElementById('hf-badge').textContent,
      canvasCount: document.getElementById('host-' + window.HF.activeThemeId).shadowRoot.querySelectorAll('canvas').length,
    }));
    assert.equal(demo.meta.mode, 'demo');
    assert.equal(demo.meta.origin, 'demo');
    assert.equal(demo.meta.loading, false);
    assert.ok(demo.badge.includes('离线演示') && demo.badge.includes('模拟'));
    assert.ok(!demo.badge.includes('真实数据'));
    assert.ok(demo.canvasCount > 0);
    assert.equal(offline.telemetry.requests.length, 0, 'offline demo emitted external requests');
    await switchTo(offline.page, 'paper');
    assert.equal(await offline.page.evaluate(() => window.HF.activeThemeId), 'paper');
    assert.equal(offline.telemetry.errors.length, 0, 'offline demo emitted console/page errors: ' + JSON.stringify(offline.telemetry.errors));
    c13.offline = { ...demo, externalRequests: offline.telemetry.requests.length, errors: offline.telemetry.errors, switchedTo: 'paper' };
  } finally { await closeGroup(offline); }

  const cacheGroup = await makePage('C13-cache', 'no-preference', { storageState });
  try {
    /* Playwright versions differ in file:// storageState persistence; preserve the
       captured state and seed only when the key was not restored by the browser. */
    await cacheGroup.context.addInitScript(({ key, raw }) => {
      try { if (!localStorage.getItem(key)) localStorage.setItem(key, raw); } catch {}
    }, { key: CACHE_KEY, raw: cacheRaw });
    await cacheGroup.page.route('**/*', (route) => route.request().url().startsWith('file:') ? route.continue() : route.abort());
    await cacheGroup.context.setOffline(true);
    await cacheGroup.page.goto(FILE_URL, { waitUntil: 'load' });
    await ready(cacheGroup.page);
    await cacheGroup.page.waitForFunction(() => window.HF.data && window.HF.data.firstSettled === true, null, { timeout: 15000 });
    const cache = await cacheGroup.page.evaluate(() => ({
      meta: window.HF.data.status(), temp: window.HF.sim.state.current.temp,
      badge: document.getElementById('hf-badge').textContent,
    }));
    assert.equal(cache.meta.mode, 'live');
    assert.equal(cache.meta.origin, 'cache');
    assert.equal(cache.meta.stale, true);
    assert.ok(Math.abs(cache.temp - previousLiveTemp) <= 0.01, 'cached temperature differs from previous live value');
    assert.ok(cache.badge.includes('缓存'));
    assert.equal(cacheGroup.telemetry.requests.length, 0, 'offline cache context emitted external requests');
    assert.equal(cacheGroup.telemetry.errors.length, 0, 'cache restoration emitted console/page errors: ' + JSON.stringify(cacheGroup.telemetry.errors));
    c13.cache = { ...cache, externalRequests: cacheGroup.telemetry.requests.length, errors: cacheGroup.telemetry.errors };
  } finally { await closeGroup(cacheGroup); }
  return c13;
});

await test('C14', async () => {
  const group = await getMain();
  const before = group.telemetry.requests.length;
  const first = await group.page.evaluate(async () => await window.HF.data.refresh(true));
  const afterFirst = group.telemetry.requests.length;
  const second = await group.page.evaluate(async () => await window.HF.data.refresh(true));
  const toast = await group.page.locator('#hf-toast').textContent();
  await group.page.waitForTimeout(500);
  const afterSecond = group.telemetry.requests.length;
  const tail = await group.page.evaluate((key) => {
    const raw = localStorage.getItem(key);
    return { meta: window.HF.data.status(), cacheExists: !!raw, cacheBytes: raw ? new TextEncoder().encode(raw).length : 0 };
  }, CACHE_KEY);
  const firstRequests = afterFirst - before;
  const throttledRequests = afterSecond - afterFirst;
  assert.ok(['ok', 'partial'].includes(first.status), 'first forced refresh did not complete: ' + JSON.stringify(first));
  assert.equal(second.status, 'throttled', 'second forced refresh was not throttled');
  assert.ok(toast.includes('刷新过于频繁'), 'throttle toast missing');
  assert.ok(firstRequests > 0 && firstRequests <= 14, 'one refresh request budget exceeded: ' + firstRequests);
  assert.equal(throttledRequests, 0, 'throttled refresh emitted external requests');
  assert.equal(tail.meta.refreshSec, 300);
  assert.ok(tail.cacheExists, 'localStorage live cache key missing');
  evidence.c14 = { first: { ok: first.ok, status: first.status, reason: first.reason }, second,
    toast, before, afterFirst, afterSecond, firstRequests, throttledRequests, cacheExists: tail.cacheExists,
    cacheBytes: tail.cacheBytes, refreshSec: tail.meta.refreshSec };
  return evidence.c14;
});

/* C1 runtime gates include every normal, reduced-motion, offline and cache context. */
const invalidRuntimeRequests = [];
const requestHosts = {};
for (const entry of allRequests) {
  try {
    const u = new URL(entry.url);
    requestHosts[u.hostname] = (requestHosts[u.hostname] || 0) + 1;
    if (!['http:', 'https:'].includes(u.protocol) || !WHITELIST.has(u.hostname)) invalidRuntimeRequests.push({ ...entry, host: u.hostname });
  } catch { invalidRuntimeRequests.push({ ...entry, error: 'invalid request URL' }); }
}
const externalHosts = Object.keys(requestHosts).sort();
{
  const c1 = results.find((r) => r.id === 'C1');
  evidence.consoleErrors = allErrors;
  evidence.consoleErrorCount = allErrors.length;
  evidence.consoleWarnings = allWarnings;
  evidence.consoleWarningCount = allWarnings.length;
  evidence.pageErrorCount = allPageErrors.length;
  evidence.nonFileRequests = allRequests;
  evidence.nonFileRequestCount = allRequests.length;
  evidence.invalidRuntimeRequests = invalidRuntimeRequests;
  evidence.requestHosts = requestHosts;
  evidence.externalHosts = externalHosts;
  if (c1) {
    c1.detail = { ...(c1.detail || evidence.c1), consoleErrorCount: allErrors.length,
      consoleWarningCount: allWarnings.length, pageErrorCount: allPageErrors.length, nonFileRequestCount: allRequests.length,
      externalHosts, requestHosts, invalidRuntimeRequests, consoleErrors: allErrors, consoleWarnings: allWarnings };
    const runtimeFailures = [];
    if (allErrors.length) runtimeFailures.push('console/page errors=' + allErrors.length);
    if (allWarnings.length) runtimeFailures.push('console warnings=' + allWarnings.length);
    if (invalidRuntimeRequests.length) runtimeFailures.push('non-whitelisted requests=' + invalidRuntimeRequests.length);
    if (!allRequests.length) runtimeFailures.push('no external real-data requests observed');
    if (externalHosts.length < 3) runtimeFailures.push('distinct external hosts <3 (' + externalHosts.length + ')');
    if (runtimeFailures.length) {
      c1.status = 'FAIL';
      const msg = 'runtime gates: ' + runtimeFailures.join(', ');
      c1.error = c1.error ? c1.error + '; ' + msg : msg;
    }
  }
}

function suspectFor(r) {
  const suspects = [];
  const addSource = (needle, label) => {
    const line = lineOf(html, needle);
    if (line) suspects.push('index.html:' + line + (label ? ' (' + label + ')' : ''));
  };
  if (r.id === 'C1') {
    for (const a of Object.values((r.detail && r.detail.staticMatches) || evidence.c1.staticMatches || {})) {
      for (const m of a) suspects.push('index.html:' + m.line + ' matched ' + JSON.stringify(m.match));
    }
    addSource('function createRuntime', 'runtime/console source');
  }
  if (r.id === 'C2') addSource('function mountTheme', 'template clone/attachShadow/mount dispatch');
  if (r.id === 'C3') { addSource('function switchTheme', 'lazy mount guard'); addSource('function pickInitialTheme', 'default selection'); }
  if (r.id === 'C4') {
    for (const id of IDS) addSource('function mount' + id[0].toUpperCase() + id.slice(1), id + ' mount/render');
    addSource('function createRuntime', 'canvas sizing/runtime');
  }
  if (r.id === 'C5') { addSource('function buildState', 'simulation schema'); addSource('function step(dt)', 'simulation updates'); }
  if (r.id === 'C6' || r.id === 'C10') addSource('function renderInfo', 'declaration/theme notes');
  if (r.id === 'C7') { addSource('function assess(fps)', 'degradation state machine'); addSource('function toast(msg)', 'downgrade toast'); }
  if (r.id === 'C8') { addSource('if (host.hidden || document.hidden)', 'pause predicate'); addSource('const dt = clamp', 'resume dt clamp'); }
  if (r.id === 'C9') { addSource('function frameQ()', 'q.reducedMotion/q.motion'); addSource("matchMedia('(prefers-reduced-motion: reduce)')", 'media query'); }
  if (r.id === 'C10') suspects.push('README.md / LICENSE / NOTICE (missing, stale, or incomplete real-data documentation)');
  if (r.id === 'C11') { addSource('function bindShell()', 'keyboard/hash handlers'); addSource('function pickInitialTheme()', 'hash/localStorage priority'); }
  if (r.id === 'C12') { addSource('async function refresh(force)', 'live source state'); addSource('function normalizeForecast(raw)', 'forecast normalization'); addSource('function applyLive(parts', 'live state application'); }
  if (r.id === 'C13') { addSource('function startData()', 'offline/cache boot path'); addSource('const CACHE_KEY', 'cache key'); }
  if (r.id === 'C14') { addSource('async function refresh(force)', 'manual throttle/request budget'); addSource("document.getElementById('hf-refresh')", 'refresh button'); }
  for (const id of IDS) {
    if ((r.error || '').toLowerCase().includes(id)) suspects.push('_work/themes/' + id + '.html (theme-specific assertion/click/render path)');
  }
  return [...new Set(suspects)];
}
const failed = results.filter((r) => r.status === 'FAIL');
const failureLines = ['# Tianshu acceptance failures', '',
  failed.length ? 'Failed criteria: ' + failed.map((r) => r.id).join(', ') : 'No failed criteria in this run.', ''];
for (const r of failed) {
  failureLines.push('## ' + r.id + ' — ' + r.title, '', '- Assertion/error: `' + (r.error || 'unknown').replace(/`/g, "'") + '`',
    '- Reproduce: `node _work/verify/verify.mjs`',
    '- Suspected source locations:', ...suspectFor(r).map((s) => '  - `' + s + '`'), '',
    '```text', r.stack || r.error || '', '```', '');
}
if (allErrors.length) failureLines.push('## Browser errors', '', '```json', JSON.stringify(allErrors, null, 2), '```', '');
if (allWarnings.length) failureLines.push('## Browser warnings', '', '```json', JSON.stringify(allWarnings, null, 2), '```', '');
if (invalidRuntimeRequests.length) failureLines.push('## Non-whitelisted requests', '', '```json', JSON.stringify(invalidRuntimeRequests, null, 2), '```', '');
fs.writeFileSync(path.join(VERIFY_DIR, 'FAILURES.md'), failureLines.join('\n'), 'utf8');

results.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
const passCount = results.filter((r) => r.status === 'PASS').length;
const failCount = results.length - passCount;
const readmePending = !!(evidence.c10 && evidence.c10.docs && !evidence.c10.docs.freshEnough);
evidence.finishedAt = new Date().toISOString();
evidence.summary = { round: ROUND, total: results.length, pass: passCount, fail: failCount, readmePending,
  consoleErrors: allErrors.length, consoleWarnings: allWarnings.length,
  pageErrors: allPageErrors.length, nonFileRequests: allRequests.length,
  invalidRuntimeRequests: invalidRuntimeRequests.length, externalHosts,
  exitCode: failCount === 0 && results.length === 14 ? 0 : 1 };
const summaryLine = 'SUMMARY round=' + ROUND + ' total=' + results.length + ' pass=' + passCount + ' fail=' + failCount +
  ' consoleErrors=' + allErrors.length + ' consoleWarnings=' + allWarnings.length + ' pageErrors=' + allPageErrors.length +
  ' nonFileRequests=' + allRequests.length + ' externalHosts=' + externalHosts.length +
  ' screenshots=' + evidence.screenshots.length + ' exitCode=' + evidence.summary.exitCode;
const roundRecord = { round: ROUND, startedAt: evidence.startedAt, finishedAt: evidence.finishedAt,
  summary: evidence.summary, summaryLine, results: results.map((r) => ({ id: r.id, status: r.status, durationMs: r.durationMs, error: r.error || null })) };
fs.writeFileSync(path.join(VERIFY_DIR, 'round-' + ROUND + '-summary.json'), JSON.stringify(roundRecord, null, 2), 'utf8');
const roundSummaries = [1, 2].map((n) => {
  const p = path.join(VERIFY_DIR, 'round-' + n + '-summary.json');
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
});
fs.writeFileSync(path.join(VERIFY_DIR, 'results.json'), JSON.stringify({ summary: evidence.summary, results, evidence, roundSummaries }, null, 2), 'utf8');

const report = [];
report.push('# 天枢气象 · REAL-DATA acceptance report', '',
  '## Final round verdict', '',
  '**' + (evidence.summary.exitCode === 0 ? 'PASS' : 'FAIL') + ' — round ' + ROUND + ', ' + passCount + '/14 criteria passed; exit code ' + evidence.summary.exitCode + '.**', '',
  '- Suite: C1–C14 on final `index.html`, including live data, offline demo, stale cache, reduced motion and refresh throttling.',
  '- Console errors: **' + allErrors.length + '**; page errors: **' + allPageErrors.length + '**; console warnings: **' + allWarnings.length + '**.',
  '- External/non-file requests: **' + allRequests.length + '** across **' + externalHosts.length + ' hosts**; non-whitelisted requests: **' + invalidRuntimeRequests.length + '**.',
  '- Request hosts: `' + JSON.stringify(requestHosts) + '`.',
  '- Screenshots: **' + evidence.screenshots.length + '/10**, overwritten in `_work/shots/<id>.png` and measured with PIL when available.', '');
report.push('## Multi-round summary', '', '```text');
for (const record of roundSummaries) if (record) report.push(record.summaryLine);
report.push('```', '');
const stable = roundSummaries[0] && roundSummaries[1] && roundSummaries[0].summary.exitCode === 0 && roundSummaries[1].summary.exitCode === 0;
report.push('Two consecutive clean rounds: **' + (stable ? 'PASS' : 'NOT YET ESTABLISHED') + '**. Offline, cache and reduced-motion checks run inside every round.', '',
  '## Per-criterion results (final round)', '', '| Criterion | Result | Duration ms | Diagnostic |', '|---|---|---:|---|');
for (const r of results) report.push('| ' + r.id + ' | ' + r.status + ' | ' + r.durationMs + ' | ' + String(r.error || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ') + ' |');
report.push('', '## Screenshot PIL/runtime evidence', '',
  '| Theme | Bytes | Dimensions | Unique colors | Stddev | Center stddev | FPS | Shell FPS | Warnings |', '|---|---:|---|---:|---:|---:|---:|---:|---:|');
for (const s of evidence.screenshots) {
  const id = path.basename(s.path, '.png'), t = evidence.themes[id];
  report.push('| ' + id + ' | ' + s.bytes + ' | ' + s.width + '×' + s.height + ' | ' + s.uniqueColors + ' | ' + s.stddev + ' | ' + s.centerStddev + ' | ' + (t.stats && t.stats.fps) + ' | ' + t.shellFpsText + ' | ' + t.consoleWarnings.length + ' |');
}
if (evidence.c12) report.push('', '## Live-data diagnostics', '', '```json', JSON.stringify({ okSources: evidence.c12.okSources, independentOpenMeteo: evidence.c12.independentOpenMeteo,
  current: evidence.c12.live.current, warningsTotal: evidence.c12.live.warningsTotal, typhoon: evidence.c12.live.typhoon }, null, 2), '```');
if (evidence.c13) report.push('', '## Offline/cache diagnostics', '', '```json', JSON.stringify(evidence.c13, null, 2), '```');
if (evidence.c14) report.push('', '## Refresh throttle/request budget', '', '```json', JSON.stringify(evidence.c14, null, 2), '```');
report.push('', '## Exact failures', '', '```text', failureLines.join('\n'), '```', '');
fs.writeFileSync(path.join(VERIFY_DIR, 'REPORT.md'), report.join('\n'), 'utf8');

console.log('TIANSHU_ACCEPTANCE round=' + ROUND + ' file=' + FILE_URL + ' viewport=1920x1080 browser=Chromium-headless softwareWebGL=angle-swiftshader screenshotSettleMs=2800 liveSettleTimeoutMs=45000');
for (const r of results) {
  console.log('[' + r.status + '] ' + r.id + ' ' + r.title + ' durationMs=' + r.durationMs + (r.status === 'FAIL' ? ' :: ' + r.error : ''));
}
for (const id of IDS) {
  const t = evidence.themes[id];
  if (t) console.log('THEME ' + id + ' mountOk=' + t.meta.ok + ' mountMs=' + t.meta.mountMs +
    ' canvases=' + JSON.stringify(t.canvases.map((c) => c.width + 'x' + c.height)) +
    ' stats=' + JSON.stringify(t.stats) + ' shellFps=' + JSON.stringify(t.shellFpsText) +
    ' warnings=' + t.consoleWarnings.length + ' contextLostWarnings=' + t.contextLostWarnings.length +
    ' pixels=' + JSON.stringify(t.pixels));
}
for (const id of ['forge', 'ion', 'park', 'hq']) {
  const t = evidence.themes[id];
  if (t) console.log('WEBGL_RUNTIME ' + id + ' ' + JSON.stringify({ visibleCanvasCount: t.visibleCanvasCount,
    forgeCanvasVisible: t.forgeCanvasVisible, ionFallbackBannerVisible: t.ionFallbackBannerVisible,
    contextLostWarnings: t.contextLostWarnings, park: t.park, hq: t.hq }));
}
for (const s of evidence.screenshots) console.log('SCREENSHOT ' + s.path + ' bytes=' + s.bytes + ' ' + s.width + 'x' + s.height);
console.log('WEBGL_IDS ' + JSON.stringify((evidence.c4Static || {}).webglIds || []));
console.log('CONSOLE_ERRORS ' + allErrors.length + ' PAGE_ERRORS ' + allPageErrors.length + ' ' + JSON.stringify(allErrors));
console.log('CONSOLE_WARNINGS ' + allWarnings.length + ' ' + JSON.stringify(allWarnings));
console.log('NON_FILE_REQUESTS ' + allRequests.length + ' HOSTS ' + JSON.stringify(requestHosts) + ' INVALID ' + JSON.stringify(invalidRuntimeRequests));
console.log('README_PENDING ' + readmePending);
console.log(summaryLine);

await browser.close();
process.exitCode = evidence.summary.exitCode;
