// Pinned Moon Twin survey triangles, including joined axes and vertex curvature.
// ray-audit.py verifies terrain.js and its data before running this helper.
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';

const root = process.argv[2];
const {loadTerrain} = await import(pathToFileURL(resolve(root, 'explorer/terrain.js')));
globalThis.fetch = async url => new Response(await readFile(url));
const {x, z, surveyGround} = await loadTerrain('apollo11');
const {relay, relayTip, tips, north, stops} = JSON.parse(process.argv[3]);

function segment(west, detailed) {
  // Moon Twin uses east and south. Clip the line to each rectangular cell.
  const dx = relay[0] + west, dz = north - relay[1];
  const cuts = [0, 1];
  for (const e of x) if (e > -west && e < relay[0]) cuts.push((e + west) / dx);
  for (const s of z) if (s > -relay[1] && s < -north) cuts.push((s + north) / dz);
  cuts.sort((a,b) => a - b);
  const position = t => [-west + t * dx, -north + t * dz];
  const knots = [0];
  let i = 0, j = z.length - 2;
  for (let k = 1; k < cuts.length; ++k) {
    const a = cuts[k-1], b = cuts[k];
    if (b === a) continue;
    const [e,s] = position((a+b)/2);
    while (e > x[i+1]) ++i;
    while (s < z[j]) --j;
    // The survey mesh splits at u + v = 1, the SW–NE diagonal.
    const u = x[i+1]-x[i], v = z[j+1]-z[j];
    const cross = (1 + (west+x[i])/u + (north+z[j])/v) / (dx/u + dz/v);
    if (cross > a && cross < b) knots.push(cross);
    knots.push(b);
  }
  const h = knots.map(t => surveyGround(...position(t)));
  return tips.map(tip => {
    const gap = knots.map((t,k) => (1-t)*(h[0]+tip) + t*(h.at(-1)+relayTip) - h[k]);
    // Straight line above planar triangles. No second curvature correction.
    const min = Math.min(...gap);
    if (!detailed) return min;
    const en = t => [-west+t*dx, north-t*dz].map(v => +v.toFixed(6));
    const k = gap.findIndex(m => m <= 0);
    const hit = k < 0 ? null : en(knots[k-1] + (knots[k]-knots[k-1])*gap[k-1]/(gap[k-1]-gap[k]));
    const where = en(knots[gap.indexOf(min)]);
    // At guided stops independently sample at ≤0.1 mm without using any mesh cuts.
    // These are numerical cross-checks, independent of the survey's precision.
    const count = Math.ceil(Math.hypot(dx, dz) * 1e4);
    let lowest = Infinity, at, first = null;
    for (let j = 0; j <= count; ++j) {
      const t = j/count, e = -west+t*dx;
      const g = (1-t)*(h[0]+tip) + t*(h.at(-1)+relayTip) - surveyGround(e, -north+t*dz);
      if (g < lowest) { lowest = g; at = e; }
      if (g <= 0 && first === null) first = e;
    }
    assert(Math.abs(lowest-min) < 1e-5 && Math.abs(at-where[0]) < 0.0002);
    assert(hit === null ? first === null : first !== null && Math.abs(first-hit[0]) < 0.0002);
    return {clearance_m: +min.toFixed(6), minimum_en_m: where, first_hit_en_m: hit};
  });
}

const guided = stops.flatMap(west => segment(west, true));
const scan = Array.from({length: 5601}, (_,i) => segment((18000+i)/100, false));
console.log(JSON.stringify({guided, scan}));
