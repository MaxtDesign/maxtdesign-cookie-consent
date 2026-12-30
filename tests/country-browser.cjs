/**
 * What Google's own tag sends while the visitor's country is looked up.
 *
 * Loads a local page in headless Chrome with the plugin's real head output, the
 * real runtime and a saved copy of gtag.js, and reads the consent state (gcs)
 * on every hit: G111 is granted, G100 is refused. Nothing reaches Google: each
 * request is answered here, and Chrome cannot resolve any outside host.
 *
 *   curl -o gtag.js "https://www.googletagmanager.com/gtag/js?id=G-TESTMDCC01"
 *   node tests/country-browser.cjs gtag.js [plugin folder to test]
 *
 * Needs Node 22 or newer, PHP and Chrome (or CHROME_PATH). No npm dependencies.
 */
'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { spawn, execFileSync } = require('child_process');

const TAG_ID = 'G-TESTMDCC01';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function chromePath() {
  const found = [
    process.env.CHROME_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome', '/usr/bin/chromium'
  ].find((p) => p && fs.existsSync(p));
  if (!found) throw new Error('Chrome not found; set CHROME_PATH');
  return found;
}

/** Start Chrome. Only `allowHosts` resolve; every other name fails inside Chrome. */
async function launch(allowHosts) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'mdcc-chrome-'));
  const rules = ['MAP * ~NOTFOUND', ...allowHosts.map((h) => 'EXCLUDE ' + h)].join(', ');
  const chrome = spawn(chromePath(), [
    '--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run',
    '--disable-background-networking', '--disable-component-update', '--disable-sync',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows', '--host-resolver-rules=' + rules, 'about:blank'
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const wsUrl = await new Promise((resolve, reject) => {
    let log = '';
    chrome.stderr.on('data', (d) => { log += d; const m = log.match(/ws:\/\/\S+/); if (m) resolve(m[0]); });
    chrome.on('exit', () => reject(new Error('Chrome exited: ' + log)));
    setTimeout(() => reject(new Error('Chrome did not start: ' + log)), 20000).unref();
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let next = 0;
  const pending = new Map();
  const listeners = new Map();
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id) {
      const p = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) p.reject(new Error(msg.error.message)); else p.resolve(msg.result);
    } else if (listeners.has(msg.sessionId)) listeners.get(msg.sessionId)(msg);
  };
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++next;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params, sessionId }));
  });
  return {
    send, listeners,
    async close() {
      const gone = new Promise((r) => chrome.on('exit', r));
      await Promise.race([send('Browser.close').catch(() => {}).then(() => gone), sleep(5000)]);
      if (chrome.exitCode === null) chrome.kill();
      ws.close();
      try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch { /* Windows may still hold it; it is in the temp folder */ }
    }
  };
}

/** Consent state of each event in one GA4 request (batched events share the URL's gcs). */
function readHits(request, startedAt) {
  const url = new URL(request.url);
  if (!/\/g\/collect$/.test(url.pathname)) return [];
  const lines = (request.postData || '').split('\n').filter(Boolean);
  const events = lines.length ? lines.map((l) => new URLSearchParams(l).get('en')) : [url.searchParams.get('en')];
  return events.map((name) => ({ event: name || url.searchParams.get('en'), gcs: url.searchParams.get('gcs'), at: Date.now() - startedAt }));
}

/**
 * Open one isolated page and record its hits.
 *
 * answer(request) may return {status, type, body}, {fail: true}, {delay, ...},
 * or null to let a request to an allowed host through. Anything else is blocked.
 */
