// Feature tests, run by tests/smoke.mjs.
export * from './usability.mjs';
export * from './playful.mjs';
export async function run({ boot, key, click, $, wait, ok }) {
  // ---- Draw ----
  {
    const { window: w } = boot();
    key(w, 'a'); await wait(350);
    click(w, $(w, '#tab-draw'));
    ok($(w, '#draw-world').classList.contains('active'), 'Draw world opens');
    const c = $(w, '#draw-canvas');
    c.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 300 });
    const pe = (type, x, y) => { const e = new w.MouseEvent(type, { bubbles: true, clientX: x, clientY: y }); e.pointerId = 1; return e; };
    c.dispatchEvent(pe('pointerdown', 10, 10));
    c.dispatchEvent(pe('pointermove', 50, 50));
    c.dispatchEvent(pe('pointerup', 50, 50));
    ok(w.eval('state.draw.marks') > 0, 'a finger stroke leaves a mark');
    click(w, $(w, '#draw-new'));
    ok(w.document.querySelectorAll('.draw-thumb').length === 1, 'New page keeps the drawing in the gallery');
    ok(w.eval('state.draw.marks') === 0, 'New page starts a clean sheet');
    ok(w.eval('state.session.celebrated') === true, 'finishing a drawing counts as finished work');
    click(w, $(w, '#draw-new'));
    ok(w.document.querySelectorAll('.draw-thumb').length === 1, 'an empty page is not added to the gallery');
    'zxcvb'.split('').forEach(k => key(w, k)); await wait(350);
    ok(w.eval('state.draw.marks') === 1, 'a keyboard smash in Draw stamps exactly one sticker');
    click(w, $(w, '#draw-stamp'));
    ok(w.eval('state.draw.stampMode') === true, 'sticker button turns stickers on');
    c.dispatchEvent(pe('pointerdown', 100, 100));
    ok(w.eval('state.draw.marks') === 2, 'a tap with stickers on places one sticker');
    click(w, w.document.querySelectorAll('#draw-tools .pot')[3]);
    ok(w.eval('state.draw.stampMode') === false && w.eval('state.draw.color') === '#22c55e', 'a colour pot goes back to painting');
    click(w, $(w, '.draw-thumb'));
    ok(w.document.querySelectorAll('.draw-thumb').length === 1, 'opening a drawing swaps it with the easel page');
    click(w, $(w, '#tab-call'));
    click(w, $(w, '#btn-share'));
    ok(!$(w, '#share-pic').hidden, 'sharing in Call shows the drawing');
  }
}

export async function runLock({ boot, key, click, $, wait, ok }) {
  const { window: w } = boot();
  key(w, 'a'); await wait(350);
  click(w, $(w, '#lock-btn'));
  ok($(w, '#grownup').classList.contains('on'), 'the lock asks a grown-up sum');
  // a toddler mashing digits does not get through
  'qwe'.split('').forEach(k => key(w, k));
  ok($(w, '#docs-area').textContent === '', 'keys do not reach the desk while the sum is open');
  for (let i = 0; i < 3; i++) { click(w, $(w, '[data-d="1"]')); click(w, $(w, '.gu-key.ok')); }
  ok(!$(w, '#grownup').classList.contains('on') && !$(w, '#parent-panel').classList.contains('on'), 'three wrong answers go quietly back to the desk');
  click(w, $(w, '#lock-btn'));
  const ans = String(w.eval('lockState.q.answer'));
  ans.split('').forEach(d => key(w, d)); key(w, 'Enter');
  ok($(w, '#parent-panel').classList.contains('on'), 'the right answer opens the parent settings');
  // sticky full screen: browser drops it, next tap asks again
  let asked = 0;
  w.document.documentElement.requestFullscreen = () => { asked++; return Promise.resolve(); };
  w.eval('lockState.wanted = true; state.screen = "desk"; setParentPanel(false);');
  w.document.dispatchEvent(new w.Event('fullscreenchange'));
  ok(w.eval('lockState.reenter') === true, 'leaving full screen by the browser is noticed');
  w.document.dispatchEvent(new w.MouseEvent('pointerup', { bubbles: true }));
  ok(asked === 1, 'the next tap goes back to full screen');
  w.eval('leaveFullscreen()');
  w.document.dispatchEvent(new w.Event('fullscreenchange'));
  w.document.dispatchEvent(new w.MouseEvent('pointerup', { bubbles: true }));
  ok(asked === 1, 'after a grown-up leaves, full screen stays off');
}

export async function runParcels({ boot, key, click, $, wait, ok }) {
  const { window: w } = boot();
  key(w, 'a'); await wait(350);
  click(w, $(w, '#tab-parcels'));
  ok(w.document.querySelectorAll('.parcel').length === 4, 'the belt shows four parcels');
  click(w, $(w, '.parcel'));
  ok(w.document.querySelectorAll('.slot.full').length === 1, 'a tapped parcel is loaded on the truck');
  ok(w.document.querySelectorAll('.parcel').length === 4, 'the belt refills');
  'asdfgh'.split('').forEach(k => key(w, k)); await wait(350);
  ok(w.document.querySelectorAll('.slot.full').length === 2, 'a keyboard smash loads exactly one parcel');
  for (let i = 0; i < 4; i++) click(w, $(w, '.parcel'));
  ok(w.eval('state.parcels.sending') === true, 'a full truck drives off');
  click(w, $(w, '.parcel'));
  ok(w.eval('state.parcels.truck.length') === 6, 'no loading while the truck is away');
  await wait(1600);
  ok(w.document.querySelectorAll('#delivered span').length === 1 && w.document.querySelectorAll('.slot.full').length === 0, 'a sent truck leaves a tick and an empty truck comes back');
  ok(w.eval('state.session.celebrated') === true, 'a delivery counts as finished work');
}

