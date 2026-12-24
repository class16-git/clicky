// Usability pass tests (2026-12-24). Re-exported by tests/features.mjs, run by tests/smoke.mjs.

// Every Notes and Draw tool stays on screen on a phone.
export async function runToolbarsFit({ boot, ok }) {
  const { window: w } = boot();
  const css = [...w.document.querySelectorAll('style')].map(s => s.textContent).join('\n');
  ok(/#paper-world \.docs-toolbar,#draw-world \.draw-tools\{flex-wrap:wrap/.test(css), 'Notes and Draw toolbars wrap instead of scrolling sideways');
  ok(/#paper-world \.docs-sep,#draw-world \.draw-sep\{flex-basis:100%/.test(css), 'on narrow screens the stickers and Draw tools get their own row');
}
