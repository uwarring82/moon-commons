// Trial 05. Fixed rehearsal H-05.1. Mission time is integer milliseconds.
// This is an illustrated itinerary with a game battery, not a flight solution.
(() => {
  'use strict';
  const version = 'H-05.1';
  const hour = 3600000, decision = 48*hour, sendWh = 16;
  const station = Object.freeze([Math.SQRT1_2, Math.SQRT1_2]);
  const earth = Object.freeze([-220, 0]);

  // [mission hour, x, y] in a Moon-centred plane, in lunar radii.
  // +x points away from Earth, +y is up. Both branches share the outbound leg.
  const path = points => Object.freeze(points.map(Object.freeze));
  const outbound = path([
    [0,-216,0], [6,-201,15], [12,-184,26], [18,-163,33], [24,-140,36],
    [30,-115,35], [36,-89,32], [42,-62,27], [48,-36,20]
  ]);
  const fast = path([...outbound, [51,-23,15], [54,-11,9], [56,-5,5],
    [58,-1,2.7], [59,1.3,1.7], [60,...station]]);
  const coast = path([...outbound, [53,-26,18], [58,-16,15], [63,-7,11],
    [67,-1,7], [70,1.6,4], [71,1.3,2], [72,...station]]);

  function track(route = null) {
    if (route === null) return outbound;
    if (route === 'fast') return fast;
    if (route === 'coast') return coast;
    throw new RangeError('Unknown approach');
  }

  function position({route, ms}) {
    const points = track(route);
    const i = points.findIndex(([h]) => h*hour > ms);
    if (i < 0) return Object.freeze(points.at(-1).slice(1));
    const [h0,x0,y0] = points[i-1], [h1,x1,y1] = points[i];
    const f = (ms-h0*hour) / ((h1-h0)*hour);
    return Object.freeze([x0+(x1-x0)*f, y0+(y1-y0)*f]);
  }

  function geometry({ms}) {
    const angle = (ms % (5*hour)) / 50000; // 5 h per revolution, 50 s per degree
    const a = angle*Math.PI/180;
    const relay = Object.freeze([2*Math.cos(a), 2*Math.sin(a)]);
    // A ray leaving the surface must point strictly above the local horizon.
    // The dot product at the station equals 1 for a grazing line of sight.
    const above = p => station[0]*p[0]+station[1]*p[1] > 1+1e-12;

    // The other leg has two exterior endpoints. Find the point on the
    // finite relay–Earth segment closest to the centre of the unit Moon.
    const [x,y] = relay, dx = earth[0]-x, dy = earth[1]-y;
    const t = Math.max(0, Math.min(1, -(x*dx+y*dy)/(dx*dx+dy*dy)));
    const downlink = Math.hypot(x+t*dx, y+t*dy) > 1+1e-12;
    return Object.freeze({station, relay, earth, angle, uplink:above(relay), downlink, direct:above(earth)});
  }

  function start() {
    return Object.freeze({phase:'ready', ms:0, route:null, wh:100, events:Object.freeze([]), deliveries:0});
  }

  function record(state, id, changes = {}) {
    const next = {...state, ...changes};
    const event = Object.freeze({id, ms:next.ms, wh:next.wh});
    next.events = Object.freeze([...state.events, event]);
    return Object.freeze(next);
  }

  // Set energy from mission time instead of accumulating frame-by-frame
  // consumption. Cruise draws 1 W. Only the fast approach spends 22 Wh extra.
  function fly(state, elapsed) {
    const stop = state.route ? track(state.route).at(-1)[0]*hour : decision;
    const ms = state.ms + Math.min(elapsed, stop-state.ms);
    if (state.ms < 24*hour && ms >= 24*hour) {
      state = record(state, 'cruise', {ms:24*hour, wh:76});
    }
    const wh = 100 - ms/hour - (state.route === 'fast' ? 22 : 0);
    if (ms < stop) return Object.freeze({...state, ms, wh});
    if (stop === decision) return record(state, 'choice', {ms, wh, phase:'choice'});
    return record(state, 'landed', {ms, wh, phase:'landed', deliveries:1});
  }

  function advance(state, realMs, rate) {
    if (!Number.isSafeInteger(realMs) || realMs < 0 || ![1,3600,14400].includes(rate)) {
      throw new RangeError('Expected nonnegative whole milliseconds and a supported rate');
    }
    if (state.phase !== 'flying' || !realMs) return state;
    return fly(state, realMs*rate);
  }

  function skip(state) {
    return ['flying','paused'].includes(state.phase) ? fly(state, Infinity) : state;
  }

  function act(state, action) {
    if (action === 'launch' && state.phase === 'ready') {
      return record(state, 'launch', {phase:'flying'});
    }
    if (action === 'pause' && state.phase === 'flying') return Object.freeze({...state, phase:'paused'});
    if (action === 'resume' && state.phase === 'paused') return Object.freeze({...state, phase:'flying'});
    if (state.phase === 'choice' && (action === 'fast' || action === 'coast')) {
      const wh = state.wh - (action === 'fast' ? 22 : 0);
      return record(state, action, {phase:'flying', route:action, wh});
    }
    if (state.phase !== 'landed') return state;
    if (action === 'wait') {
      const next = record(state, 'wait', {ms:state.ms+hour/2, wh:state.wh-1.5});
      return next.wh < sendWh ? record(next, 'empty', {phase:'empty'}) : next;
    }
    if (action === 'direct' || action === 'relay') {
      const g = geometry(state);
      const clear = action === 'direct' ? g.direct : g.uplink && g.downlink;
      if (clear && state.wh >= sendWh) {
        return record(state, 'sent', {phase:'won', wh:state.wh-sendWh});
      }
    }
    return state;
  }

  globalThis.Flight = Object.freeze({version, start, act, advance, skip, track, position, geometry});
  if (typeof module !== 'undefined') module.exports = globalThis.Flight;
})();