export async function runPolish({ boot, key, click, $, wait, ok }) {
  const { window: w } = boot();
  key(w, 'a'); await wait(350);
  click(w, $(w, '[data-action="docs-sticker"]'));
  ok($(w, '#docs-area').textContent.includes('⭐'), 'a Notes sticker lands on the page');
  ok(w.document.activeElement !== $(w, '#docs-area'), 'a sticker tap does not open the tablet keyboard');
  click(w, $(w, '#bar-parcels'));
  ok($(w, '#world-badge-icon').textContent === '📦', 'the top bar shows which world is open');
  click(w, $(w, '#bar-call'));
  click(w, $(w, '#tile-0'));
  ok($(w, '#tile-self .tile-reaction') && $(w, '#tile-0').classList.contains('speaking'), 'tapping a colleague makes them answer');
  await wait(600);
  ok(!!$(w, '#tile-0 .tile-reaction'), 'the colleague reacts back');
}

export async function runHacker({ boot, key, click, $, wait, ok }) {
  const { window: w } = boot();
  key(w, 'a'); await wait(350);
  click(w, $(w, '#tab-terminal'));
  ok(w.document.querySelectorAll('.hk-key').length === 8, 'the hacker console has eight command keys');
  ok($(w, '#terminal-world').classList.contains('active') && w.getComputedStyle($(w, '#terminal-world')).position === 'absolute', 'the console fills the whole screen (no white gap)');
  w.eval('state.settings.calm = true');
  const keys = w.document.querySelectorAll('.hk-key');
  for (let i = 0; i < 3; i++) click(w, keys[i]);
  click(w, keys[3]);
  ok(w.eval('hk.queue.length') <= 3, 'taps queue up to three commands, no pile-up');
  await wait(400);
  for (let i = 0; i < 4; i++) { click(w, keys[i]); await wait(100); }
  await wait(1500);
  ok(w.eval('state.terminal.missionsDone') >= 1, 'five commands finish a mission');
  ok(w.eval('state.session.celebrated') === true, 'a finished mission counts as finished work');
  ok(w.document.querySelectorAll('.hk-line').length <= 80, 'the console keeps a bounded number of lines');
  ok(w.eval('timers.jobs.length') < 10, 'finished console timers are released');
  const scr = $(w, '#hk-screen');
  ok(scr.lastElementChild && scr.lastElementChild.classList.contains('hk-tail'), 'a spacer keeps the newest line clear of the keys');
  ok(scr.lastElementChild.previousElementSibling.classList.contains('hk-prompt'), 'the prompt is the last line before the spacer');
  ok(w.eval('typeof hkWatch') === 'function' && w.eval('hkPin.watching') === true, 'the console keeps itself pinned to the newest line');
  click(w, $(w, '#tab-paper')); click(w, $(w, '#tab-terminal'));
  ok(w.eval('state.world') === 'terminal', 'coming back to the console works');
  ok(w.document.title === 'BeezyKidz' && $(w, '.hk-title').textContent === 'BEEZYKIDZ-OS', 'the app is called BeezyKidz');
  ok($(w, '.hk-prompt .ps').textContent.includes('kid@beezykidz'), 'the prompt uses the new name');
}

export async function runFreshPass({ boot, key, click, $, wait, ok }) {
  const { window: w } = boot();
  key(w, 'a'); await wait(350);
  'abc'.split('').forEach(k => key(w, k)); await wait(350);
  ok($(w, '#docs-count').textContent.includes('3'), 'Notes shows how many letters she wrote');
  click(w, $(w, '#tab-draw'));
  ok(!!$(w, '.pot.eraser'), 'Draw has an eraser');
  click(w, $(w, '.pot.eraser'));
  ok(w.eval('state.draw.color') === '#ffffff', 'the eraser paints with the paper colour');
  click(w, $(w, '#tab-parcels'));
  click(w, $(w, '.parcel'));
  ok($(w, '#scanner').classList.contains('beam'), 'the scanner shines when a parcel is scanned');
  click(w, $(w, '#tab-call'));
  ok($(w, '.live-badge').textContent.includes('LIVE'), 'the call shows a green LIVE pill');
}

export async function runTypeTune({ boot, ok }) {
  const { window: w } = boot();
  const tune = t => JSON.stringify(w.eval('typeTune(' + JSON.stringify(t) + ')'));
  const scale = w.eval('TYPE_NOTES');
  ok(tune('cat') === tune('cat'), 'the same word in Notes always plays the same tune');
  ok(tune('cat') !== tune('dog'), 'a different word plays a different tune');
  ok(tune('Cat') === tune('cat'), 'capital letters sing the same notes');
  const long = w.eval('typeTune("asdfghjkl")');
  ok(long.length === 3 && long.every(f => scale.includes(f)), 'a long smash plays at most three notes, all on the scale');
  ok(w.eval('typeTune("   ").length') === 2, 'only spaces still makes a typing sound');
}
