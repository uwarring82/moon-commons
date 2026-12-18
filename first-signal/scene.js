// Orthographic side view. The driving line uses the transect heights.
// The backdrop, granular texture, rocks, stars and Earth are illustrations.
globalThis.practiceScene = function practiceScene(canvas) {
  'use strict';
  const ctx = canvas.getContext('2d');
  const tau = 2 * Math.PI;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mix = (a,b,t) => a+(b-a)*t;
  function seed(n) {
    return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
  }
  const rng = seed(1969);
  const values = Float32Array.from({length: 65536}, rng);
  function noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const u = x-ix, v = y-iy, p = ix+256*iy;
    return mix(mix(values[p&65535],values[(p+1)&65535],u*u*(3-2*u)),
      mix(values[(p+256)&65535],values[(p+257)&65535],u*u*(3-2*u)),v*v*(3-2*v));
  }
  function layer(width, height) {
    const surface = document.createElement('canvas');
    surface.width = Math.ceil(width);
    surface.height = Math.ceil(height);
    return surface.getContext('2d');
  }

  // Phase fraction from Moon Twin's practice preset. The disc is enlarged.
  function earth(c, x, y, radius) {
    const r = Math.round(radius*2);
    const disk = layer(2*r,2*r);
    const image = disk.createImageData(2*r,2*r);
    for (let j=-r; j<r; j++) for (let i=-r; i<r; i++) {
      const u=i/r, v=j/r, z=Math.sqrt(1-u*u-v*v);
      if (!(z>=0)) continue;
      const a = 3*Math.atan2(u,z), b = 4*Math.asin(v);
      const land = noise(a+4,b+35)+.25*noise(4*a,4*b) > .71;
      const cloudy = noise(a*2+Math.sin(2*b),b*4)+.48*noise(9*a,14*b)+.2*noise(30*a,32*b);
      const cloud = clamp((cloudy-.74)*2.5, 0, 1);
      const light = Math.sqrt(Math.max(0,.987*u+.163*z));
      const rim = (1-z)**2;
      const base = land ? [112,127,99] : [21,87,151];
      const index = ((j+r)*2*r+i+r)*4;
      for (let k=0;k<3;k++) {
        image.data[index+k] = 4+mix(base[k],252,cloud)*light + rim*[90,170,215][k]*(light+.14);
      }
      image.data[index+3]=255;
    }
    disk.putImageData(image,0,0);
    c.save();
    c.translate(x,y);
    c.rotate(-.25);
    c.shadowColor='#428bbf66';
    c.shadowBlur=radius*.33;
    c.drawImage(disk.canvas,-radius,-radius,2*radius,2*radius);
    c.restore();
  }

  function backdrop(w,h) {
    const c=layer(w,h), random=seed(777);
    const sky=c.createLinearGradient(0,0,0,h*.72);
    sky.addColorStop(0,'#030507');
    sky.addColorStop(.7,'#090d13');
    sky.addColorStop(1,'#141a21');
    c.fillStyle=sky;
    c.fillRect(0,0,w,h);
    for (let i=0;i<w*h/1350;i++) {
      c.fillStyle='rgba(215,232,255,'+(.15+random()*.65)+')';
      c.beginPath(); c.arc(random()*w,random()*h*.62,random()*.8+.2,0,tau); c.fill();
    }
    earth(c, w*.823, h*.194, Math.min(w*.055,h*.081));
    // Build two broken skylines and illuminate their faces from the east.
    for (let k=0;k<2;k++) {
      const start=Math.floor(h*.38);
      const img=c.getImageData(0,start,w,h-start);
      for (let x=0;x<w;x++) {
        const f=x/h;
        const ridge = h*(.48 + k*.102 + .14*noise(f*2,36+k*9)
          - .06*noise(f*6,5+k) - .027*noise(f*17,22+k)-.014*noise(f*43,54+k)-.006*random());
        for (let y=Math.max(start,Math.floor(ridge));y<h;y++) {
          const depth=(y-ridge)/h;
          const t = f+depth*.7;
          const warp = noise(t*20,y/h*13)*.045;
          const exposed = noise(9*t+warp*5, k*12+depth*4) +
            .45*noise(t*38+warp*12,depth*20) + .21*noise(t*139,depth*38);
          const shade = clamp((exposed-.68)*5,0,1);
          const distance=clamp(depth*5,0,1);
          const grain=(random()-.5)*25;
          const a = mix(17+shade*117,74+27*noise(x/80,y/6),distance)+grain;
          const index = ((y-start)*w+x)*4;
          img.data[index]=a*.96;
          img.data[index+1]=a;
          img.data[index+2]=a*1.04+4;
        }
      }
      c.putImageData(img,0,start);
    }
    return c.canvas;
  }
  function regolith() {
    const size = 768, c=layer(size,size), random=seed(11);
    const img=c.createImageData(size,size);
    for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
      const p=4*(x+y*size);
      const n = 66 + 40*noise(x/105,y/35)+30*noise(x/28,y/10)+
        36*noise(x/8,y/4)+(random()-.5)*88;
      img.data[p]=n; img.data[p+1]=n; img.data[p+2]=n*1.02; img.data[p+3]=255;
    }
    c.putImageData(img,0,0);
    for(let i=0;i<3500;i++) {
      const x=random()*size, y=random()*size, r=.35+random()**6*4.3;
      c.fillStyle='#101318aa';
      c.beginPath();c.ellipse(x-1.6*r,y,2.4*r,r*.59,0,0,tau);c.fill();
      c.fillStyle=random()>.4?'#b4b1ac':'#67696c';
      c.beginPath();c.moveTo(x-r,y);c.lineTo(x-r*.5,y-r);c.lineTo(x+.4*r,y-r*1.2);
      c.lineTo(x+r,y);c.closePath();c.fill();
    }
    return c.canvas;
  }
  const dust=ctx.createPattern(regolith(),'repeat');
  let background, w, h, dpr;
  function resize() {
    w=canvas.clientWidth; h=canvas.clientHeight;
    dpr=Math.min(2,window.devicePixelRatio || 1);
    canvas.width=w*dpr; canvas.height=h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    if(w && h) background=backdrop(w,h);
  }
  // Show the full approach to the ridge when the blocker is off screen.
  // The terrain is the 120 m north track. The marker uses the oblique ray.
  function showProfile({west, fitted, raised, extension, color}) {
    ctx.fillStyle = '#090d12'; ctx.fillRect(0,0,w,h);
    const top = Math.max(h<260 && w>650 ? 78 : 130, .37*h), floor=h-(h<330?56:78);
    const zScale = (floor-top)/12, xScale = .9*w/68;
    const X = m => w*.05+(242-m)*xScale;
    const Y = z => floor-(z+5.25)*zScale;
    ctx.save();
    ctx.strokeStyle='#293038'; ctx.lineWidth=1;
    ctx.fillStyle='#a5b2bb'; ctx.font='12px monospace';
    for (let z=-4; z<=6; z+=2) {
      ctx.beginPath();ctx.moveTo(X(242),Y(z));ctx.lineTo(X(174),Y(z));ctx.stroke();
    }
    ctx.fillStyle='#343d47';ctx.beginPath();ctx.moveTo(X(242),floor);
    for(let m=242;m>=174;m-=2) ctx.lineTo(X(m),Y(Course.ground(m)));
    ctx.lineTo(X(174),floor);ctx.fill();
    ctx.strokeStyle='#cbd3df';ctx.lineWidth=2;ctx.stroke();
    for (const [m,label] of [[236,'C'],[210,'B'],[180,'A']]) {
      ctx.fillStyle='#ccd3da';ctx.textAlign='center';
      ctx.fillText(label,X(m),floor-6);
    }
    const base=Y(Course.ground(west));
    const tip=fitted?base-zScale*(1.5+2*extension):base;
    ctx.strokeStyle='#ffc461';ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(X(west),base);ctx.lineTo(X(west),tip);ctx.stroke();
    ctx.fillStyle='#ffc461';ctx.fillRect(X(west)-7,base-5,14,6);
    const ray=Course.path(west,raised);
    let caption='Fit mast to view path';
    if (fitted && extension===Number(raised)) {
      const z=m => mix(ray.tip,ray.relayTip,(west-m)/(west+84));
      const end=ray.hitWest??174;
      ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2.5;
      ctx.beginPath();ctx.moveTo(X(west),tip);ctx.lineTo(X(end),Y(z(end)));ctx.stroke();
      ctx.beginPath();ctx.arc(X(west),tip,4,0,tau);ctx.fill();
      if(ray.hitWest!==null) {
        const x=X(end),y=Y(z(end));
        ctx.beginPath();ctx.moveTo(x-6,y-6);ctx.lineTo(x+6,y+6);
        ctx.moveTo(x-6,y+6);ctx.lineTo(x+6,y-6);ctx.stroke();
        caption='Blocked '+(west-end).toFixed(1)+' m east of rover';
      } else caption='Clear to relay →';
    } else if (fitted) caption='Mast moving';
    ctx.fillStyle=color;
    ctx.textAlign='right';ctx.fillText(caption,X(174),top-6);
    ctx.textAlign='left';ctx.fillStyle='#cbd3df';
    if(w>650) ctx.fillText('TRACK PROFILE   /   2 m HEIGHT INTERVALS',X(242),top-6);
    ctx.restore();
  }
  function draw(state) {
    const {west, fitted, raised, extension, pulse, color, wheel, profile} = state;
    if (!background) return;
    if(profile) return showProfile(state);
    const s=Math.min(w*.097,h*.12,96), rx=.452*w, ry=h*.733;
    const g=Course.ground(west);
    const xAt = m => rx+(west-m)*s;
    const yAt = x => ry+(g-Course.ground(clamp(west-(x-rx)/s,174,242)))*s;
    ctx.drawImage(background,0,0);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(-2,h);
    for(let x=-2;x<=w+3;x+=3) ctx.lineTo(x,yAt(x));
    ctx.lineTo(w+3,h); ctx.closePath();
    ctx.lineWidth=2; ctx.strokeStyle='#e7e4dc'; ctx.stroke();
    ctx.clip();
    ctx.save();
    ctx.translate((west*s)%768,ry+g*s);
    ctx.fillStyle=dust;
    ctx.fillRect(-768,-h*2,w+768,h*4);
    ctx.restore();
    // Craters and boulders pass beneath the wheel line at different depths.
    const random=seed(355);
    for (let i=0;i<225;i++) {
      const m=155+random()*108;
      const depth=random()**1.3;
      const x=rx+(west-m)*s*(1+depth*.2), y=yAt(x)+h*(.04+depth*.33);
      const r = s*(.055+random()**4*.37);
      if (x < -r*4 || x>w+r*4) continue;
      ctx.fillStyle='#090c14aa';
      ctx.beginPath();ctx.ellipse(x-r*.86,y,r*1.81,r*.21,0,0,tau);ctx.fill();
      ctx.fillStyle='#4b4d51';ctx.beginPath();
      const crown = r*(.55+.3*Math.cos(m));
      ctx.moveTo(x-r,y);ctx.lineTo(x-r*.78,y-r*.24);ctx.lineTo(x-r*.60,y-crown*.8);
      ctx.lineTo(x+r*.35,y-crown);ctx.lineTo(x+r*.67,y-r*.31);
      ctx.lineTo(x+r,y); ctx.closePath();ctx.fill();
      ctx.fillStyle='#b9b7b0';ctx.beginPath();
      ctx.moveTo(x+r*.35,y-crown);ctx.lineTo(x+r*.67,y-r*.31);
      ctx.lineTo(x+r,y);ctx.lineTo(x-r*.08,y);ctx.lineTo(x+r*.13,y-crown*.6);ctx.fill();
    }
    ctx.restore();

    const ray=Course.path(west,raised), top=ry-(1.5+2*extension)*s;
    if (fitted && extension===Number(raised)) {
      // The relay is off the right edge. Use the actual 3D test for blockage.
      const end=ray.hitWest==null ? w+4 : Math.min(w+4,xAt(ray.hitWest));
      const yEnd=top+(ray.tip-ray.relayTip)*(end-rx)/(west+84);
      ctx.save();
      ctx.strokeStyle=color; ctx.lineWidth=1.6;
      ctx.shadowColor='#06090c'; ctx.shadowBlur=4;
      ctx.setLineDash([6,6]);ctx.beginPath();ctx.moveTo(rx,top);ctx.lineTo(end,yEnd);ctx.stroke();
      ctx.setLineDash([]);
      if (end < w) {
        ctx.lineWidth=3;
        ctx.beginPath();ctx.moveTo(end-6,yEnd-6);ctx.lineTo(end+6,yEnd+6);
        ctx.moveTo(end-6,yEnd+6);ctx.lineTo(end+6,yEnd-6);ctx.stroke();
      }
      if(pulse>=0 && pulse<1) {
        const f=pulse<.5 ? pulse*2 : ray.margin>0 ? (1-pulse)*2 : 1;
        ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=16;
        ctx.beginPath();ctx.arc(mix(rx,end,f),mix(top,yEnd,f),6,0,tau);ctx.fill();
      }
      ctx.restore();
    }
    const angle=Math.atan((Course.ground(west+1.25)-Course.ground(west-1.25))/2.5);
    ctx.save();ctx.translate(rx,ry);ctx.scale(s,s);
    drawRover(ctx,{angle,wheel,mast:extension,fitted,color});
    ctx.restore();
  }
  return {resize,draw};
};
