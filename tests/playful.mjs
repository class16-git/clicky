// Snappy taps, louder sounds, the Music world and the bee friend (2 Jan 2027).
export async function runPlayful({ boot, key, click, $, wait, ok }) {
  const pdown = (w, el, type = 'pointerdown', id = 1, x = 50, y = 300) => {
    const e = new w.MouseEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y });
    Object.defineProperty(e, 'pointerId', { value: id });
    Object.defineProperty(e, 'pointerType', { value: 'touch' });
    el.dispatchEvent(e);
  };

  // ---- a press answers at once ----
  {
    const { window: w } = boot();
    key(w, 'a'); await wait(350);
    const bold = $(w, '#btn-bold');
    pdown(w, bold);
    ok(bold.classList.contains('pressing'), 'a button squishes the moment a finger lands');
    pdown(w, bold, 'pointerup');
    ok(!bold.classList.contains('pressing'), 'and lets go when the finger lifts');
    const css = w.document.querySelector('style').textContent;
    ok(!/\.bar-btn:active,\.docs-btn:active[^}]*scale\(\.92\)/.test(css), 'the old release-only squish is gone');
    ok(/@media \(hover:hover\)\{\.react-btn:hover/.test(css), 'reaction buttons do not stay big after a tap on a phone');
    ok(!/#draw-world \.draw-tools,#draw-world \.draw-gallery\{[^}]*backdrop-filter/.test(css), 'Draw toolbars no longer blur the page behind them while she paints');
    ok(/body:not\(\.motion-on\) \*\{animation:none!important/.test(css), 'reduce-motion devices stay still unless a parent turns Calm off');
  }

  // ---- sound switch in the top bar ----
  {
    const { window: w } = boot();
    key(w, 'a'); await wait(350);
    const m = $(w, '#mute-btn');
    ok(!!m && m.textContent === '🔊' && m.getAttribute('aria-label') === 'Sound on', 'the top bar has a sound switch, on to start');
    click(w, m);
    ok(w.eval('state.settings.soundOn') === false && m.textContent === '🔇', 'one tap mutes');
    ok($(w, '#pp-sound').textContent === 'Off', 'the Parent settings sound switch agrees');
    ok(JSON.parse(w.localStorage.getItem('clickety.parent')).soundOn === false, 'mute is remembered');
    click(w, m);
    ok(w.eval('state.settings.soundOn') === true && m.textContent === '🔊', 'another tap unmutes');
    ok(w.eval('state.settings.vibrateOn') === true, 'the little buzz is on to start');
    click(w, $(w, '#pp-vibrate'));
    ok(w.eval('state.settings.vibrateOn') === false && JSON.parse(w.localStorage.getItem('clickety.parent')).vibrateOn === false, 'a parent can turn the buzz off, and it is remembered');
  }

  // ---- every voice makes a sound ----
  {
    const { window: w } = boot();
    let starts = 0;
    const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });
    const node = () => ({ connect() {}, disconnect() {}, start() { starts++; }, stop() {}, frequency: param(), detune: param(), gain: param(),
      threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), type: '', buffer: null });
    w.AudioContext = function () {
      return { state: 'running', currentTime: 0, sampleRate: 8000, destination: {}, resume() { return Promise.resolve(); },
        createOscillator: node, createGain: node, createBiquadFilter: node, createBufferSource: node, createDynamicsCompressor: node,
        createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }) };
    };
    w.eval('sound.unlock()');
    const voices = ['pop','boop','chime','whoosh','boing','buzz','giggle','drum','clap','bell','note','yay','happy'];
    const silent = voices.filter(v => { const before = starts; w.eval('sound.play(' + JSON.stringify(v) + ', 440)'); return starts === before; });
    ok(silent.length === 0, 'every sound voice plays (' + (silent.join(',') || 'all good') + ')');
    ok(w.eval('SOUND_BOOST') > 1, 'sounds are louder than before for phone speakers');
  }

  // ---- Music ----
  {
    const { window: w } = boot();
    key(w, 'a'); await wait(350);
    click(w, $(w, '#bar-music'));
    ok($(w, '#music-world').classList.contains('active') && w.eval('state.world') === 'music', 'the dock opens Music');
    ok($(w, '#world-badge-name').textContent === 'Music', 'the top bar says Music');
    ok(w.document.querySelectorAll('#music-world .pad.bar').length === 8, 'Music has eight xylophone bars');
    ok(w.document.querySelectorAll('#music-world .pad.fun').length === 4, 'and four fun sounds');
    const bar = $(w, '#music-world .pad[data-pad="2"]');
    pdown(w, bar);
    ok(bar.classList.contains('lit'), 'a bar lights up the moment a finger lands');
    ok(JSON.stringify(w.eval('state.music.song')) === '["2"]', 'the note is kept for her song');
    pdown(w, bar, 'pointerup');
    click(w, $(w, '#music-world .pad[data-pad="drum"]'));      // keyboard Enter or Space
    ok(w.eval('state.music.song.length') === 2, 'a focused pad plays from the keyboard too');
    ok(w.document.querySelectorAll('#song-dots i').length === 2, 'each sound shows as a dot');
    'cat'.split('').forEach(k => key(w, k)); await wait(800);
    ok(w.eval('state.music.song.length') === 5, 'a keyboard burst plays three bars');
    for (let i = 0; i < 20; i++) click(w, $(w, '#music-world .pad[data-pad="1"]'));
    ok(w.eval('state.music.song.length') === 16, 'her song keeps the last sixteen sounds');
    click(w, $(w, '#song-play'));
    ok(w.eval('state.music.playing') === true && $(w, '#song-play').classList.contains('busy'), '▶️ plays her song back');
    click(w, $(w, '#music-world .pad[data-pad="3"]'));
    ok(w.eval('state.music.song.length') === 16 && w.eval('state.music.song[15]') === '1', 'tapping during playback does not change the song');
    await wait(16 * 300 + 400);
    ok(w.eval('state.music.playing') === false && w.eval('state.session.celebrated') === true, 'a finished replay counts as finished work');
  }

  // ---- bee friend ----
  {
    const { window: w } = boot();
    key(w, 'a'); await wait(350);
    ok(w.eval('maybeBee(true)') === true && !!$(w, '.bee-friend'), 'a bee flies across the desk');
    ok(w.eval('maybeBee(true)') === false, 'only one bee at a time');
    click(w, $(w, '.bee-friend'));
    ok(w.eval('bee.caught') === 1 && $(w, '#honey').hidden === false && $(w, '#honey-count').textContent === '1', 'catching it fills a honey pot in the top bar');
    await wait(900);
    ok(!$(w, '.bee-friend'), 'the caught bee flies away');
    ok(w.eval('maybeBee(true)') === false, 'the next bee waits a while');
    w.eval('state.settings.calm = true; bee.last = 0');
    ok(w.eval('maybeBee(true)') === false, 'no bee in Calm mode');
    w.eval('state.settings.calm = false');
    w.eval('openGrownup()');
    ok(w.eval('maybeBee(true)') === false, 'no bee over the grown-up sum');
    w.eval('closeGrownup(); resetSession()');
    ok(w.eval('bee.caught') === 0 && $(w, '#honey').hidden === true, 'Reset session empties the honey pot');
  }
}
