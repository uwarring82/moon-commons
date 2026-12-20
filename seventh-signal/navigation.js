// Apparent, geometric discs at the Trial 06 spacecraft, in its launch frame.
// Kilometres, elapsed seconds, angles in degrees. No light time or refraction.
(() => {
  'use strict';
  const coast = typeof module === 'undefined' ? globalThis.Coast : require('../sixth-signal/coast.js');
  const sky = globalThis.Sky06;
  const rad = Math.PI / 180, lunarRadius = 1737.4, earthRadius = 6378;
  const field = 60, limit = 200;

  // The final three columns of each Trial 06 knot are the geocentric Sun.
  // Use the same local cubic interpolation as Coast.moon, including ghost knots.
  function sunlight(id, t, r) {
    const k = sky[id].knots, j = Math.floor(t / 10800), u = t / 10800 - j;
    const w = [-u*(u-1)*(u-2)/6, (u+1)*(u-1)*(u-2)/2,
      -(u+1)*u*(u-2)/2, (u+1)*u*(u-1)/6];
    const s = r.map((x, i) => w.reduce((sum, a, n) => sum + a*k[j+n][i+3], -x));
    const length = coast.norm(s);
    return s.map(x => x / length);
  }

  function disc(vector, radius) {
    const distance = coast.norm(vector);
    // At the launch pad the spherical Earth approximation can enclose the observer.
    return {dir: vector.map(x => x / distance), distance,
      radius: Math.asin(Math.min(1, radius / distance)) / rad};
  }

  function visibility(back, front, separation) {
    if (back.distance <= front.distance || separation >= back.radius + front.radius) return 'clear';
    return separation + back.radius <= front.radius ? 'hidden' : 'partial';
  }

  function observe(id, t, corrected = true) {
    const {r} = coast.state(id, t, corrected);
    const moon = disc(coast.sub(coast.moon(id, t), r), lunarRadius);
    const earth = disc(r.map(x => -x), earthRadius);
    const dot = moon.dir.reduce((sum, x, i) => sum + x * earth.dir[i], 0);
    const separation = Math.acos(Math.max(-1, Math.min(1, dot))) / rad;
    return {moon, earth, sun: sunlight(id, t, r), separation, gap: separation - moon.radius,
      earthView: visibility(earth, moon, separation), moonView: visibility(moon, earth, separation)};
  }

  // The instrument centres itself for a reading. Test fit before quantisation.
  function measure({moon, moonView}) {
    const diameter = 2 * moon.radius;
    const clipped = diameter > field, occulted = moonView !== 'clear';
    if (clipped || occulted) return {clipped, occulted, angle: null, low: null,
      high: null, width: null, ready: false};
    const angle = Math.round(diameter);
    const range = a => lunarRadius / Math.sin(a * rad / 2);
    const low = range(Math.min(field, angle + 0.5));
    const high = range(Math.max(0, angle - 0.5));
    // Width is rounded independently for display. Compare unrounded distances.
    return {clipped, occulted, angle, low: Math.round(low), high: Math.round(high),
      width: Math.round(high - low), ready: high - low <= limit};
  }

  function targetError(id, corrected = true) {
    const {end, target} = sky[id];
    const {r} = coast.state(id, end, corrected);
    return coast.norm(coast.sub(coast.sub(r, coast.moon(id, end)), target));
  }

  const api = Object.freeze({observe, measure, targetError, field, limit});
  if (typeof module !== 'undefined') module.exports = api;
  else globalThis.Navigation07 = api;
})();
