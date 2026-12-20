// Pinhole camera at the spacecraft, looking through a 60° circular reference field.
// View and body frames are illustrative. No fixed Apollo attitude is assumed.
(() => {
  'use strict';
  const rad=Math.PI/180, tau=2*Math.PI;
  const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const unit=a=>{const d=Math.hypot(...a);return a.map(x=>x/d);};
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const turn=(p,q,theta)=>p.map((x,i)=>x*Math.cos(theta)+q[i]*Math.sin(theta));
  const north=[0,0,1];
  function aim(obs,mode) {
    const target=mode==='limb'?'earth':mode;
    let f=obs[target].dir,r=unit(cross(f,north)),u=cross(r,f);
    if(mode==='limb') {
      // From low orbit, move the terrestrial horizon just above the centre.
      const angle=Math.max(0,obs.earth.radius-5)*rad;
      [f,u]=[turn(f,u,angle),turn(u,f,-angle)];
      [r,u]=[turn(r,u,-.24),turn(u,r,.24)];
    }
    return {f,r,u};
  }
  function pan({f,r,u},yaw,pitch) {
    [f,r]=[turn(f,r,yaw),turn(r,f,-yaw)];
    return {f:unit(turn(f,u,pitch)),r:unit(r),u:unit(turn(u,f,-pitch))};
  }
  // Body axes in the flight's non-rotating launch frame.
  function bodyAxes(name,id,t) {
    const theta=Launch.profile(id).greenwich*rad+7.292115e-5*t;
    const x=name==='earth'?[Math.cos(theta),Math.sin(theta),0]:unit(Coast.moon(id,t).map(v=>-v));
    const y=unit(cross(north,x));
    return [x,y,cross(x,y)];
  }
  // Original decorative, direction-fixed star field. Never used for navigation.
  let seed=127;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const stars=Array.from({length:7600},()=>{
    const a=tau*random(),z=random()*2-1,k=Math.sqrt(1-z*z);
    return [[Math.cos(a)*k,Math.sin(a)*k,z],random()**6];
  });
  const canvas=document.createElement('canvas'), raster=canvas.getContext('2d');
  function sky(ctx,w,h,view,focal) {
    const bg=ctx.createRadialGradient(w*.49,h*.46,0,w*.5,h*.5,Math.max(w,h)*.8);
    bg.addColorStop(0,'#0c1826'); bg.addColorStop(.7,'#040912'); bg.addColorStop(1,'#02040a');
    ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#d5efff';
    for(const [p,size] of stars) {
      const z=dot(p,view.f);
      if(z<=0)continue;
      const x=w/2+focal*dot(p,view.r)/z, y=h/2-focal*dot(p,view.u)/z;
      if(x<0||y<0||x>w||y>h) continue;
      ctx.globalAlpha=.22+size*.7;
      const d=.65+size*.87;
      ctx.fillRect(x,y,d,d);
      if(size>.86) {
        ctx.globalAlpha=.11;
        ctx.fillRect(x-1,y-1,d+2,d+2);
      }
    }
    ctx.globalAlpha=1;
  }
  // Solve the near ray/sphere intersection. In units of centre distance,
  // |lambda * ray - centre|² = s². Draw farther sphere first for occultations.
  function sphere(ctx,w,h,focal,view,obs,name,id,t,fast) {
    const body=obs[name],s=Math.sin(body.radius*rad), c2=1-s*s;
    const z=dot(body.dir,view.f),x=dot(body.dir,view.r),y=dot(body.dir,view.u);
    const half=Math.atan2(Math.hypot(w,h)*.5,focal);
    if(z<Math.cos(half+body.radius*rad+.04))return;
    const ratio=Math.min(devicePixelRatio||1,Math.sqrt((fast?100000:1280000)/(w*h)));
    const W=Math.round(w*ratio),H=Math.round(h*ratio),L=focal*ratio;
    const axes=bodyAxes(name,id,t);
    const into=a=>axes.map(axis=>dot(axis,a));
    const F=into(view.f),R=into(view.r),U=into(view.u),D=into(body.dir),sun=into(obs.sun);
    const earth=name==='earth',atmos=earth ? Math.min(.024,s*.018) : 0;
    const shade=Surfaces07[name];
    const radius=body.radius*rad;
    // Projection of the tangent cone on each coordinate axis bounds a small disc.
    function bounds(n,len) {
      const d=Math.hypot(n,z), a=Math.atan2(n,z);
      const b=Math.asin(Math.min(1,Math.sin(radius+atmos)/d));
      if(z<=Math.sin(radius+atmos))return [0,len];
      return [Math.max(0,Math.floor(len/2+L*Math.tan(a-b))-2),Math.min(len,Math.ceil(len/2+L*Math.tan(a+b))+2)];
    }
    const [xa,xb]=bounds(x,W),[ya,yb]=bounds(-y,H);
    if(xb<=xa||yb<=ya)return;
    const rw=xb-xa,rh=yb-ya;
    if(canvas.width!==rw)canvas.width=rw;
    if(canvas.height!==rh)canvas.height=rh;
    Surfaces07.prepare(name,body.radius);
    const data=raster.createImageData(rw,rh),px=data.data;
    const outer= Math.cos(radius+atmos)**2;
    for(let i=ya;i<yb;i++) {
      const v=(H/2-i-.5)/L, b0=z+v*y;
      const fx=F[0]+v*U[0],fy=F[1]+v*U[1],fz=F[2]+v*U[2];
      for(let j=xa;j<xb;j++) {
        const a=(j+.5-W/2)/L,b=b0+a*x,n2=1+v*v+a*a;
        if(b<=0||b*b<outer*n2)continue;
        const k=((i-ya)*rw+j-xa)*4,disc=b*b-c2*n2;
        if(disc<0) {
          if(earth) {
            const glow=1+disc/((c2-outer)*n2);
            px[k]=90;px[k+1]=172;px[k+2]=255;px[k+3]=190*glow**3;
          }
          continue;
        }
        const root=Math.sqrt(disc),lambda=c2/(b+root);
        const rgb=shade(((fx+a*R[0])*lambda-D[0])/s,((fy+a*R[1])*lambda-D[1])/s,
          ((fz+a*R[2])*lambda-D[2])/s,sun,root/Math.sqrt(n2)/s);
        px[k]=rgb>>16&255;px[k+1]=rgb>>8&255;px[k+2]=rgb&255;px[k+3]=255;
      }
    }
    raster.putImageData(data,0,0);
    ctx.drawImage(canvas,xa/ratio,ya/ratio,rw/ratio,rh/ratio);
  }
  function reticle(ctx,w,h,r,measure) {
    ctx.save();ctx.translate(w/2,h/2);
    ctx.strokeStyle=measure?'#ffc372':'#ddf5ffb3';ctx.lineWidth=1;
    ctx.beginPath();
    for(let i=0;i<4;i++) {
      ctx.moveTo(6,0);ctx.lineTo(13,0);
      if(measure) {
        for(let n=0;n<18;n++) {
          ctx.moveTo(r,0);ctx.lineTo(r+(n%3===0?8:3),0);
          ctx.rotate(tau/72);
        }
      } else {
        ctx.moveTo(r*Math.cos(.14),-r*Math.sin(.14));ctx.arc(0,0,r,-.14,.14);
        ctx.moveTo(r-5,0);ctx.lineTo(r+6,0);ctx.rotate(tau/4);
      }
    }
    ctx.stroke();
    if(measure) {
      ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.stroke();
    }
    ctx.restore();
  }
  function draw(ctx,w,h,id,t,obs,view,measure,fast) {
    const radius=Math.min(.392*Math.min(w,h),h/2-62), focal=radius/Math.tan(rad*Navigation07.field/2);
    sky(ctx,w,h,view,focal);
    const order=obs.moon.distance>obs.earth.distance?['moon','earth']:['earth','moon'];
    for(const name of order)sphere(ctx,w,h,focal,view,obs,name,id,t,fast);
    reticle(ctx,w,h,radius,measure);
  }
  globalThis.Window07={aim,pan,draw};
})();
