// Usability pass tests (2026-12-24). Re-exported by tests/features.mjs, run by tests/smoke.mjs.

// Every Notes and Draw tool stays on screen on a phone.
export async function runToolbarsFit({ boot, ok }) {
  const { window: w } = boot();
  const css = [...w.document.querySelectorAll('style')].map(s => s.textContent).join('\n');
  ok(/#paper-world \.docs-toolbar,#draw-world \.draw-tools\{flex-wrap:wrap/.test(css), 'Notes and Draw toolbars wrap instead of scrolling sideways');
  ok(/#paper-world \.docs-sep,#draw-world \.draw-sep\{flex-basis:100%/.test(css), 'on narrow screens the stickers and Draw tools get their own row');
}

// Notes: big letters, bigger stickers, and her words land after what she already made.
export async function runNotesBig({ boot, key, click, $, wait, ok }) {
  const { window: w } = boot();
  const css = [...w.document.querySelectorAll('style')].map(s => s.textContent).join('\n');
  const px = Number((css.match(/\.docs-write\.sz-1\{font-size:(\d+)px\}/) || [])[1]);
  ok(px >= 28, 'Notes starts with letters at least 28px tall');
  key(w, 'a'); await wait(350);
  'hi'.split('').forEach(k => key(w, k)); await wait(350);
  w.document.activeElement && w.document.activeElement.blur && w.document.activeElement.blur();
  click(w, $(w, '.docs-btn.sticker[data-s="🐱"]'));
  ok(!!$(w, '#docs-area .docs-sticker'), 'a sticker tap leaves a big sticker on the page');
  'xy'.split('').forEach(k => key(w, k)); await wait(350);
  const txt = $(w, '#docs-area').textContent;
  ok(txt.endsWith('🐱xy'), 'letters typed after a sticker land after it, not before');
  w.document.activeElement && w.document.activeElement.blur && w.document.activeElement.blur();
  $(w, '#docs-area').focus();
  click(w, $(w, '.docs-btn.sticker[data-s="⭐"]'));
  ok($(w, '#docs-area').querySelectorAll('.docs-sticker').length === 2, 'a sticker added while typing is big too');
}

// Parent settings: one full screen row at a time, and On/Off read as switches.
export async function runParentPanelClear({ boot, click, $, ok }) {
  const { window: w } = boot();
  w.document.documentElement.requestFullscreen = () => Promise.resolve();
  const shown = id => $(w, '#' + id).style.display !== 'none';
  w.eval('setParentPanel(true)');
  ok(shown('pp-fs-on-row') !== shown('pp-fs-exit-row'), 'exactly one full screen row shows (not in full screen)');
  ok(shown('pp-fs-on-row') && $(w, '#pp-fullscreen').textContent === 'Turn on', 'out of full screen the row offers "Turn on"');
  w.eval('lockState.wanted = true; syncFullscreenRow()');
  ok(shown('pp-fs-exit-row') && !shown('pp-fs-on-row'), 'in full screen only the "Leave" row shows');
  const snd = $(w, '#pp-sound');
  const before = snd.classList.contains('is-on');
  ok(snd.getAttribute('aria-pressed') === String(before), 'the sound switch says whether it is on');
  click(w, snd);
  ok(snd.classList.contains('is-on') === !before && snd.textContent === (before ? 'Off' : 'On'), 'tapping the sound switch flips its colour and word');
}

// One navigation: the dock moves between worlds, the top bar only says where she is.
export async function runOneNavigation({ boot, key, click, $, wait, ok }) {
  const { window: w } = boot();
  const css = [...w.document.querySelectorAll('style')].map(s => s.textContent).join('\n');
  ok(/\.chrome-tab\{display:none!important\}/.test(css), 'the small top tabs no longer repeat the dock');
  key(w, 'a'); await wait(350);
  click(w, $(w, '#bar-parcels'));
  ok($(w, '#world-badge-icon').textContent === '📦' && $(w, '#world-badge-name').textContent === 'Parcels', 'the top bar names the world that is open');
  ok($(w, '#bar-parcels').classList.contains('active'), 'the dock shows the open world');
}

// Draw: turning the tablet keeps the whole page instead of cropping it.
export async function runDrawKeepsWholePage({ boot, key, click, $, wait, ok }) {
  const { window: w } = boot();
  key(w, 'a'); await wait(350);
  click(w, $(w, '#tab-draw'));
  const c = $(w, '#draw-canvas');
  let rect = { left: 0, top: 0, width: 800, height: 400 };
  c.getBoundingClientRect = () => rect;
  w.eval('sizeDrawCanvas()');
  const pe = (type, x, y) => { const e = new w.MouseEvent(type, { bubbles: true, clientX: x, clientY: y }); e.pointerId = 7; return e; };
  c.dispatchEvent(pe('pointerdown', 700, 50));
  c.dispatchEvent(pe('pointermove', 760, 80));
  c.dispatchEvent(pe('pointerup', 760, 80));
  rect = { left: 0, top: 0, width: 400, height: 700 };      // turned upright
  w.eval('sizeDrawCanvas()');
  const page = () => w.eval('drawPage ? [drawPage.width, drawPage.height] : null');
  const p1 = page();
  ok(p1 && p1[0] >= 800 && p1[1] >= 400, 'turning the tablet keeps the part of the drawing that no longer fits');
  rect = { left: 0, top: 0, width: 800, height: 400 };      // turned back
  w.eval('sizeDrawCanvas()');
  const p2 = page();
  ok(p2 && p2[0] >= 800 && p2[1] >= 700, 'turning back keeps both shapes of the page');
  click(w, $(w, '#draw-new'));
  ok(w.eval('drawPage') === null, 'New page starts a fresh whole page');
}
