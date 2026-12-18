// From the Moon Commons root, run node docs/checks/practice-sky.mjs ../moon-twin
// Use a Moon Twin checkout at fe359da06f908c9222ec32c2ecd5d74619ecaa5b.
// Compare rounded geometric directions at Eagle, before terrain occlusion.
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const root = process.argv[2];
assert(root, 'Supply the path to the pinned Moon Twin checkout');
const {skyAt, presets} = await import(pathToFileURL(resolve(root, 'explorer/ephemeris.mjs')));
assert.equal(presets['Apollo 11 daylight'], '1969-07-21T18:00:00Z');
for (const [utc, expectedSun] of [
  [presets['Apollo 11 daylight'], 21.76],
  ['2027-01-22T12:00:00Z', 68.05],
  ['2027-01-23T12:00:00Z', 55.94],
  ['2027-01-29T12:00:00Z', -16.89],
]) {
  const {Sun, Earth} = skyAt(new Date(utc)).bodies;
  const sun = +Sun.altitude.toFixed(2);
  const earth = +Earth.altitude.toFixed(2);
  const lit = +(100 * Earth.phase).toFixed(1);
  console.log(utc, 'Sun (deg)', sun, 'Earth (deg)', earth, 'Earth illuminated (%)', lit);
  assert.equal(sun, expectedSun);
  if (utc.startsWith('2027-01-29')) {
    assert.equal(earth, 72.34);
    assert.equal(lit, 50.4);
  }
}
