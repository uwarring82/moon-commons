// Adapted from Trial 03. Each shift can replace the whole panel.
// Treat the D-pad like forward/backward Tab. Only operate local controls.
(() => {
  'use strict';
  const dialog = document.getElementById('log');
  const hint = document.getElementById('padHint');
  const forget = () => { armed = false; };
  let armed = false, index, id, inDialog = false, last;
  addEventListener('blur', forget);
  addEventListener('gamepaddisconnected', forget);
  document.addEventListener('visibilitychange', forget);

  function move(direction) {
    const controls = [...document.querySelectorAll('button, summary')]
      .filter(el => !el.disabled && el.getClientRects().length && !dialog.contains(el));
    const i = controls.indexOf(document.activeElement);
    const target = i < 0 ? controls.find(el => el.closest('section'))
      : controls[(i+direction+controls.length) % controls.length];
    target?.focus();
  }

  function tick(time) {
    requestAnimationFrame(tick);
    const dt = Math.min(100,time-(last ?? time))/1000;
    last = time;
    if (document.hidden || !document.hasFocus()) return;
    let pad;
    try { pad = Array.from(navigator.getGamepads?.() || []).find(p => p?.mapping==='standard'); }
    catch { /* No gamepad access. Touch and keyboard remain available. */ }
    if (!pad) {
      if (!hint.hidden) hint.hidden = true;
      armed = false;
      return;
    }
    if (hint.hidden) hint.hidden = false;
    if (index!==pad.index || id!==pad.id || inDialog!==dialog.open) {
      index = pad.index;
      id = pad.id;
      inDialog = dialog.open;
      armed = false;
    }
    const pressed = i => pad.buttons[i]?.pressed;
    const button = [0,1,12,13,14,15].find(pressed);
    const scroll = Math.abs(pad.axes[3]) > .35 ? pad.axes[3] : 0;
    if (!armed) {
      armed = !scroll && button===undefined;
      return;
    }
    if (button!==undefined) {
      armed = false;
      if (dialog.open) {
        if (button===0 || button===1) dialog.close();
      } else if (button===0) {
        const focus = document.activeElement;
        if (focus.matches('button, summary')) focus.click();
        else move(1);
      } else if (button>=12) {
        move(button===12 || button===14 ? -1 : 1);
      }
    } else if (scroll) {
      (dialog.open ? dialog : window).scrollBy(0,scroll*420*dt);
    }
  }

  if (navigator.getGamepads) requestAnimationFrame(tick);
})();
