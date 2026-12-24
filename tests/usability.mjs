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
