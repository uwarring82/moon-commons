// Original illustrative relief, coastlines and clouds. These supply colour only.
// Neither the observations nor the visibility tests sample these textures.
(() => {
  'use strict';
  const W=2048, H=W/2, M=W-1, N=W*H, TAU=2*Math.PI;
  const unit=x=>Math.min(1,Math.max(0,x));
  const rgb=(r,g,b)=>(Math.min(255,r)<<16)|(Math.min(255,g)<<8)|Math.min(255,b);
  const xLon=lon=>Math.round((lon/360+.5)*W);
  const yLat=lat=>Math.round((.5-lat/180)*H);
  function seed(n) {
    return () => (n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
  }

  // Periodic value noise. Add each octave a scanline at a time.
  function field(random, spacing, falloff) {
    const out=new Float32Array(N);
    for(let s=spacing, size=1;s>=2;s>>=1,size*=falloff) {
      const blend=new Float32Array(s), row=new Float32Array(W/s+1);
      for(let k=0;k<s;k++){
        const u=k/s;
        blend[k]=u*u*(3-2*u);
      }
      const next=new Float32Array(W/s+1), first=new Float32Array(W/s+1);
      for(let y=0;y<H+s;y+=s){
        row.set(next);
        for(let i=0;i<next.length-1;i++) next[i]=(2*random()-1)*size;
        next[next.length-1]=next[0];
        if(!y){first.set(next);continue;}
        if(y===H)next.set(first);
        for(let j=0;j<s;j++) {
          const v=blend[j];
          let p=W*(y-s+j), a=row[0]+v*(next[0]-row[0]);
          for(let i=1;i<row.length;i++){
            const b=row[i]+v*(next[i]-row[i]);
            for(let k=0;k<s;k++)out[p++]+=a+(b-a)*blend[k];
            a=b;
          }
        }
      }
    }
    return out;
  }

  // Equirectangular textures. Z is north, X is at zero longitude.
  function bilinear(data,offset,q,dx,dy,U,V) {
    const p=q+offset;
    const a=data[p]+U*(data[p+dx]-data[p]);
    const b=data[p+dy]+U*(data[p+dy+dx]-data[p+dy]);
    return a+V*(b-a);
  }
  function sample(x,y,z) {
    const u=W*(.5+Math.atan2(y,x)/TAU), v=H*(.5-Math.asin(z)/Math.PI);
    return ((u|0)&M)+W*Math.min(H-1,v|0);
  }

  let rock, slopeE, slopeN, globe, clouds, detail=0;
  function lunarMap(){
    const random=seed(71207), relief=field(random,128,.71);
    const fine=field(random,16,.65), lava=new Uint8ClampedArray(N);
    rock=new Uint8ClampedArray(N);
    // Hand-positioned mare shapes on the Earth-facing side and a few small
    // far-side plains. Warp their margins and keep highland cratering denser.
    const basins=[
      [-53,19,21,23],[-60,-3,14,16],[-40,3,11,16],[-29,11,13,9],
      [-18,34,25,18],[-13,14,11,9],[18,26,13,12],[32,9,16,11],
      [20,1,7,9],[49,8,6,6],[59,17,11,8],[55,-4,9,14],
      [37,-15,8,7],[-14,-19,20,10],[-39,-25,7,7],[2,56,45,5],
      [-89,-20,8,6],[150,-34,11,9],[-147,26,5,4],[100,27,6,5]
    ];
    for(const [lon,lat,rx,ry] of basins) {
      const cx=xLon(lon), cy=yLat(lat), a=W*rx/360, b=W*ry/360;
      for(let y=Math.max(0,cy-Math.ceil(1.5*b));y<=Math.min(H-1,cy+1.5*b);y++){
        const dy=(y-cy)/b;
        for(let x=cx-Math.ceil(1.5*a);x<=cx+1.5*a;x++){
          const dx=(x-cx)/a, p=y*W+(x&M);
          lava[p]=Math.max(lava[p],255*(1.15-dx*dx-dy*dy+relief[p]*.31+fine[p]*.12)*2);
        }
      }
    }
    for(let p=0;p<N;p++){
      rock[p]=183+23*relief[p]+14*fine[p]-lava[p]*.28+22*(random()-.5);
      relief[p]=(relief[p]*1.45+fine[p]*.26+.13*(random()-.5))*(1-lava[p]*.0027);
    }

    // Crater size controls wall height, not angular size of the whole body.
    function impact(cx,cy,r,fresh) {
      const q=Math.max(.15,Math.sin(Math.PI*cy/H)), h=Math.ceil(1.37*r);
      const w=Math.ceil(h/q), scale=Math.min(1,.55+5/r);
      for(let y=Math.max(0,cy-h);y<=Math.min(H-1,cy+h);y++){
        const dy=(y-cy)/r, dy2=dy*dy;
        for(let x=cx-w;x<=cx+w;x++){
          const dx=(x-cx)*q/r, ds=dx*dx+dy2;
          if(ds>1.92)continue;
          const p=y*W+(x&M), d=Math.sqrt(ds)+fine[p]*.037;
          const rim=Math.max(0,1-Math.abs(d-1)*3);
          const bowl=unit((1-d)*2.65);
          const peak=r>6?Math.max(0,1-d*4):0;
          relief[p]+=fresh*scale*r*(.075*rim*rim-.155*bowl+.14*peak);
          rock[p]+=fresh*(35*rim+23*peak-26*bowl+7*fine[p]);
        }
      }
    }
    for(let size=54,n=28;size>1;size/=2,n=Math.ceil(n*3.6)){
      for(let i=0;i<n;i++){
        const x=random()*W|0, y=H*Math.acos(2*random()-1)/Math.PI|0;
        if(lava[y*W+x] && random()<.72)continue;
        impact(x,y,size*(.58+random()*.66),.25+random());
      }
    }
    // Bright ejecta rays, strongest near the source.
    for(const [lon,lat,r] of [[-11,-43,8],[-20,10,9],[-48,24,5],[-38,8,4],[103,-9,6]]){
      const cx=xLon(lon), cy=yLat(lat), stretch=1/Math.cos(lat*TAU/360);
      for(let a=0;a<90;a++){
        const phi=random()*TAU, dx=Math.cos(phi)*stretch, dy=Math.sin(phi);
        const length=r*(4+random()**3*40);
        for(let i=1;i<length;i++){
          const d=(random()-.5)*(r+i*.06), x=(cx+dx*i+dy*d)|0, y=(cy+dy*i-dx*d)|0;
          if(y>=0&&y<H)rock[y*W+(x&M)]+=52*random()*(1-i/length);
        }
      }
      impact(cx,cy,r,1.35);
    }
    slopeE=new Int8Array(N);
    slopeN=new Int8Array(N);
    for(let y=1;y<H-1;y++){
      const factor=64/Math.max(.34,Math.sin(Math.PI*y/H));
      for(let x=0;x<W;x++){
        const p=y*W+x;
        slopeE[p]=Math.max(-120,Math.min(120,(relief[y*W+((x+1)&M)]-relief[y*W+((x-1)&M)])*factor));
        slopeN[p]=Math.max(-120,Math.min(120,(relief[p-W]-relief[p+W])*64));
      }
    }
  }

  function moon(x,y,z,light,limb){
    z=Math.max(-1,Math.min(1,z));
    const mu=x*light[0]+y*light[1]+z*light[2];
    let gradE,gradN,albedo;
    if(detail>0){
      const u=W*(.5+Math.atan2(y,x)/TAU),v=H*(.5-Math.asin(z)/Math.PI);
      const ix=u&M, iy=Math.min(H-1,v|0), U=u-(u|0),V=v-(v|0);
      const p=ix+iy*W, dx=ix===M?-M:1, dy=iy===H-1?0:W;
      // A second scale of small relief comes into focus near the surface.
      const tileY=(v*17)&(H-1),k=((u*17)&M)+W*tileY;
      // Crossfade to the equatorial belt to hide the tile's pinched poles.
      const k2=k^(W*H/2), blend=unit(Math.min(tileY,H-tileY)/225-.5);
      const near=.55*detail*blend, offset=.55*detail*(1-blend);
      gradE=bilinear(slopeE,0,p,dx,dy,U,V)+near*slopeE[k]+offset*slopeE[k2];
      gradN=bilinear(slopeN,0,p,dx,dy,U,V)+near*slopeN[k]+offset*slopeN[k2];
      albedo=bilinear(rock,0,p,dx,dy,U,V)+.45*(near*(rock[k]-160)+offset*(rock[k2]-160));
    }else{
      const p=sample(x,y,z);
      gradE=slopeE[p];gradN=slopeN[p];albedo=rock[p];
    }
    const c=Math.sqrt(Math.max(.000001,1-z*z));
    const east=(x*light[1]-y*light[0])/c, north=(light[2]-mu*z)/c;
    const n=mu-(east*gradE+north*gradN)/128;
    const lit=Math.sqrt(Math.max(0,n))*unit(1.08+mu*10);
    // Lift the Earth-facing shadows for display. This is illustrative fill
    // light, not calibrated radiometry or a prediction of naked-eye vision.
    const facing=x+(y*gradE+x*z*gradN)/(128*c);
    const fill=albedo*(.11+(.095+.29*Math.sqrt(Math.max(0,facing))+.07*(1-limb))*(1-unit(mu*3)));
    const day=albedo*lit*(1.04-.08*limb);
    return rgb(day*1.04+fill*.78,day+fill*.92+2,day*.94+fill*1.12+7);
  }

  function prepare(body, radius=0) {
    detail=unit((radius-19)/37);
    if(body==='moon'&&!rock) lunarMap();
    if(body==='earth'&&!globe) earthMap();
  }
  globalThis.Surfaces07={moon,earth,prepare};
  // Coastline sketches in degrees east and north. No historical weather data.
  function landMask(){
    const land=new Uint8Array(N);
    function fill(value,points){
      const xy=points.map((a,i)=>i%2?yLat(a):xLon(a));
      for(let y=0;y<H;y++){
        const edges=[];
        for(let i=0,j=xy.length-2;i<xy.length;j=i,i+=2){
          const a=xy[i+1], b=xy[j+1];
          if((a<=y)!==(b<=y))edges.push(Math.round(xy[i]+(y-a)/(b-a)*(xy[j]-xy[i])));
        }
        edges.sort((a,b)=>a-b);
        for(let i=0;i<edges.length;i+=2){
          for(let x=edges[i];x<edges[i+1];x++)land[W*y+(x&M)]=value;
        }
      }
    }
    const continent=(...points)=>fill(1,points);
    continent(-168,65,-161,71,-136,69,-124,71,-115,68,-98,72,-85,68,-91,56,-82,52,-77,56,
      -79,63,-70,59,-64,60,-55,52,-67,48,-61,45,-70,43,-75,36,-80,32,-80,25,-83,27,-84,30,
      -93,29,-97,26,-97,19,-91,19,-90,22,-86,21,-88,16,-83,15,-83,10,-78,9,-78,7,-85,10,
      -92,15,-102,18,-106,22,-113,30,-111,24,-115,28,-117,33,-124,40,-124,48,-135,58,
      -148,61,-164,55,-158,60,-166,61,-163,64);
    continent(-80,9,-76,11,-72,12,-61,10,-53,5,-50,0,-36,-5,-35,-10,-39,-17,-41,-22,
      -48,-25,-51,-32,-58,-36,-63,-41,-65,-46,-68,-51,-65,-55,-73,-54,-76,-46,-73,-36,
      -71,-20,-78,-10,-81,-4,-79,1,-77,5);
    continent(-74,78,-55,82,-23,83,-12,80,-24,72,-22,69,-42,60,-49,61,-54,70,-58,76);
    continent(-91,71,-73,72,-68,65,-61,64,-68,73,-80,75,-81,82,-97,80,-95,75);
    continent(-128,74,-118,73,-105,72,-102,78,-121,77);
    continent(-9,36,0,36,8,37,11,34,20,31,32,31,37,21,43,12,51,12,48,5,43,-2,
      39,-6,40,-15,34,-23,29,-32,19,-35,15,-29,12,-18,13,-12,8,-2,10,5,2,6,
      -7,5,-14,10,-17,16,-16,23,-10,28);
    continent(-9,37,-9,43,-1,44,-5,48,1,50,5,52,9,55,14,54,23,55,30,60,21,61,24,66,
      17,65,17,58,10,58,5,61,14,67,26,71,41,68,34,65,46,67,66,69,72,74,89,73,102,77,
      125,73,137,72,152,70,163,70,180,69,191,66,179,63,164,59,157,51,155,56,159,61,
      142,59,140,51,135,43,128,40,130,35,125,37,124,40,119,38,122,31,117,24,109,21,
      106,21,109,13,105,9,101,15,100,7,104,2,101,3,97,11,96,16,92,21,88,22,82,17,
      78,8,75,11,72,21,68,23,62,25,57,26,50,30,54,23,59,23,56,17,43,13,39,21,33,30,
      36,36,30,36,26,38,20,40,24,41,29,42,38,41,41,43,36,45,29,46,20,40,15,45,
      13,44,17,39,14,38,11,43,6,43,3,42,0,38,-5,36);
    continent(113,-22,122,-17,130,-12,136,-13,139,-18,143,-11,146,-17,153,-27,152,-34,
      147,-39,139,-35,133,-32,124,-33,115,-35);
    continent(131,-2,143,-3,151,-10,142,-9,137,-6);
    continent(95,5,103,1,107,-6,100,-3);
    continent(109,2,117,7,119,1,115,-4,110,-3);
    continent(139,36,142,43,145,45,143,41,135,33,130,33);
    continent(123,19,126,13,125,6,121,13);
    continent(166,-46,173,-41,179,-37,174,-36,172,-42);
    continent(49,-12,50,-18,45,-26,44,-20);
    continent(-6,50,-4,55,-6,59,0,58,2,51);
    continent(-11,51,-8,55,-6,54,-7,51);
    continent(-24,64,-21,67,-13,66,-16,63);
    continent(-85,22,-81,23,-75,20,-79,20);
    continent(105,-6,115,-7,114,-9,106,-8);
    continent(-180,-90,-180,-78,-122,-73,-76,-72,-58,-63,-63,-72,-28,-76,8,-71,62,-67,
      80,-69,112,-66,145,-68,165,-73,180,-77,180,-90);
    // Inland seas.
    fill(0,[47,47,51,47,54,40,52,37,49,39]);
    fill(0,[-92,48,-85,49,-81,45,-76,44,-83,43,-87,42,-87,46]);
    return land;
  }

  function earthMap(){
    const random=seed(91268), land=landMask();
    const weather=field(random,128,.67), terrain=field(random,64,.61);
    globe=new Uint8ClampedArray(N*3);
    clouds=new Uint8ClampedArray(N);
    for(let y=0;y<H;y++){
      const lat=90-y*180/H, abs=Math.abs(lat), band=Math.sin(lat*.24);
      for(let x=0;x<W;x++){
        const p=y*W+x, lon=x*360/W-180;
        const t=terrain[p], d=weather[p], w=terrain[p^(N-1)], h=weather[p^(N-1)];
        const sample=(((x+6*w)&M)+W*Math.max(0,Math.min(H-1,(y+5*t)|0)));
        const ice=unit((abs+5*d+1.5*t-68)*.22);
        let r,g,b;
        if(land[sample]||abs>79+3*d){
          const desert=lat>0 ? Math.max(unit((55-Math.abs(lon-28))*.055),unit((24-Math.abs(lon+111))*.063)) :
            unit((26-Math.abs(lon-133))*.05);
          const dryZone=.27+desert*.85;
          const arid=unit(dryZone*(1-Math.abs(abs-25)*.065)+.2*d+.18*t);
          const ground=19*t+10*w+9*d;
          r=51+ground+166*arid;
          g=83+ground+90*arid;
          b=56+ground+54*arid;
          r+=(224-r)*ice;g+=(234-g)*ice;b+=(235-b)*ice;
        }else{
          const ripple=6*t+5*d+2*w+2*h;
          const shore=land[(sample+6)&(N-1)]+land[(sample-6)&(N-1)]+
            land[(sample+5*W)&(N-1)]+land[(sample-5*W)&(N-1)];
          r=9+.5*ripple;
          g=49+ripple+11*shore;
          b=93+ripple+11*shore;
        }

        // Wind-sheared cloud filaments, with a small shadow offset below.
        const sx=x+47*t+32*band+11*h, sy=y+21*h+7*w;
        const i=(sx&M)+W*((sy|0)&(H-1));
        const f=weather[i]+.35*terrain[i]+.21*w+.16*t;
        const storm=unit((f-.28+.14*band)*1.15);
        const cloud=storm*(.95+.12*random());
        const layer=unit((d+.37*t+.12*h+.22*w-.20)*1.1);
        clouds[p]=255*layer*(.92+random()*.12);
        const shadow=1-.19*unit(weather[(i+W*3)&(N-1)]-.25);
        globe[3*p]=r*shadow*(1-cloud)+241*cloud;
        globe[3*p+1]=g*shadow*(1-cloud)+246*cloud;
        globe[3*p+2]=b*shadow*(1-cloud)+250*cloud;
      }
    }
  }

  function earth(x,y,z,light,limb){
    z=Math.max(-1,Math.min(1,z));
    const mu=x*light[0]+y*light[1]+z*light[2];
    let r,g,b;
    if(detail>0){
      const u=W*(.5+Math.atan2(y,x)/TAU),v=H*(.5-Math.asin(z)/Math.PI);
      const ix=u&M, iy=Math.min(H-1,v|0), U=u-(u|0),V=v-(v|0);
      const p=3*(ix+iy*W), dx=ix===M?-3*M:3, dy=iy===H-1?0:3*W;
      r=bilinear(globe,0,p,dx,dy,U,V);
      g=bilinear(globe,1,p,dx,dy,U,V);
      b=bilinear(globe,2,p,dx,dy,U,V);
      // Resolve smaller cloud structures as the view approaches Earth.
      const X=u*12+v*6,Y=v*27-u*4+10*H;
      const sx=X&M,sy=Y&(H-1),q=sx+sy*W;
      const density=bilinear(clouds,0,q,sx===M?-M:1,sy===H-1?W-N:W,X-(X|0),Y-(Y|0))/255;
      const k=((u*49+v*77)&M)+W*((v*83-u*51)&(H-1));
      const fine=clouds[k]/255;
      const cloud=unit(density*.87+(.32+.22*density)*fine)*detail;
      const shadow=1-.48*detail*clouds[(q+4*W+2)&(N-1)]/255;
      const edge=clouds[(q+W+1)&(N-1)]/255-density;
      const shade=(1-cloud)*shadow;
      const glow=cloud*(187+42*fine+45*edge);
      r=r*shade+glow;
      g=g*shade+glow+10*cloud;
      b=b*shade+glow+27*cloud;
    }else{
      const p=sample(x,y,z)*3;
      r=globe[p];g=globe[p+1];b=globe[p+2];
    }
    const lit=Math.sqrt(Math.max(0,mu+.035));
    const twilight=unit((mu+.14)*4);
    const grazing=1-limb, haze=grazing*grazing*grazing*(.20+.80*twilight);
    const shade=(lit+.117)*(1-.65*haze), edge=haze*haze*haze;
    return rgb(r*shade+29*haze+115*edge,
      g*shade+109*haze+126*edge+3,b*shade+226*haze+60*edge+8);
  }
})();
