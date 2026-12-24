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
