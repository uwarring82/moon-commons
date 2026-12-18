const {test} = require('node:test');
const assert = require('node:assert/strict');
const audit = require('../docs/checks/ray-audit.json');
require('../second-signal/fan.js');
require('../second-signal/section.js');
const {evaluate} = require('./kit.js');

// Independent check. Minimise distance along the finite centreline to
// each closed rectangle by convex search, then subtract the rod radius.
function clearance(x, left, length, angle) {
  const dx = (left ? -1 : 1) * Math.cos(angle), dz = Math.sin(angle);
  function distance(right, bottom, top) {
    function gap(s) {
      const X = x + s * dx, Z = 1 + s * dz;
      return Math.hypot(Math.max(.55-X, 0, X-right), Math.max(bottom-Z, 0, Z-top));
    }
    let a = 0, b = length;
    for (let i = 0; i < 60; i++) {
      const step = (b-a)/3;
      if (gap(a+step) < gap(b-step)) b -= step;
      else a += step;
    }
    return gap((a+b)/2);
  }
  const tip = x + length * dx;
  return Math.min(x, tip, 3.3-x, 3.3-tip, distance(1.38,.92,1.55), distance(1.77,1.55,1.68)) - .04;
}

test('all eight assemblies agree with independent stow, sweep and extension checks', () => {
  const outcomes = [];
  for (const tall of [false,true]) for (const rear of [false,true]) for (const left of [false,true]) {
    const b = evaluate({tall,rear,left});
    const x = rear ? 2.65 : 1.65, length = tall ? .95 : .50;
    assert.equal(b.x, x);
    assert.equal(b.length, length);
    assert.equal(b.extended, tall ? 2.5 : .5);
    const gap = a => clearance(x, left, length, a);
    assert.equal(b.fit, gap(0) > 0);
    if (!b.fit) {
      assert.equal(b.angle, 0);
      assert.equal(b.deploy, false);
    } else {
      for (let step = 0; step < 180; step++) assert.ok(gap(step * b.angle / 180) > 0);
      if (b.deploy) {
        assert.equal(b.angle, Math.PI/2);
        assert.ok(clearance(x, left, b.extended, b.angle) > 0);
      } else {
        assert.ok(Math.abs(gap(b.angle)) < 1e-9);
        assert.ok(gap(b.angle - 1e-5) > 0 && gap(b.angle + 1e-5) < 0);
      }
    }
    if (!b.deploy) assert.equal(b.margin, null);
    else {
      assert.equal(b.reason, null);
      const ref = audit.paths.find(r => r.stop === 'B' && r.tip_m === 1 + b.extended);
      assert.ok(Math.abs(b.margin - ref.methods.bilinear.clearance_m) < 5.01e-7);
    }
    outcomes.push(b.reason ?? (b.margin > 0 ? 'reply' : 'blocked'));
  }
  assert.deepEqual(outcomes, ['blocked','seat','blocked','blocked','canopy','seat','tail','reply']);
});

test('incomplete or non-boolean choices cannot silently select a build', () => {
  assert.equal(globalThis.Kit.evaluate, evaluate);
  for (const key of ['tall','rear','left']) for (const value of [undefined,0,'false',null]) {
    assert.throws(() => evaluate({tall:false,rear:true,left:true,[key]:value}), TypeError);
  }
});