async function visit(browser, { url, init, answer, act, settle, headers }) {
  const { browserContextId } = await browser.send('Target.createBrowserContext');
  const { targetId } = await browser.send('Target.createTarget', { url: 'about:blank', browserContextId });
  const { sessionId } = await browser.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (m, p) => browser.send(m, p, sessionId);
  const hits = [];
  const external = [];
  let startedAt = Date.now();
  browser.listeners.set(sessionId, async (msg) => {
    if (msg.method !== 'Fetch.requestPaused') return;
    const { requestId, request } = msg.params;
    try {
      hits.push(...readHits(request, startedAt));
      const reply = await answer(request);
      if (reply === null) return await send('Fetch.continueRequest', { requestId });
      if (!reply) {
        external.push(request.url.split('?')[0]);
        return await send('Fetch.fulfillRequest', { requestId, responseCode: 204 });
      }
      if (reply.delay) await sleep(reply.delay);
      if (reply.fail) return await send('Fetch.failRequest', { requestId, errorReason: 'ConnectionFailed' });
      await send('Fetch.fulfillRequest', {
        requestId, responseCode: reply.status || 200,
        responseHeaders: [{ name: 'Content-Type', value: reply.type }, ...(reply.headers || [])],
        body: Buffer.from(reply.body).toString('base64')
      });
    } catch { /* the page gave up on this request (its own timeout) or has closed */ }
  });
  await send('Page.enable');
  await send('Network.enable');
  if (headers) await send('Network.setExtraHTTPHeaders', { headers });
  await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  if (init) await send('Page.addScriptToEvaluateOnNewDocument', { source: init });
  startedAt = Date.now();
  await send('Page.navigate', { url });
  if (act) { await sleep(act.after); await send('Runtime.evaluate', { expression: act.run }); }
  await sleep(settle);
  const probe = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `({ updates: (window.dataLayer || []).filter((a) => a[0] === 'consent' && a[1] === 'update').map((a) => a[2].analytics_storage),
      lookups: performance.getEntriesByType('resource').filter((e) => /region/.test(e.name)).length })`
  });
  browser.listeners.delete(sessionId);
  await browser.send('Target.disposeBrowserContext', { browserContextId });
  return { hits, external, ...probe.result.value };
}

module.exports = { launch, visit, sleep, TAG_ID };
if (require.main !== module) return;

const gtagFile = process.argv[2];
const dir = path.resolve(process.argv[3] || path.join(__dirname, '..'));
if (!gtagFile || !fs.existsSync(gtagFile)) {
  console.error('Usage: node tests/country-browser.cjs <saved gtag.js> [plugin folder]');
  process.exit(2);
}
const gtag = fs.readFileSync(gtagFile, 'utf8');
const runtime = fs.readFileSync(path.join(dir, 'assets/js/consent-runtime.min.js'), 'utf8');
const head = JSON.parse(execFileSync('php', [path.join(__dirname, 'country-default-test.php'), '--head', dir]).toString());

// Same order as a real page: default, async tag, config, then the footer runtime.
const page = `<!doctype html><html><head><title>t</title>
<script>${head.js}</script>
<script async src="https://www.googletagmanager.com/gtag/js?id=${TAG_ID}"></script>
<script>gtag('js', new Date());gtag('config', '${TAG_ID}');</script></head><body><p>Page</p>
<script>var mdccConfig = ${JSON.stringify(head.config)};</script>
<script src="/runtime.js"></script></body></html>`;

const json = (body, more) => ({ type: 'application/json; charset=utf-8', body, ...more });
const US = '{"mode":"none"}';
const EU = '{"mode":"optin"}';
const save = (v) => `localStorage.setItem('mdcc_consent', '{"analytics":${v},"ads":${v}}');`;
const GPC = `Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', { get: () => true });`;

