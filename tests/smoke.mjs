// BeezyKidz smoke tests. Run from the repo root:
//   npm i --no-save jsdom@24 && node tests/smoke.mjs
// They load index.html in jsdom and drive it the way a child would.
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
let failures = 0, passes = 0;
function ok(cond, name) { if (cond) { passes++; } else { failures++; console.log('FAIL ' + name); } }
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---- static gates (the product's safety rules) ----
const script = html.slice(html.indexOf('<script>') + 8, html.lastIndexOf('</script>'));
ok(!/fetch\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon/.test(script), 'no network calls in the app');
ok(!/<script[^>]+src=/i.test(html.replace('<script defer src="/_vercel/insights/script.js"></script>', '')), 'no external scripts (only the same-site usage counter)');
ok(!/https?:\/\//.test(html.replace(/<!--[\s\S]*?-->/g, '').replace('<link rel="canonical" href="https://beezykidz.ichlasulamalsudarmi.com/" />', '')), 'no absolute URLs anywhere in the page (only its own canonical address, for search engines)');
ok(!/command not found/i.test(html), 'no failure language');
ok(!/getUserMedia|geolocation/.test(script), 'no camera, microphone or location');
ok(!/localStorage\.setItem\((?!STORE_KEY)/.test(script), 'localStorage only for parent settings');
try { execSync('node --check', { input: script, stdio: ['pipe', 'ignore', 'pipe'] }); ok(true, 'syntax'); }
catch (e) { ok(false, 'inline script parses: ' + e.stderr); }

function boot() {
  const dom = new JSDOM(html, {
    runScripts: 'dangerously', pretendToBeVisual: true, url: 'http://localhost/',
    beforeParse(w) {
      w.HTMLCanvasElement.prototype.getContext = function () {
        const noop = () => {};
        return new Proxy({ canvas: this, getImageData: () => ({ data: [] }), measureText: () => ({ width: 10 }), createLinearGradient: () => ({ addColorStop: noop }) },
          { get: (t, k) => (k in t ? t[k] : noop), set: () => true });
      };
      w.HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,';
      w.HTMLElement.prototype.scrollIntoView = function () {};
      w.document.execCommand = () => true;
    }
  });
  return dom;
}
function key(w, k) { w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true })); }
function click(w, el) { el.dispatchEvent(new w.MouseEvent('click', { bubbles: true, clientX: 100, clientY: 100 })); }
const $ = (w, s) => w.document.querySelector(s);

// ---- any key starts ----
{
  const { window: w } = boot();
  key(w, 'j'); await wait(350);
  ok(w.document.getElementById('home-screen').style.display === 'none', 'any key starts the session');
  // Notes: a burst types once
  'hello'.split('').forEach(k => key(w, k)); await wait(350);
  ok($(w, '#docs-area').textContent.includes('hello'), 'typing lands in Notes');
  // Terminal: a 5-key smash = one job
  click(w, $(w, '#tab-terminal'));
  'asdfg'.split('').forEach(k => key(w, k)); await wait(4500);
  ok(w.document.querySelectorAll('.hk-line.cmd').length === 1, 'smash in Terminal runs exactly one command');
  ok(w.document.querySelector('.hk-line.cmd').textContent.includes('asdfg'), 'her own letters become the command');
  ok(w.document.querySelectorAll('.hk-line.ok').length === 1, 'the command ends in a success line');
  ok(w.document.querySelectorAll('.hk-step.done').length === 1, 'one mission lock opens');
  // Call: a smash = one reaction from the child
  click(w, $(w, '#tab-call'));
  'qwert'.split('').forEach(k => key(w, k)); await wait(350);
  ok($(w, '#tile-self').querySelectorAll('.tile-reaction').length === 1, 'smash in Call makes one reaction');
  // particles do not leak
  for (let i = 0; i < 20; i++) click(w, $(w, '.react-btn'));
  await wait(2600);
  ok($(w, '#particle-layer').children.length === 0, 'particles are cleaned up');
  globalThis.__w = w;
}

// ---- parent panel ----
{
  const { window: w } = boot();
  const ctrlP = () => w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'P', ctrlKey: true, shiftKey: true, bubbles: true }));
  ctrlP();
  ok($(w, '#grownup').classList.contains('on') && !$(w, '#parent-panel').classList.contains('on'), 'Ctrl+Shift+P asks the grown-up sum first');
  String(w.eval('lockState.q.answer')).split('').forEach(d => key(w, d));
  key(w, 'Enter');
  ok($(w, '#parent-panel').classList.contains('on'), 'the right sum after Ctrl+Shift+P opens the parent panel');
  ctrlP();
  ok(!$(w, '#parent-panel').classList.contains('on'), 'Ctrl+Shift+P closes the parent panel');
}

// ---- two-corner hold asks the sum, never opens the panel directly ----
{
  const { window: w } = boot();
  const W = w.innerWidth;
  const pd = (id, x) => {   // jsdom has no PointerEvent, so give a mouse event the pointer fields
    const ev = new w.MouseEvent('pointerdown', { clientX: x, clientY: 20, bubbles: true });
    Object.defineProperty(ev, 'pointerId', { value: id });
    w.document.dispatchEvent(ev);
  };
  pd(1, 5); pd(2, W - 5);
  await wait(2150);
  ok($(w, '#grownup').classList.contains('on') && !$(w, '#parent-panel').classList.contains('on'), 'two-corner hold asks the grown-up sum, not the panel');
}

// ---- every button has a name and every world has a tab and dock button ----
{
  const { window: w } = boot();
  const unnamed = [...w.document.querySelectorAll('button')].filter(b => !(b.getAttribute('aria-label') || b.textContent.trim()));
  ok(unnamed.length === 0, 'every button has a name');
  const worlds = [...w.document.querySelectorAll('.world')].map(x => x.id.replace('-world', ''));
  worlds.forEach(id => {
    ok(!!w.document.getElementById('tab-' + id), 'tab for ' + id);
    ok(!!w.document.getElementById('bar-' + id), 'dock button for ' + id);
  });
  globalThis.__worlds = worlds;
}

// ---- extra per-feature tests are appended below by later changes ----
const extra = await import('./features.mjs').catch(e => { ok(false, 'feature tests load: ' + e.message); return null; });
if (extra) {
  for (const [name, fn] of Object.entries(extra)) {
    if (typeof fn === 'function') await fn({ boot, key, click, $, wait, ok });
  }
}

console.log(`${passes} passed, ${failures} failed`);
process.exit(failures ? 1 : 0);
