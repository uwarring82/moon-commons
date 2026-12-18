// Fixed illustrative lighting and invented surface detail. Neither disk supplies
// coordinates to the flight or visibility model. Bake each texture only once.
(() => {
  'use strict';
  const size = 448;
  const mix = (a,b,t) => a+(b-a)*t;
  const unit = x => Math.max(0, Math.min(1,x));
  const smooth = t => t*t*(3-2*t);
  function seed(n) {
    return () => (n = (Math.imul(n,1664525)+1013904223) >>> 0) / 4294967296;
  }
  const lattice = Float32Array.from({length:65536},seed(2081));
  function noise(x,y) {
    const i=Math.floor(x), j=Math.floor(y), p=i+256*j;
    const u=smooth(x-i), v=smooth(y-j);
    return mix(mix(lattice[p&65535],lattice[(p+1)&65535],u),
      mix(lattice[(p+256)&65535],lattice[(p+257)&65535],u),v)-.5;
  }
  function clouds(x,y) {
    // Stretch along latitude, twist around pressure centres, break into wisps.
    const ax=x-(y<0?-.64:.94), ay=y-(y<0?-.61:.55);
    const spin=(y<0?3.5:-4)*Math.exp(-9*(ax*ax+ay*ay));
    const a=2.8*(x-ax+ax*Math.cos(spin)-ay*Math.sin(spin));
    const b=6.2*(y-ay+ay*Math.cos(spin)+ax*Math.sin(spin));
    const u=a+.55*noise(4*a,b)+.16*noise(9*a,3*b);
    const v=b+.73*noise(2*a,b)+.19*noise(9*a,4*b);
    const vapor=noise(u,v)+.58*noise(2*u,2*v)+.45*noise(6*u,5*v)+
      .31*noise(14*u,13*v)+.23*noise(40*u,24*v);
    return smooth(unit(1.63*vapor+.15+.33*noise(295*x,315*y)));
  }
  function earth(p,i,x,y,z,light) {
    const lon=Math.atan2(.95*x-.31*y,z), lat=Math.asin(.31*x+.95*y);
    const coast=noise(2*lon,2*lat+31)+.44*noise(5*lon,6*lat)+.2*noise(lon*14,lat*16)
      +.12*noise(lon*43,lat*39)+.055*noise(lon*103,lat*89);
    const land=smooth(unit(28*(coast-.14)));
    const sand=unit(4*noise(3*lon,4*lat+17)+.52);
    const shelf=unit(1-10*Math.abs(coast-.12));
    const glint=95*Math.exp(-32*((x+.406)**2+(y+.17)**2));
    const water=glint*(1-land);
    const cloud=Math.max(clouds(lon,lat),unit((Math.abs(lat)-1.21)*6));
    const sun=Math.sqrt(unit(light)), haze=(1-z)**2;
    const rim=(sun+.08)*(haze+.5*haze**4);
    const r=mix(9+water,53+143*sand,land);
    const g=mix(62+water+52*shelf,88+64*sand,land);
    const b=mix(132+water+37*shelf,63+29*sand,land);
    p[i]=3+sun*mix(r,255,cloud)+112*rim;
    p[i+1]=10+sun*mix(g,254,cloud)+168*rim;
    p[i+2]=24+sun*mix(b,255,cloud)+223*rim;
  }

  // Project each impact bowl onto the sphere, compressing it towards the limb.
  function impacts() {
    const heights=new Float32Array(size*size), rng=seed(1969);
    for(let n=0;n<2800;n++) {
      const x=2*rng()-1,y=2*rng()-1,z=Math.sqrt(1-x*x-y*y);
      if (!(z>.12)) continue;
      const r=1+30/(1+n/22)*rng()+1.25*rng();
      const cx=(x+1)*size/2, cy=(y+1)*size/2, bound=1.6*r;
      for(let j=Math.max(0,Math.floor(cy-bound));j<Math.min(size,cy+bound);j++) {
        for(let i=Math.max(0,Math.floor(cx-bound));i<Math.min(size,cx+bound);i++) {
          const u=(i-cx)/r, v=(j-cy)/r, w=(x*u+y*v)/z;
          const d=Math.sqrt(u*u+v*v+w*w);
          if(d<1.6) heights[j*size+i]+=r*(.33*Math.exp(-28*(d-1)**2)-unit(1.1-d*d));
        }
      }
    }
    return heights;
  }

  function moon(p,i,x,y,z,light,bowls) {
    const u=Math.atan2(x,z), v=Math.asin(y);
    const basin=noise(3.1*u+1,3.1*v+3)+.36*noise(6*u,6*v)+.19*noise(17*u,17*v);
    const high=smooth(unit(basin*6+1.24));
    const stone=104+84*high+26*noise(12*u,13*v)+41*noise(37*u,38*v)+53*noise(129*u,131*v);
    const k=i/4;
    const slope=(bowls[k+1]-bowls[k-1])*.34+(bowls[k+size]-bowls[k-size])*.16;
    const relief=(slope||0)+(.1+.24*high)*noise(216*u,214*v);
    const sun=unit(light+.68*relief*unit(8*light+1));
    const brightness=stone*(.13+.98*Math.sqrt(sun));
    p[i]=brightness;
    p[i+1]=brightness+3;
    p[i+2]=brightness+11-12*sun;
  }

  function planet(paint) {
    let disk;
    return (ctx,x,y,r) => {
      if (!disk) {
        disk=document.createElement('canvas');
        disk.width=disk.height=size;
        const c=disk.getContext('2d');
        const image=c.createImageData(size,size);
        const bowls=paint===moon ? impacts() : null;
        for(let row=0; row<size; row++) for(let col=0; col<size; col++) {
          const a=(2*col+1)/size-1, b=(2*row+1)/size-1;
          const z=Math.sqrt(1-a*a-b*b);
          if (!(z>=0)) continue;
          const i=4*(row*size+col);
          paint(image.data,i,a,b,z,-.738*a-.327*b+.59*z,bowls);
          image.data[i+3]=255*unit(z*z*size*.32);
        }
        c.putImageData(image,0,0);
      }
      ctx.save();
      ctx.imageSmoothingEnabled=true;
      ctx.imageSmoothingQuality='high';
      if (paint===earth) {
        const glow=ctx.createRadialGradient(x,y,r*.99,x,y,r*1.17);
        glow.addColorStop(0,'#3fbcff82');
        glow.addColorStop(.23,'#237cff38');
        glow.addColorStop(1,'#237cff00');
        ctx.fillStyle=glow;
        ctx.fillRect(x-1.17*r,y-1.17*r,r*2.34,r*2.34);
      }
      ctx.drawImage(disk,x-r,y-r,2*r,2*r);
      ctx.restore();
    };
  }
  globalThis.Planets=Object.freeze({earth:planet(earth), moon:planet(moon)});
})();