// first: gcs of the first page view. all: every gcs value allowed on the page.
// updates: the consent updates sent; default is one, matching `first`.
const CASES = [
  { name: 'US answer, 70 ms', region: json(US, { delay: 70 }), first: 'G111', all: ['G111'] },
  { name: 'US answer, 1500 ms', region: json(US, { delay: 1500 }), first: 'G111', all: ['G111'] },
  { name: 'US answer, slow gtag.js (1 s)', region: json(US, { delay: 70 }), tagDelay: 1000, first: 'G111', all: ['G111'] },
  { name: 'EU answer', region: json(EU, { delay: 70 }), first: 'G100', all: ['G100'] },
  { name: 'EU answer, 1500 ms', region: json(EU, { delay: 1500 }), first: 'G100', all: ['G100'] },
  { name: 'slow: US answer after 3500 ms', region: json(US, { delay: 3500 }), first: 'G100', all: ['G100'] },
  { name: 'failed: HTTP 500', region: json(US, { status: 500 }), first: 'G100', all: ['G100'] },
  { name: 'failed: no connection', region: { fail: true }, first: 'G100', all: ['G100'] },
  { name: 'malformed: not JSON', region: json('<html>'), first: 'G100', all: ['G100'] },
  { name: 'malformed: JSON sent as HTML', region: { type: 'text/html', body: US }, first: 'G100', all: ['G100'] },
  { name: 'malformed: unknown mode', region: json('{"mode":"optout"}'), first: 'G100', all: ['G100'] },
  { name: 'runtime never loads', region: json(US), noRuntime: true, first: 'G100', all: ['G100'], updates: '' },
  { name: 'GPC in the US', region: json(US), init: GPC, first: 'G100', all: ['G100'], lookups: 0 },
  { name: 'GPC over a saved grant', region: json(US), init: GPC + save(true), first: 'G100', all: ['G100'], lookups: 0 },
  { name: 'saved decline in the US', region: json(US), init: save(false), first: 'G100', all: ['G100'], lookups: 0 },
  { name: 'saved grant in the EU', region: json(EU), init: save(true), first: 'G111', all: ['G111'], lookups: 0 },
  { name: 'US visitor declines', region: json(US), act: { after: 2000, run: "mdccConsent.declineAll(); gtag('event', 'after_decline')" }, first: 'G111', all: ['G100', 'G111'], updates: 'granted,denied', last: 'after_decline G100' },
  { name: 'EU visitor accepts', region: json(EU), act: { after: 2000, run: 'mdccConsent.acceptAll()' }, first: 'G100', all: ['G100', 'G111'], updates: 'denied,granted', grantedAfter: 2000 }
];

(async () => {
  const server = http.createServer((req, res) => { res.setHeader('Content-Type', 'text/html'); res.end(page); });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const origin = 'http://127.0.0.1:' + server.address().port;
  const browser = await launch(['127.0.0.1']);
  let failed = 0;
  try {
    // Six at a time: enough to finish quickly without starving the timers.
    const queue = CASES.slice();
    await Promise.all(Array.from({ length: 6 }, async () => {
      for (let c = queue.shift(); c; c = queue.shift()) {
        const r = await visit(browser, {
          url: origin + '/', init: c.init, act: c.act, settle: 5500,
          answer(request) {
            const u = new URL(request.url);
            if (u.origin === origin) {
              if (u.pathname === '/region/') return c.region;
              if (u.pathname === '/runtime.js') return c.noRuntime ? { fail: true } : { type: 'text/javascript', body: runtime };
              return null;
            }
            if (u.pathname === '/gtag/js') return { type: 'text/javascript', body: gtag, delay: c.tagDelay };
            return undefined;
          }
        });
        const views = r.hits.filter((h) => h.event === 'page_view');
        const problems = [];
        if (views.length !== 1) problems.push(views.length + ' page views');
        if (!views[0] || views[0].gcs !== c.first) problems.push('first page view ' + (views[0] && views[0].gcs));
        if (r.hits.some((h) => !c.all.includes(h.gcs))) problems.push('unexpected consent state');
        if (c.grantedAfter && r.hits.some((h) => h.gcs === 'G111' && h.at < c.grantedAfter)) problems.push('granted before the choice');
        // An event from before the decline may still leave as granted: gtag.js batches for about 5 s.
        if (c.last && !r.hits.some((h) => `${h.event} ${h.gcs}` === c.last)) problems.push('expected ' + c.last);
        const updates = c.updates === undefined ? (c.first === 'G111' ? 'granted' : 'denied') : c.updates;
        if (String(r.updates) !== updates) problems.push('expected updates [' + updates + ']');
        if (c.lookups !== undefined && r.lookups !== c.lookups) problems.push(r.lookups + ' lookups');
        if (problems.length) failed++;
        console.log(`${problems.length ? 'FAIL' : 'ok  '} ${c.name}: ${r.hits.map((h) => `${h.event} ${h.gcs} ${h.at}ms`).join(', ') || 'no hits'}; updates [${r.updates}]${problems.length ? '  <- ' + problems.join('; ') : ''}`);
      }
    }));
  } finally {
    await browser.close();
    server.close();
  }
  console.log(JSON.stringify({ cases: CASES.length, failed }));
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
