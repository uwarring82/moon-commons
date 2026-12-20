'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {observe, measure, targetError} = require('./navigation.js');
const timeline = require('../sixth-signal/timeline.js');
const coast = require('../sixth-signal/coast.js');
const before = (id, corrected, minutes) => observe(id, Sky06[id].end - 60 * minutes, corrected);

test('Sight lines use spacecraft-relative positions in the Trial 06 frame', () => {
  for (const id of [11, 17]) {
    const t = 3 * 10800, {r} = coast.state(id, t);
    const {earth, moon, sun} = observe(id, t);
    const knot = Sky06[id].knots[4]; // first knot precedes launch by three hours
    const vector = p => p.dir.map(x => x * p.distance);
    const sunlight = coast.sub(knot.slice(3), r);
    assert.ok(coast.norm(coast.add(vector(earth), r)) < 1e-8);
    assert.ok(coast.norm(coast.sub(coast.add(vector(moon), r), knot.slice(0, 3))) < 1e-8);
    assert.ok(coast.norm(coast.sub(sun, sunlight.map(x => x / coast.norm(sunlight)))) < 1e-12);
  }
});

test('Both branches share a sighting at the impulse and separate by the scheduled ignition', () => {
  for (const id of [11, 17]) {
    const {mid} = Sky06[id];
    assert.deepEqual(observe(id, mid, false), observe(id, mid, true));
    assert.ok(targetError(id, true) < 0.001);
    assert.equal(Math.round(targetError(id, false)), id === 11 ? 1618 : 636);
  }
});

test('Angular measurements and interval widths on both final approaches', () => {
  for (const [id, corrected, angles, widths] of [
    [11, true, [30, 37, 50], [219, 143, 77]],
    [11, false, [35, 46, null], [160, 91, null]],
    [17, true, [31, 38, 51], [205, 135, 74]],
    [17, false, [29, 36, 47], [234, 151, 87]]
  ]) {
    const shots = [60, 45, 30].map(m => measure(before(id, corrected, m)));
    assert.deepEqual(shots.map(s => s.angle), angles);
    assert.deepEqual(shots.map(s => s.width), widths);
    assert.deepEqual(shots.map(s => s.ready), widths.map(w => w !== null && w <= 200));
    assert.equal(measure(before(id, corrected, 15)).clipped, true);
  }
  const {low, high} = measure(before(11, true, 45));
  assert.deepEqual([low, high], [5405, 5548]);
});

test('An exact fit caps the inferred angle, even slight clipping invalidates a sighting', () => {
  const shot = radius => measure({moon: {radius}, moonView: 'clear'});
  assert.deepEqual(shot(29.8), shot(30));
  assert.equal(shot(30).low, 3475);
  assert.equal(shot(30.01).clipped, true);
  assert.equal(shot(30.01).angle, null);
  assert.equal(shot(30.01).ready, false);
});

test('Earth can hide the Moon during parking, never the reverse', () => {
  for (const [time, status] of [[2923, 'partial'], [3000, 'hidden']]) {
    const view = observe(11, time);
    assert.equal(view.moonView, status);
    assert.equal(view.earthView, 'clear');
    assert.equal(measure(view).occulted, true);
    assert.equal(measure(view).width, null);
  }
});

test('Distinguish clear, partial and hidden Earth, including the opposite ordering on Apollo 17', () => {
  assert.equal(before(11, true, 15).gap.toFixed(1), '26.8');
  assert.equal(before(11, false, 15).gap.toFixed(1), '-21.0');
  assert.equal(before(11, true, 8.5).earthView, 'partial');
  assert.equal(before(11, false, 20).earthView, 'partial');
  for (const id of [11, 17]) {
    assert.equal(before(id, true, 10).earthView, id === 11 ? 'clear' : 'hidden');
    assert.equal(before(id, false, 10).earthView, id === 11 ? 'hidden' : 'clear');
  }
});

test('At every flight event and throughout approach, directions are finite and ranges agree', () => {
  for (const id of [11, 17]) for (const corrected of [true, false]) {
    const times = timeline.plan(id);
    for (let seconds = 0; seconds < 3600; seconds += 10) times.push(Sky06[id].end - seconds);
    for (const t of times) {
      const obs = observe(id, t, corrected);
      for (const v of [obs.sun, obs.earth.dir, obs.moon.dir]) assert.ok(Math.abs(coast.norm(v) - 1) < 1e-12);
      assert.ok(obs.earth.radius <= 90 && obs.moon.radius <= 90);
      const d = timeline.observe(id, t, corrected).moonAlt + 1737.4;
      const {low, high, angle} = measure(obs);
      if (angle !== null) assert.ok(low - 0.5 <= d && d <= high + 0.5);
    }
  }
});
