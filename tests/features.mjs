// Feature tests, run by tests/smoke.mjs.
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
