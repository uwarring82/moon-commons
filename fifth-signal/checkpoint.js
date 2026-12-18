// A bookmark carries replay instructions only. Flight derives the energy,
// events, delivery and outcome. Opening a bookmark never starts the clock.
(() => {
  'use strict';
  const {version, start, act, advance} = globalThis.Flight;

  function encode(state, rate) {
    const phase = state.phase === 'flying' ? 'paused' : state.phase;
    return [version, state.route ?? 'out', state.ms, phase, rate].join('~');
  }

  function decode(code) {
    if (typeof code !== 'string' || code.length > 64) return null;
    const match = /^([\w.-]+)~(out|fast|coast)~(\d{1,9})~(ready|paused|choice|landed|empty|won)~(1|3600|14400)$/.exec(code);
    if (!match || match[1] !== version) return null;
    const [, , route, time, phase, speed] = match;
    const ms = Number(time), rate = Number(speed);
    let state = start();
    if (phase !== 'ready') state = advance(act(state, 'launch'), ms, 1);
    if (state.phase === 'choice' && route !== 'out') {
      state = advance(act(state, route), ms - state.ms, 1);
    }
    // A wait spends energy, so even a far-future timestamp stops at depletion.
    while (state.phase === 'landed' && state.ms < ms) state = act(state, 'wait');
    if (phase === 'won') state = act(state, 'relay');
    state = act(state, 'pause');
    // Reject non-canonical and unreachable checkpoints, including a false win.
    return encode(state, rate) === code ? {state, rate} : null;
  }

  globalThis.Checkpoint = Object.freeze({encode, decode});
  if (typeof module !== 'undefined') module.exports = globalThis.Checkpoint;
})();
