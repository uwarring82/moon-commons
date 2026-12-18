// Continuous section along the oblique path to the relay, using only the
// columns crossed by the fan of possible rays. See SECTION.md.
(function (fan) {
  'use strict';
  const columns = fan.map(([row, cm, ...differences], i) => {
    const z = [cm / 100];
    for (const d of differences) z.push(z.at(-1) + d / 100);
    const bump = Math.exp(-0.5 * ((2*i - 56)/8)**2);
    return {row, z, bump};
  });

  function path(west, raised, bump = false) {
    if (!Number.isFinite(west) || west < 180 || west > 236) throw new RangeError('Outside track');
    // x and y in grid intervals east and north from (-236,120).
    const x0 = (236 - west)/2, dx = 160 - x0;
    const bulge = ((2*dx)**2 + 12**2) / (2 * 1737400);
    const westAt = t => west - 2*dx*t;
    function column(i, y) {
      const c = columns[i], v = y - c.row;
      const j = Math.min(Math.floor(v), c.z.length - 2);
      return c.z[j] + (v - j)*(c.z[j+1] - c.z[j]) + (bump ? c.bump : 0);
    }
    function ground(t) {
      const x = x0 + t*dx, i = Math.min(Math.floor(x), 159);
      const left = column(i, 6*t), right = column(i+1, 6*t);
      return left + (x-i)*(right-left) + bulge*t*(1-t);
    }
    const tip = ground(0) + (raised ? 3.5 : 1.5), relayTip = ground(1) + 3;
    const gap = t => tip*(1-t) + relayTip*t - ground(t);

    const cuts = [0, 1];
    for (let i = Math.floor(x0) + 1; i < 160; i++) cuts.push((i-x0)/dx);
    for (let j = 1; j < 6; j++) cuts.push(j/6);
    cuts.sort((a,b) => a-b);

    const points = [{t:0, z:ground(0)}];
    let margin = gap(0), minimumWest = west, hitWest = null;
    function visit(t, clearance) {
      if (clearance < margin) { margin = clearance; minimumWest = westAt(t); }
      if (clearance <= 0 && hitWest === null) {
        let lo = points.at(-1).t, hi = t;
        for (let i = 0; i < 42; i++) {
          const mid = (lo+hi)/2;
          if (gap(mid) > 0) lo = mid;
          else hi = mid;
        }
        hitWest = westAt(hi);
        if (hi < t) points.push({t:hi, z:ground(hi)});
      }
      points.push({t, z:ground(t)});
    }

    let a = 0, ga = margin;
    for (const b of cuts) {
      if (a === b) continue;
      const gb = gap(b);
      // Inside one cell, gap(s) = ga + linear*s + quadratic*s² for
      // s=(t-a)/(b-a). Only the xy term and curvature contribute to s².
      const mid = (a+b)/2, i = Math.floor(x0 + dx*mid), j = Math.floor(6*mid);
      const slope = k => fan[k][2 + j - fan[k][0]] / 100;
      const quadratic = (bulge - 6*dx*(slope(i+1) - slope(i))) * (b-a)**2;
      const linear = gb - ga - quadratic;
      const s = -linear / (2*quadratic);
      if (s > 0 && s < 1) {
        const t = a + s*(b-a);
        if (t > a && t < b) visit(t, gap(t));
      }
      visit(b, gb);
      a = b;
      ga = gb;
    }
    return {margin, hitWest, tip, relayTip, minimumWest, points};
  }

  globalThis.Course = Object.freeze({...globalThis.Course, path});
  if (typeof module !== 'undefined') module.exports = {path};
})(globalThis.SignalFan);
