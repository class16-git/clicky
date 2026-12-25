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

// Parcels: a finger sliding across the belt scans each parcel it passes.
export async function runParcelSwipe({ boot, key, click, $, wait, ok }) {
  const { window: w } = boot();
  key(w, 'a'); await wait(350);
  click(w, $(w, '#tab-parcels'));
  const pe = (type, el) => { const e = new w.MouseEvent(type, { bubbles: true, clientX: 10, clientY: 10 }); e.pointerId = 3; el.dispatchEvent(e); };
  const slots = () => [...w.document.querySelectorAll('#belt-row .parcel')];
  pe('pointerdown', slots()[0]);
  pe('pointermove', slots()[0]);
  ok(w.eval('state.parcels.truck.length') === 0, 'pressing on a parcel and wiggling does not scan it by itself');
  pe('pointermove', slots()[1]);
  ok(w.eval('state.parcels.truck.length') === 1, 'sliding onto the next parcel scans it');
  pe('pointermove', slots()[1]);
  ok(w.eval('state.parcels.truck.length') === 1, 'resting on the same spot scans only once');
  pe('pointermove', slots()[2]);
  pe('pointermove', slots()[3]);
  ok(w.eval('state.parcels.truck.length') === 3, 'a slide across the belt scans each parcel it passes');
  pe('pointerup', slots()[3]);
  click(w, slots()[3]);
  ok(w.eval('state.parcels.truck.length') === 3, 'the end of a slide is not counted again as a tap');
  await wait(500);
  click(w, slots()[0]);
  ok(w.eval('state.parcels.truck.length') === 4, 'a plain tap still scans a parcel');
}

// Clearer signals: the start screen shows the picked look, Parent settings can change it,
// the Terminal uses stars (the only lock is the grown-up's), and waves show only when waving.
export async function runClearerSignals({ boot, key, click, $, wait, ok }) {
  const { window: w } = boot();
  const css = [...w.document.querySelectorAll('style')].map(s => s.textContent).join('\n');
  ok(/body:not\(\.theme-space\) #home-screen\{background/.test(css), 'the start screen looks like the Daylight desk when Daylight is picked');
  ok(/\.meet-wave\{opacity:0/.test(css), 'colleagues do not show a wave before anyone waves');
  ok(!/Daddy/.test($(w, '.home-sub').textContent), 'the start line fits any grown-up');
  click(w, $(w, '#pill-space'));
  ok(w.document.body.classList.contains('theme-space') && $(w, '#pill-space').classList.contains('active'), 'picking Space on the start screen switches the look');
  ok(JSON.parse(w.localStorage.getItem('clickety.parent') || '{}').theme === 'space', 'the picked look is remembered with the parent settings');
  const ppDay = $(w, '#parent-panel [data-theme="daylight"]');
  ok(!!ppDay, 'Parent settings can change the desk look');
  click(w, ppDay);
  ok(!w.document.body.classList.contains('theme-space') && $(w, '#pill-daylight').classList.contains('active') && ppDay.classList.contains('is-on'), 'changing the look in Parent settings updates every switch');
  key(w, 'a'); await wait(350);
  click(w, $(w, '#tab-terminal'));
  ok([...w.document.querySelectorAll('.hk-step')].every(s => s.textContent === '☆'), 'Terminal mission steps are stars, not locks');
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

// Parent settings: where the browser has no full screen (iPhone Safari), say how to get it.
export async function runFullscreenHomeTip({ boot, $, ok }) {
  const shown = (w, id) => $(w, '#' + id).style.display !== 'none';
  {
    const { window: w } = boot();
    w.document.documentElement.requestFullscreen = undefined;
    w.document.documentElement.webkitRequestFullscreen = undefined;
    w.eval('setParentPanel(true)');
    ok(shown(w, 'pp-fs-home-row'), 'without full screen the panel says how to add BeezyKidz to the home screen');
    ok(!shown(w, 'pp-fs-on-row') && !shown(w, 'pp-fs-exit-row'), 'and offers no full screen button that cannot work');
    w.navigator.standalone = true;
    w.eval('syncFullscreenRow()');
    ok(!shown(w, 'pp-fs-home-row'), 'opened from the home screen icon, the tip is not shown');
  }
  {
    const { window: w } = boot();
    w.document.documentElement.requestFullscreen = () => Promise.resolve();
    w.eval('setParentPanel(true)');
    ok(!shown(w, 'pp-fs-home-row') && shown(w, 'pp-fs-on-row'), 'where full screen works, the usual "Turn on" row shows instead');
  }
}

// A device set to reduce motion starts in Calm mode, unless a parent already chose.
export async function runCalmFollowsDevice({ boot, $, ok }) {
  const reduce = on => q => ({ matches: on && /prefers-reduced-motion:\s*reduce/.test(q), media: q, addListener() {}, removeListener() {} });
  {
    const { window: w } = boot();
    w.localStorage.removeItem('clickety.parent');
    w.matchMedia = reduce(true);
    w.eval('loadSettings(); applySettings()');
    ok(w.eval('state.settings.calm') === true && w.document.body.classList.contains('calm'), 'a device set to reduce motion starts in Calm mode');
    ok($(w, '#pp-calm').textContent === 'On', 'and the Calm mode switch says On');
  }
  {
    const { window: w } = boot();
    w.localStorage.setItem('clickety.parent', JSON.stringify({ calm: false }));
    w.matchMedia = reduce(true);
    w.eval('loadSettings(); applySettings()');
    ok(w.eval('state.settings.calm') === false, "a parent's saved Calm choice wins over the device");
    w.localStorage.removeItem('clickety.parent');
  }
  {
    const { window: w } = boot();
    w.localStorage.removeItem('clickety.parent');
    w.matchMedia = reduce(false);
    w.eval('loadSettings(); applySettings()');
    ok(w.eval('state.settings.calm') === false, 'other devices start with Calm mode off as before');
  }
}
