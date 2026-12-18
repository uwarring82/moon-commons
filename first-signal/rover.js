// Side elevation of the practice rover. The game places the origin on the
// ground below the centre wheel. All dimensions below are in centimetres.
globalThis.drawRover = function drawRover(ctx, {
  angle = 0, wheel = 0, mast = 0, fitted = false, color = '#91f5ca'
} = {}) {
  ctx.save();
  ctx.scale(0.01, 0.01);
  ctx.lineJoin = 'round';
  const ink = '#11161d', steel = '#69717b', white = '#fffae7', orange = '#ff641c';
  const box = (x, y, w, h, fill) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  };
  function path(points, fill, stroke, width) {
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i+1]);
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = width;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  const link = (points, width, stroke) => path(points, null, stroke, width);
  const disc = (x, y, r, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  };

  function tyre(x) {
    ctx.save();
    ctx.translate(x, -37);
    ctx.rotate(wheel);
    disc(0, 0, 35, '#080c14');
    disc(0, 0, 29, '#343943');
    disc(0, 0, 24, ink);
    // Offset chevrons, radial spokes and a recessed six-bolt hub.
    for (let i = 0; i < 24; i++) {
      ctx.rotate(Math.PI / 12);
      path([-4,-37,3,-37,5,-32,-3,-31], '#242933');
      link([-4,-36,3,-36], 1.8, '#787c82');
      if (i % 2 === 0) path([-3,-23,3,-23,2,-10,-1,-10], steel);
    }
    disc(0, 0, 14, '#878782');
    disc(0, 0, 11, '#393e42');
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      disc(0, -9, 1.6, white);
    }
    disc(0, 0, 5, '#d4c499');
    ctx.restore();
    // Fixed rim illumination from the east.
    ctx.beginPath();
    ctx.arc(x, -37, 34, -1.32, 0.75);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#aaa699';
    ctx.stroke();
  }

  ctx.save();
  ctx.rotate(angle);
  // One hard cast shadow, with contact patches directly below each tyre.
  path([-431,-3,-340,-6,-137,-8,129,-6,154,2,112,5,-259,4,-426,1],
       'rgba(5,8,15,.72)');
  for (const x of [-140, 0, 140]) {
    path([x-104,0,x-45,-4,x+8,-2,x+17,1,x-16,4,x-92,3], '#080c13');
  }

  // Undercarriage, cable loops and paired rocker arms.
  path([-146,-91,145,-91,117,-64,61,-55,-64,-55,-121,-67], ink);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    link([8,-65,30,-35,63,-29,113,-65], 4, '#322c2c');
    link([10,-65,31,-36,63,-30,113,-66], 1.7, '#c48544');
    link([0,-37,72,-70,140,-37], 13, ink);
    link([0,-39,72,-72,140,-39], 8, steel);
    link([0,-42,72,-75,140,-42], 2.5, white);
    link([53,-83,85,-50,121,-37], 6, '#373f4a');
    link([53,-84,85,-51,121,-38], 2, '#c6c1b2');
    disc(72,-68,12,ink);
    disc(72,-68,8,'#b3aea2');
    disc(72,-68,4,ink);
    ctx.restore();
  }

  // Thermal enclosure, stepped sill and the two end fenders.
  path([-154,-79,-154,-96,-125,-111,85,-111,122,-102,148,-83,
        123,-78,91,-78,80,-68,-85,-68,-101,-79], '#56565c', ink, 3);
  path([-154,-96,-125,-111,85,-111,122,-102,92,-97,-129,-93], white);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.scale(side, 1);
    path([100,-75,118,-85,158,-85,181,-63,176,-59,154,-77,118,-77], orange, ink, 2);
    link([101,-76,118,-85,158,-85,180,-64], 2.5, '#ffd178');
    ctx.restore();
  }

  // Facets of a foil-wrapped battery and its two retaining straps.
  box(-130,-123,72,41,ink);
  box(-128,-121,68,36,'#bd7624');
  const foil = ['#71431e','#e8a52a','#ffda66','#965118','#fff09e','#ce8323'];
  for (let i = 0; i < 6; i++) {
    const x = -127 + i*11;
    const j = -102 + (i*7 % 13) - 6;
    path([x,-120,x+11,-120,x+7,j,x,-88], foil[i]);
    path([x+11,-120,x+11,-86,x,-86,x+7,j], foil[(i+2)%6]);
    link([x,-119,x+7,j,x,-87], 1.4, '#ffe988');
  }
  for (const x of [-116, -81]) {
    box(x,-122,5,39,ink);
    box(x+3,-122,2,39,steel);
  }
  link([-130,-123,-60,-123], 3, white);
  // Insulated avionics case and instrument bays.
  path([-55,-111,64,-111,73,-103,73,-81,66,-74,-56,-74], '#d2cfc0', ink, 2);
  path([-55,-111,64,-111,73,-103,-55,-103], white);
  box(-47,-100,9,23,orange);
  box(-33,-100,3,23,orange);
  box(34,-101,31,20,ink);
  for (let i=0; i<4; i++) box(36,-99+i*5,26,1.7,steel);
  ctx.fillStyle = ink;
  ctx.font = 'bold 15px monospace';
  ctx.fillText('MC 01', -23, -84);
  path([80,-108,113,-108,135,-91,126,-82,80,-82], '#888c90', ink, 2);
  path([113,-108,135,-91,126,-82,113,-91], white);
  box(87,-102,18,14,ink);
  box(90,-99,11,8,'#a8c9d0');
  // Navigation head and recessed optical elements.
  box(95,-135,11,28,ink);
  box(102,-135,4,26,white);
  link([94,-112,82,-118,82,-130], 3, '#4b5057');
  path([79,-148,122,-148,132,-139,130,-124,79,-124], '#d2cec0', ink, 2);
  path([76,-149,123,-149,137,-141,133,-138,79,-141], white);
  box(119,-139,13,14,ink);
  box(127,-137,5,8,'#76c5de');
  disc(95,-135,8,ink);
  disc(95,-135,5,'#476277');
  disc(97,-137,2,white);
  for (const x of [-140, 0, 140]) tyre(x);
  ctx.restore();

  // A sliding mount keeps the antenna vertical even when the chassis tilts.
  // Match the projected roof height at x = 0. The light marks the exact tip.
  const roof = -111 / Math.cos(angle);
  box(-13,roof-7,26,8,ink);
  box(-10,roof-9,20,3,'#c1c3bd');
  box(-6,roof-10,12,5,ink);
  if (fitted) {
    const tip = -150 - 200 * mast;
    const length = roof - tip - 10;
    for (let i=0; i<5; i++) {
      const y = tip + i*length/5;
      const r = 1.45 + i*0.52;
      box(-r,y,2*r,length/5+1,steel);
      box(0,y,r,length/5+1,white);
      box(-r-1,y,2*r+2,2.4,i%2 ? orange : ink);
    }
    box(-6,roof-16,12,6,orange);
    box(-7,tip,14,6,ink);
    disc(0,tip,6,color);
    disc(0,tip,2.8,white);
  }
  ctx.restore();
};
