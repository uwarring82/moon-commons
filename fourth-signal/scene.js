// The sky and ground are illustrations. Only the mechanism uses kit dimensions.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a,b,t) => a + (b-a)*t;
  const smooth = t => t*t*(3-2*t);

  // Paint once, outside the animation. As in First Signal, use seeded value
  // noise for the cloud cover, ridgeline and fine detail in the regolith.
  function backdrop(canvas) {
    const c = canvas.getContext('2d');
    if (!c) return;
    const {width:w, height:h} = canvas;
    let seed = 1969;
    const random = () => (seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296;
    const values = Float32Array.from({length:65536}, random);
    function noise(x,y) {
      const i = Math.floor(x), j = Math.floor(y), p = i+256*j;
      const u = smooth(x-i), v = smooth(y-j);
      return mix(mix(values[p&65535],values[(p+1)&65535],u),
        mix(values[(p+256)&65535],values[(p+257)&65535],u),v);
    }
    const sky = c.createLinearGradient(0,0,0,h*.65);
    sky.addColorStop(0,'#02050a');
    sky.addColorStop(1,'#111f31');
    c.fillStyle = sky;
    c.fillRect(0,0,w,h);
    for (let i=0; i<880; i++) {
      c.fillStyle = 'rgba(205,226,255,'+(.17+random()*.72)+')';
      c.beginPath();
      c.arc(random()*w,random()*h*.58,.35+random()**3*1.35,0,2*Math.PI);
      c.fill();
    }

    // An enlarged, partly sunlit Earth, with the sun high on the right.
    const r = Math.round(h*.078), ex = Math.round(w*.785), ey = Math.round(h*.226);
    const halo = c.createRadialGradient(ex,ey,r*.95,ex,ey,r*1.75);
    halo.addColorStop(0,'#4e9de056');
    halo.addColorStop(1,'#286eb500');
    c.fillStyle = halo;
    c.fillRect(ex-2*r,ey-2*r,4*r,4*r);
    const disc = c.getImageData(ex-r,ey-r,2*r,2*r);
    for (let y=-r; y<r; y++) for (let x=-r; x<r; x++) {
      const u=x/r, v=y/r, z=Math.sqrt(1-u*u-v*v);
      if (!(z>=0)) continue;
      const a=3*Math.atan2(u,z), b=4*Math.asin(v);
      const land = noise(a,b+35)+.25*noise(a*4,b*4)>.72;
      const cloud = clamp(2.6*(noise(2*a+Math.sin(2*b),4*b)+.48*noise(9*a,14*b)+.2*noise(30*a,32*b)-.77));
      const light = Math.sqrt(Math.max(0,.93*u-.28*v+.22*z));
      const rim = (1-z)**2 * (light+.14);
      const base = land ? [112,127,99] : [21,87,151];
      const p = 4*((y+r)*2*r+x+r);
      for (let k=0; k<3; k++) disc.data[p+k] = 5+mix(base[k],252,cloud)*light+[90,170,215][k]*rim;
    }
    c.putImageData(disc,ex-r,ey-r);

    const ground = c.getImageData(0,0,w,h);
    for (let x=0; x<w; x++) {
      const f=x/h;
      const ridge = h*(.51+.115*noise(3*f,36)-.072*noise(7*f,5)-.03*noise(19*f,22)-.013*noise(57*f,54));
      const floor = h*(.625+.02*noise(f*6,7)-.01*noise(f*29,13)) + random()*2;
      for (let y=Math.floor(ridge); y<h; y++) {
        let gray;
        if (y<floor) {
          const d=(y-ridge)/h, t=f+.75*d+.023*noise(26*f,20*d);
          const shade=clamp(5*(noise(12*t,5*d)+.43*noise(40*t,18*d)+.18*noise(135*t,38*d)-.69));
          gray=mix(18+shade*117,74+27*noise(x/80,y/6),clamp(d*6));
        } else {
          const depth=(y-floor)/h;
          gray=107-138*depth+34*noise(x/100,y/23)+27*noise(x/17,y/4);
        }
        const p=4*(y*w+x), tone=gray+(random()-.5)*36;
        ground.data[p]=tone*.96;
        ground.data[p+1]=tone;
        ground.data[p+2]=tone*1.045+3;
      }
    }
    c.putImageData(ground,0,0);
    // Small faceted stones, with longer shadows on the near side.
    for (let i=0; i<490; i++) {
      const d=i/490, x=random()*w, y=h*(.66+.35*d);
      const size=1+(6+34*d)*random()**6;
      c.save();
      c.translate(x,y);
      c.scale(size,size*(.3+random()*.6));
      c.fillStyle='#11151cbe';
      c.fill(new Path2D('M1 0L-2 .4L-4 .2L-1 -.1Z'));
      c.fillStyle='#3c4149';
      c.fill(new Path2D('M-1 0L-.75 -.65L.35 -1L1 0Z'));
      c.fillStyle='#b8b8b4';
      c.fill(new Path2D('M.35 -1L.76 -.55L1 0H-.1Z'));
      c.restore();
    }
  }

  // Local SVG coordinates match the Trial 03 rover at 200 units per metre.
  function pose(parts, kit, angle, length, finished) {
    const x=kit.x*200, end=length*200, folded=kit.length*200;
    const degrees=angle*180/Math.PI, sign=parts.left ? -1 : 1;
    const dy=end*Math.sin(angle);
    // Keep the wheels planted while zooming out for the telescopic mast.
    const scale=Math.min(.91,375/(200+dy));
    $('rig').setAttribute('transform',`translate(454 458) scale(${scale}) translate(-330 -336)`);
    $('hinge').setAttribute('transform',`translate(${x} 136)`);
    $('rod').setAttribute('transform',`translate(${x} 136) rotate(${parts.left ? 180+degrees : -degrees})`);
    $('shaft').setAttribute('d','M0 0H'+end);
    $('gold').setAttribute('d','M0 0H'+end);
    $('core').setAttribute('d','M0 -3H'+end);
    $('bands').setAttribute('d',parts.tall ? 'M25 0H'+end : '');
    $('tip').setAttribute('cx',end);
    $('arc').setAttribute('d',kit.fit ?
      `M${x+sign*folded} 136 A${folded} ${folded} 0 0 ${+parts.left} ${x} ${136-folded}` : '');
    $('hit').setAttribute('visibility',finished && !kit.deploy ? 'visible' : 'hidden');
    if (finished && !kit.deploy) {
      const contact={seat:'276 136',tail:'660 136',canopy:'354 26'};
      $('hit').setAttribute('transform','translate('+contact[kit.reason]+')');
    }
    $('pulse').setAttribute('visibility',finished && kit.deploy ? 'visible' : 'hidden');
    $('pulse').setAttribute('transform',`translate(${x} ${136-dy})`);
    $('pulse').setAttribute('stroke',kit.margin>0 ? '#79f8cf' : '#ff9268');
  }

  let frame;
  function cancel() {
    cancelAnimationFrame(frame);
    frame=undefined;
  }
  function draw(parts, kit, tested, done) {
    cancel();
    if (!tested) return pose(parts,kit,0,kit.length,false);
    const turn=kit.fit ? 640 : 0;
    const extend=kit.deploy && parts.tall ? 570 : 0;
    function finish() {
      frame=undefined;
      pose(parts,kit,kit.angle,kit.deploy ? kit.extended : kit.length,true);
      done?.();
    }
    if (!done || !turn || matchMedia('(prefers-reduced-motion: reduce)').matches) return finish();
    const start=performance.now();
    function step(now) {
      const t=now-start;
      if (t>=turn+extend+(kit.deploy ? 320 : 0)) return finish();
      const angle=kit.angle*smooth(clamp(t/turn));
      const length=extend ? mix(kit.length,kit.extended,smooth(clamp((t-turn)/extend))) : kit.length;
      pose(parts,kit,angle,length,t>=turn+extend);
      frame=requestAnimationFrame(step);
    }
    step(start);
  }

  backdrop($('sky'));
  globalThis.Bench=Object.freeze({draw,cancel});
})();
