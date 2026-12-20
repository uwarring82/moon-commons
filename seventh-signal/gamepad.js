// Standard controller. Require neutral after a press, focus change or new panel.
(() => {
  'use strict';
  if (!navigator.getGamepads) return;
  const dialog = document.getElementById('dialog');
  const look = document.getElementById('look');
  const looking = () => look.getAttribute('aria-pressed') === 'true';
  let device, armed = false, inDialog = false, last;

  function reset() {
    armed = false;
    device = undefined;
    if (looking()) look.click();
  }
  addEventListener('blur', reset);
  addEventListener('gamepaddisconnected', reset);
  document.addEventListener('visibilitychange', reset);

  function press(button) {
    if (button === 1) {
      if (dialog.open) document.getElementById('close').click();
      else if (looking()) look.click();
      return;
    }
    const buttons = [...document.querySelectorAll('button:enabled')]
      .filter(el => dialog.contains(el) === dialog.open && el.getClientRects().length &&
        !el.closest('[inert]') && getComputedStyle(el).visibility === 'visible');
    const n = buttons.length, i = buttons.indexOf(document.activeElement);
    if (!n) return;
    if (button === 0 && i >= 0) return buttons[i].click();
    const back = button === 12 || button === 14;
    const next = back ? (i <= 0 ? n - 1 : i - 1) : (i + 1) % n;
    buttons[next].focus({focusVisible: true});
  }

  const axis = x => Math.abs(x) > 0.25 ? Math.sign(x) * (Math.abs(x) - 0.25) / 0.75 : 0;
  function poll(now) {
    requestAnimationFrame(poll);
    const dt = Math.min(100, now - (last ?? now)) / 1000;
    last = now;
    if (document.hidden || !document.hasFocus()) return;
    let pad;
    try { pad = Array.from(navigator.getGamepads()).find(p => p?.mapping === 'standard' && p.connected !== false); }
    catch { /* The embedding page may block gamepad access. */ }
    if (!pad) {
      if (device !== undefined) reset();
      return;
    }
    const key = pad.index + '/' + pad.id;
    if (device !== key || inDialog !== dialog.open) {
      if (device !== undefined && device !== key) reset();
      device = key;
      inDialog = dialog.open;
      armed = false;
    }
    const button = [0, 1, 12, 13, 14, 15].find(i => pad.buttons[i]?.pressed);
    const x = axis(pad.axes[2]), y = axis(pad.axes[3]);
    if (!armed) armed = !x && !y && button === undefined;
    else if (button !== undefined) {
      armed = false;
      press(button);
    } else if (x || y) {
      if (!inDialog && looking()) window.crewPan(x * 1.5 * dt, -y * 1.5 * dt);
      else if (y) (inDialog ? dialog : window).scrollBy(0, y * 480 * dt);
    }
  }
  requestAnimationFrame(poll);
})();
