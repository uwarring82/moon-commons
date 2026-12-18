const {test} = require('node:test');
const assert = require('node:assert/strict');
require('./route.js');
const {ground, path, step} = require('./model.js');

function close(actual, expected, tolerance = 0.00001) {
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} vs ${expected}`);
}

test('reproduce the six positions in the course check, both masts', () => {
  for (const [west, height, low, high] of [
    [180,  2.71,  1.50375,  2.39214],
    [196,  1.86,  0.53221,  2.17811],
    [210,  0.35, -0.91636,  0.87915],
    [212,  0.12, -1.12487,  0.65892],
    [220, -0.93, -2.04916, -0.30752],
    [236, -3.89, -4.48089, -2.81570],
  ]) {
    close(ground(west), height);
    for (const raised of [false, true]) {
      const result = path(west, raised);
      close(result.margin, raised ? high : low);
      close(result.tip, height + (raised ? 3.5 : 1.5));
      close(result.relayTip, 0.78);
    }
  }
  close(path(210, false).hitWest, 196.399);
  close(path(236, true).hitWest, 215.218);
});

test('both clear, mast-sensitive, then both blocked in order', () => {
  let previous = 0;
  const changes = [];
  for (let i = 18000; i <= 23600; i++) {
    const west = i / 100;
    const low = path(west, false), high = path(west, true);
    assert.ok(high.margin > low.margin);
    for (const {margin, hitWest} of [low, high]) {
      if (margin > 0) assert.equal(hitWest, null);
      else assert.ok(hitWest > 174 && hitWest < west);
    }
    const blocked = Number(low.margin <= 0) + Number(high.margin <= 0);
    if (previous !== blocked) changes.push([west, blocked]);
    previous = blocked;
  }
  assert.deepEqual(changes, [[201.51, 1], [217.63, 2]]);
});

test('display extends beyond drivable track without silent extrapolation', () => {
  close(ground(174), 2.58);
  close(ground(242), -5.12);
  close(ground(211), 0.235);
  for (const west of [173, 243, NaN]) assert.throws(() => ground(west), RangeError);
  for (const west of [179, 237, NaN]) assert.throws(() => path(west, true), RangeError);
});

function advance(state, input, seconds, hz = 60) {
  for (let n = 0; n < seconds * hz; n++) state = step(state, input, 1 / hz);
  return state;
}

test('gravity assists descent and opposes ascent, brake holds on slope', () => {
  const start = {west: 222, speed: 0};
  const down = advance(start, 1, 1), up = advance(start, -1, 1);
  assert.ok(down.speed > -up.speed && up.speed < 0);
  for (const moving of [down, up]) {
    const parked = advance(moving, 0, 3);
    assert.equal(parked.speed, 0);
    assert.deepEqual(advance(parked, 0, 10), parked);
  }
  assert.deepEqual(start, {west: 222, speed: 0});
});

test('speed cap, track boundaries and step size', () => {
  const crest = {west: 180, speed: 0};
  const foot = {west: 236, speed: 0};
  assert.equal(advance(crest, 1, 8).speed, 4);
  assert.equal(advance(foot, -1, 8).speed, -4);
  assert.deepEqual(advance(crest, 1, 25), foot);
  assert.deepEqual(advance(foot, -1, 25), crest);
  close(advance(crest, 1, 8, 30).west, advance(crest, 1, 8, 120).west, 0.01);
  assert.throws(() => step(crest, 1, 0.1), RangeError);
  assert.throws(() => step(crest, 1, -0.01), RangeError);
});
