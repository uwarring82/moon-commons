// Display the elevation section along the slant in plan, independent of the side view.
globalThis.drawSection = function drawSection(canvas, west, ray, fitted, pulse = -1) {
  const c = canvas.getContext('2d');
  if (!c || !canvas.clientWidth) return;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  c.setTransform(ratio, 0, 0, ratio, 0, 0);
  const x = t => 9 + (w - 18) * t;
  const y = z => 5 + (h - 10) * (7.5 - z) / 13;
  const fraction = m => (west - m) / (west + 84);
  const line = t => ray.tip * (1 - t) + ray.relayTip * t;
  function stroke(u,v,a,b,ink,size = 1) {
    c.strokeStyle = ink;
    c.lineWidth = size;
    c.beginPath(); c.moveTo(u,v); c.lineTo(a,b); c.stroke();
  }
  function dot(t, z, ink, radius) {
    c.fillStyle = ink;
    c.beginPath(); c.arc(x(t),y(z),radius,0,Math.PI*2); c.fill();
  }
  for (let z = -4; z <= 6; z += 2) stroke(0,y(z),w,y(z),'#29313a');
  const fill = c.createLinearGradient(0,0,0,h);
  fill.addColorStop(0,'#677788'); fill.addColorStop(1,'#19232f');
  c.beginPath();
  for (const p of ray.points) c.lineTo(x(p.t),y(p.z));
  c.strokeStyle = '#b4c3d1'; c.lineWidth = 1.6; c.stroke();
  c.lineTo(x(1),h); c.lineTo(x(0),h); c.closePath();
  c.fillStyle = fill; c.fill();
  const color = ray.margin > 0 ? '#82f3cb' : '#ff987c';
  const end = ray.hitWest === null ? 1 : fraction(ray.hitWest);
  for (const t of [0,1]) {
    const z = ray.points[t ? ray.points.length - 1 : 0].z;
    if (!t && !fitted) { dot(t,z,'#ffc265',4); continue; }
    stroke(x(t),y(z),x(t),y(line(t)),'#eef4fc',2.5);
    dot(t,line(t),t ? '#eef4fc' : '#ffc265',4);
  }
  if (!fitted) return;
  stroke(x(0),y(ray.tip),x(end),y(line(end)),color,2);
  if (end < 1) {
    c.setLineDash([4,5]);
    stroke(x(end),y(line(end)),x(1),y(ray.relayTip),color,1.3);
    c.setLineDash([]);
    for (const d of [-5,5]) stroke(x(end)-5,y(line(end))-d,x(end)+5,y(line(end))+d,color,2.5);
  }
  const t = fraction(ray.minimumWest), z = line(t);
  stroke(x(t),y(z),x(t),y(z - ray.margin),color,3);
  stroke(x(t)-4,y(z - ray.margin),x(t)+4,y(z - ray.margin),color,2);
  if (pulse >= 0) {
    const f = end * (pulse < .5 ? 2*pulse : end < 1 ? 1 : 2*(1-pulse));
    dot(f,line(f),'white',4);
  }
};
