// The local controls drive west (+) and east (−) along the 120 m north track.
// Load route.js first. No grid, network dependency or persistence at runtime.
(function (data) {
  'use strict';
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  const mix = (a, b, t) => a + (b - a) * t;

  function ground(west) {
    if (!(west >= 174 && west <= 242)) throw new RangeError('Outside the display profile');
    const index = (west - 174) / 2;
    const i = Math.min(Math.floor(index), data.profile.length - 2);
    return mix(data.profile[i], data.profile[i + 1], index - i);
  }

  function path(west, raised) {
    if (!(west >= 180 && west <= 236)) throw new RangeError('Outside the driving track');
    // The lookup is denser near the two positions of grazing contact.
    let lo = 0, hi = data.rays.length - 1;
    while (hi - lo > 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (data.rays[mid][0] <= west) lo = mid;
      else hi = mid;
    }
    const a = data.rays[lo], b = data.rays[hi], mast = raised ? 1 : 0;
    const t = (west - a[0]) / (b[0] - a[0]);
    const margin = mix(a[1 + mast], b[1 + mast], t);
    let hitWest = null;
    if (margin <= 0) {
      // The first blocked sample can border a clear one. Never blend null
      // into a position at Eagle. Use the nearest available contact instead.
      const x = a[3 + mast], y = b[3 + mast];
      hitWest = x === null ? y : y === null ? x : mix(x, y, t);
    }
    return {margin, hitWest, tip: ground(west) + data.tips[mast], relayTip: data.relayTip};
  }

  function step({west, speed}, input, dt) {
    if (!(dt >= 0 && dt <= 1 / 30)) throw new RangeError('Advance at most 1/30 s per step');
    const grade = ground(west + 0.5) - ground(west - 0.5);
    // Resolve traction and gravity along the slope and project horizontally.
    // The automatic brake holds the parked rover even on the inner wall.
    const traction = input === 0 ? -Math.sign(speed) * 0.85 : Math.sign(input) * 0.65;
    const acceleration = 1.62 * (traction - grade) / (1 + grade * grade);
    let next = clamp(speed + acceleration * dt, -4, 4);
    if (input === 0 && speed * next <= 0) next = 0;
    const position = west + (speed + next) * dt / 2;
    if (position <= 180 && next <= 0) return {west: 180, speed: 0};
    if (position >= 236 && next >= 0) return {west: 236, speed: 0};
    return {west: clamp(position, 180, 236), speed: next};
  }

  globalThis.Course = Object.freeze({ground, path, step});
  if (typeof module !== 'undefined') module.exports = globalThis.Course;
})(globalThis.SignalRoute);
