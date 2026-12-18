// Trial 03. Fixed planar kit in metres. Capsule contact counts as a collision.
(() => {
  'use strict';
  const radius = .04, pivot = 1, seatEdge = 1.38, tail = 3.30;
  const lipEdge = 1.77, lipBase = 1.55;

  function evaluate({tall, rear, left}) {
    if (![tall, rear, left].every(value => typeof value === 'boolean')) {
      throw new TypeError('Expected boolean tall, rear and left choices');
    }
    const x = rear ? 2.65 : 1.65;
    const length = tall ? .95 : .50, extended = tall ? 2.50 : .50;
    const build = {x, length, extended, fit:false, deploy:false, angle:0, margin:null};

    // At hinge height the seat is the first limit to the left. During
    // rotation the horizontal extent only shrinks, so neither limit recurs.
    if (left && x - length - radius <= seatEdge) return {...build, reason:'seat'};
    if (!left && x + length + radius >= tail) return {...build, reason:'tail'};
    build.fit = true;

    // Only the long mast under the lip can reach it. At the rear socket
    // even the nearest corner is farther away than the swept radius.
    const dx = lipEdge - x, dz = lipBase - pivot;
    if (length + radius >= dz && dx >= 0) {
      // Here the stowed rod points right. The lower right corner touches
      // the shaft when dz*cos(angle) - dx*sin(angle) first equals radius.
      const angle = Math.atan2(dz, dx) - Math.asin(radius / Math.hypot(dx, dz));
      return {...build, reason:'canopy', angle};
    }

    // The short mast never extends. The only remaining telescopic build
    // extends vertically at the rear, beyond the seat and canopy.
    const {margin} = globalThis.Course.path(210, tall);
    return {...build, deploy:true, angle:Math.PI / 2, reason:null, margin};
  }

  globalThis.Kit = Object.freeze({evaluate});
  if (typeof module !== 'undefined') module.exports = globalThis.Kit;
})();
