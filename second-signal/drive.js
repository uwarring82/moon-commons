// Trial 02. Load the archived route.js and model.js before this script.
// Position (m) and speed (m/s) are horizontal, positive west.
(function (course) {
  'use strict';
  const gravity = 1.62, speedLimit = 4;
  const settings = {
    standard: {drive: 0.65, brake: 0.85},
    reduced: {drive: 0.46, brake: 0.60},
  };

  function grade(west) {
    // Match the chassis pitch probe in the side view.
    return (course.ground(west + 1.25) - course.ground(west - 1.25)) / 2.5;
  }

  function check({west, speed}, dt, grip) {
    if (!Number.isFinite(west) || west < 180 || west > 236 ||
        !Number.isFinite(speed) || Math.abs(speed) > speedLimit ||
        !Number.isFinite(dt) || dt < 0 || dt > 1 / 60 ||
        (grip !== 'standard' && grip !== 'reduced')) {
      throw new RangeError('Check track, speed, time step and grip');
    }
    return settings[grip];
  }

  function acceleration(west, effort) {
    const s = grade(west);
    return gravity * (effort - s) / (1 + s * s);
  }

  function step({west, speed}, input, dt, grip = 'standard') {
    const {drive, brake} = check({west, speed}, dt, grip);
    if (![0, 1, -1].includes(input)) throw new RangeError('Use −1, 0 or 1');
    if (!dt || (!input && !speed)) return {west, speed};
    const effort = input ? input * drive : -Math.sign(speed) * brake;
    const a = acceleration(west, effort);
    // Accelerate up to the speed limit, or brake to rest, then hold
    // that velocity for the remaining fraction of this time step.
    const limit = input * speedLimit;
    const toLimit = (limit - speed) / a;
    const duration = Math.min(dt, toLimit);
    const next = toLimit <= dt ? limit : speed + a * dt;
    const position = west + (speed + next) * duration / 2 + next * (dt - duration);
    if (position <= 180) return {west: 180, speed: 0};
    if (position >= 236) return {west: 236, speed: 0};
    return {west: position, speed: next};
  }

  function guide({west, speed}, target, dt, grip = 'standard') {
    const {drive, brake} = check({west, speed}, dt, grip);
    if (!Number.isFinite(target) || target < 180 || target > 236) {
      throw new RangeError('Target outside the practice track');
    }
    if (!dt) return {west, speed};
    const direction = Math.sign(target - west), d = Math.abs(target - west);
    const v = direction * speed;
    // The pinned course has −0.25 ≤ grade ≤ 0.025. Reserve enough
    // braking for the least favourable remaining slope, in either grip.
    const opposing = direction > 0 ? 0.25 : 0.025;
    const b = gravity * (brake - opposing) / (1 + 0.25 ** 2);
    if ((!direction && speed) || v < 0 || v * v > 2 * b * d + 1e-9) {
      return step({west, speed}, 0, dt, grip);
    }
    // A final constant deceleration can now stop within this step.
    if (d <= v * dt / 2 || d < 1e-10) return {west: target, speed: 0};
    // Largest end speed u satisfying (v+u)dt/2 + u²/(2b) ≤ d.
    const h = b * dt / 2;
    const safe = Math.sqrt(h * h + 2 * b * (d - v * dt / 2)) - h;
    const powered = v + direction * acceleration(west, direction * drive) * dt;
    const u = Math.min(speedLimit, powered, safe);
    return {west: west + direction * (v + u) * dt / 2, speed: direction * u};
  }

  globalThis.Drive = Object.freeze({grade, step, guide});
  if (typeof module !== 'undefined') module.exports = globalThis.Drive;
})(globalThis.Course);
