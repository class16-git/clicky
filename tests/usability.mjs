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
