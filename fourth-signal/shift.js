// Trial 04. Each shift changes exactly one part. A mechanical failure stays
// on the bench. A working assembly can pass on even if its radio is blocked.
(() => {
  'use strict';
  const keys = ['tall', 'rear', 'left'];
  const limit = 3;

  function match(parts, expected) {
    for (const p of [parts, expected]) {
      if (!p || !keys.every(k => Object.hasOwn(p, k) && typeof p[k] === 'boolean')) {
        throw new TypeError('Expected boolean tall, rear and left choices');
      }
    }
    return keys.every(k => parts[k] === expected[k]);
  }

  function snapshot(parts, moves, margin) {
    const outcome = margin > 0 ? 'won' : moves.length === limit ? 'exhausted' : 'playing';
    return Object.freeze({parts:Object.freeze(parts), moves:Object.freeze(moves), outcome, margin});
  }

  function start() {
    const parts = {tall:false, rear:false, left:false};
    return snapshot(parts, [], globalThis.Kit.evaluate(parts).margin);
  }

  function change(state, key) {
    if (state.outcome !== 'playing') throw new RangeError('No shifts remaining');
    if (!keys.includes(key)) throw new TypeError('Unknown change');
    const parts = Object.freeze({...state.parts, [key]:!state.parts[key]});
    const kit = Object.freeze(globalThis.Kit.evaluate(parts));
    const accepted = kit.fit && kit.deploy;
    const next = accepted ? snapshot(parts, [...state.moves, key], kit.margin) : state;
    return Object.freeze({parts, kit, accepted, next});
  }

  // Reconstruct from accepted changes only. Never take a claimed outcome
  // or gap from a handover card.
  function resume(moves) {
    if (!Array.isArray(moves)) throw new TypeError('Expected a list of changes');
    if (moves.length > limit) throw new RangeError('Too many shifts');
    let state = start();
    for (const key of moves) {
      const trial = change(state, key);
      if (!trial.accepted) throw new RangeError('Cannot hand over a mechanical failure');
      state = trial.next;
    }
    return state;
  }

  function test(state, key) {
    const replay = resume(state.moves);
    if (!match(state.parts, replay.parts) || state.outcome !== replay.outcome || state.margin !== replay.margin) {
      throw new RangeError('Build and shift history disagree');
    }
    return change(state, key);
  }

  globalThis.Shift = Object.freeze({start, test, resume, match});
  if (typeof module !== 'undefined') module.exports = globalThis.Shift;
})();
