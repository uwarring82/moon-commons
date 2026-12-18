const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const audit = require('../docs/checks/ray-audit.json');
require('../first-signal/route.js');
const original = require('../first-signal/model.js');
require('./fan.js');
const {path} = require('./section.js');

const close = (a,b,tolerance = 5.01e-7) =>
  assert.ok(Math.abs(a-b) < tolerance, a + ' differs from ' + b);

test('both heights at all three stops, including the +1 m ridge scenario', () => {
  assert.equal(Course.path, path);
  for (const row of audit.paths) {
    const west = -row.rover_en_m[0], raised = row.tip_m === 3.5;
    const ray = path(west, raised), ref = row.methods.bilinear;
    close(ray.tip, original.ground(west) + row.tip_m);
    close(ray.relayTip, SignalRoute.relayTip);
    close(ray.margin, ref.clearance_m);
    close(ray.minimumWest, -ref.minimum_en_m[0]);
    if (ref.first_hit_en_m === null) assert.equal(ray.hitWest, null);
    else close(ray.hitWest, -ref.first_hit_en_m[0]);
    close(path(west, raised, true).margin, row.bilinear_stress.ridge_minus_plus_m[1]);
  }
  close(path(180, false, true).tip - path(180, false).tip, 1);
});

test('each chart contains the endpoints, exact minimum and first contact when blocked', () => {
  for (let cm = 18000; cm <= 23600; cm += 10) for (const raised of [false,true]) {
    const west = cm/100;
    const {tip, relayTip, margin, hitWest, minimumWest, points} = path(west, raised);
    assert.equal(points[0].t, 0);
    assert.equal(points.at(-1).t, 1);
    let minimum = Infinity, hit = null;
    for (let i=0; i<points.length; i++) {
      const {t,z} = points[i];
      if (i) assert.ok(t > points[i-1].t && (t-points[i-1].t)*(west+84) <= 2+1e-12);
      const gap = tip*(1-t) + relayTip*t - z;
      assert.ok(Number.isFinite(gap));
      if (gap < minimum) {
        minimum = gap;
        if (gap === margin) close(west - (west+84)*t, minimumWest);
      }
      if (hit === null && gap <= 1e-10) {
        close(gap, 0, 1e-10);
        hit = west - (west+84)*t;
      }
    }
    close(minimum, margin, 1e-12);
    if (hitWest === null) assert.equal(hit, null);
    else close(hit, hitWest);
  }
});

test('an interior obstruction can be hidden between two clear cell boundaries', () => {
  // Synthetic 180 m saddle corner north of C. No such post in the real data.
  const fan = Array.from({length:161}, () => [0,0,0,0,0,0,0,0]);
  fan[0][2] = 18000;
  const context = {SignalFan: fan};
  runInNewContext(readFileSync(require.resolve('./section.js'),'utf8'), context);
  const ray = context.Course.path(236, false);
  // In the first cell u = 160*t. Ground height is 180*(1-u)*6*t plus bulge.
  const bulge = (320**2 + 12**2) / (2 * 1737400);
  const a = 180*6/160 + bulge/160**2, b = (1.5 - 180*6 - bulge)/160;
  assert.ok(1.5 + b + a > 0 && ray.margin < 0);
  close(ray.margin, 1.5 - b*b/(4*a), 1e-12);
  close(ray.minimumWest, 236 + b/a, 1e-12);
  close(ray.hitWest, 236 + (b + Math.sqrt(b*b-6*a))/a, 1e-12);
});

test('grazing cases use the continuous result, Trial 01 remains available', () => {
  for (const [west, raised] of [[201.48,false],[201.49,false],[201.50,false],[217.62,true]]) {
    assert.ok(original.path(west, raised).margin > 0);
    assert.ok(path(west, raised).margin < 0);
  }
  for (const west of [179.999,236.001,NaN,Infinity]) assert.throws(() => path(west,false), RangeError);
});
