/* Original botanical models. Foliage grows on bent surfaces attached to branches,
   with local, mipmapped botanical textures that keep the fine outlines when orbiting. */
function buildMountainForest(h) {
  const T = THREE, group = new T.Group();
  group.name = '杉林・楓・笹';
  h.add(group);
  let seed = 0xb38246;
  const random = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296);
  const range = (a,b) => a+(b-a)*random(), pick = a => a[Math.floor(random()*a.length)];
  const tau = 2*Math.PI, clamp = T.MathUtils.clamp;
  const V = (x,y,z) => new T.Vector3(x,y,z);
  const pointAt = (p,a,r,y=0) => V(p.x+Math.cos(a)*r,p.y+y,p.z+Math.sin(a)*r);
  const ca = Math.cos(.37), sa = Math.sin(.37);
  function local(x,z) { return [(x-3.1)*ca+(z-4.4)*sa,(x-3.1)*sa-(z-4.4)*ca]; }
  function furnishing(u,d) {
    return (Math.abs(u-2.15)<1.26 && Math.abs(d-7.2)<.84) ||
      (Math.abs(u+2.22)<.78 && Math.abs(d-2.3)<.79);
  }
  const ground=h.shrineGround;
  function groundPoint(x,z) { return V(x,ground(x,z),z); }

  function canvasMap(size,draw) {
    const c=document.createElement('canvas');c.width=c.height=size;
    draw(c.getContext('2d'),size);
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
    return map;
  }
  function field(u,v,frequency,salt=0) {
    const x=u*frequency,y=v*frequency,ix=Math.floor(x),iy=Math.floor(y);
    let fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
    function hash(i,j){
      let n=Math.imul((i%frequency+frequency)%frequency+13,73856093)^Math.imul((j%frequency+frequency)%frequency+19,19349663)^salt;
      n=Math.imul(n^(n>>>16),2246822507);return ((n^(n>>>13))>>>0)/4294967295;
    }
    const a=hash(ix,iy)*(1-fx)+hash(ix+1,iy)*fx;
    const b=hash(ix,iy+1)*(1-fx)+hash(ix+1,iy+1)*fx;
    return a+(b-a)*fy;
  }
  function dataMap(data,size,srgb=false,repeat=false) {
    const tex=new T.DataTexture(data,size,size,T.RGBAFormat);
    tex.flipY=true;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
    tex.magFilter=T.LinearFilter;tex.anisotropy=8;
    if(srgb)tex.colorSpace=T.SRGBColorSpace;
    if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.needsUpdate=true;return tex;
  }
  // The relief field is shared by the normal and roughness maps. A droplet is
  // a small curved optical surface; its highlight should move with the camera.
  function normalField(height,size,strength,repeat=false) {
    const normal=new Uint8Array(size*size*4);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const a=(y*size+x),i=4*a;
      const west=(x+size-1)%size,east=(x+1)%size,north=(y+size-1)%size,south=(y+1)%size;
      const nx=(height[y*size+west]-height[y*size+east])*strength;
      const ny=(height[south*size+x]-height[north*size+x])*strength;
      const d=1/Math.hypot(nx,ny,1);
      normal[i]=127.5+127.5*nx*d;normal[i+1]=127.5+127.5*ny*d;normal[i+2]=127.5+127.5*d;normal[i+3]=255;
    }
    return dataMap(normal,size,false,repeat);
  }
  function finishRelief(height,rough,size,strength,repeat=false){
    return {normalMap:normalField(height,size,strength,repeat),roughnessMap:dataMap(rough,size,false,repeat)};
  }
  // Widening a leaf in the middle instead of stroking a uniformly thick line
  // preserves taper and the integrity of the silhouette at grazing angles.
  function leaflet(c,x,y,tx,ty,r,color) {
    const dx=tx-x, dy=ty-y, size=Math.hypot(dx,dy)||1, nx=-dy/size*r,ny=dx/size*r;
    c.fillStyle=color;c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+dx*.50+nx,y+dy*.50+ny,tx,ty);
    c.quadraticCurveTo(x+dx*.53-nx,y+dy*.53-ny,x,y);c.fill();
  }
  function sprigMap(fern) {
    return canvasMap(512,(c,S)=>{
      const center=(t)=>S*(.5+.022*Math.sin(t*4.2)), y=(t)=>S*(.975-.943*t);
      const count=fern?17:23;
      const colors=fern?['#9bac72','#afbd83','#92ad76','#bdc996','#839e6a']:['#8faa88','#9cb295','#b5c6a2','#799a83','#adc09b','#91ae8f'];
      // Paint subbranches from the bottom inwards; tips remain independently readable.
      for(let row=0;row<count;row++) for(const side of [-1,1]){
        const t=.035+(row+.24*(side+1))/(count+1)*.94;
        const reach=S*(fern?.45:.44)*Math.pow(Math.sin((.19+t*.80)*Math.PI),.71)*(1-.30*t)*range(.90,1.03);
        const baseX=center(t),baseY=y(t),endX=baseX+side*reach,endY=baseY-S*(.07+.065*(1-t));
        leaflet(c,baseX,baseY,endX,endY,fern?5:6,fern?'#839466':'#76947a');
        const tips=Math.round((fern?10:12)*(1-.47*t));
        for(let i=0;i<tips;i++) for(const edge of [-1,1]){
          const f=(i+.38+.12*edge)/tips, sx=baseX+(endX-baseX)*f, sy=baseY+(endY-baseY)*f;
          const span=(1-.60*f)*range(fern?10:14,fern?17:27)*(1-.3*t);
          const tx=sx+side*(span*(fern?1.15:1.37)+range(0,7)),ty=sy+edge*span*.66-span*.33;
          leaflet(c,sx,sy,tx,ty,fern?3.0:2.7,pick(colors));
        }
        leaflet(c,baseX,baseY+.9,endX,endY,fern?1.0:.7,fern?'#c3c9a0':'#b2c4a2');
      }
      leaflet(c,S*.50,S*.988,center(.99),y(.99),3.8,fern?'#b6ba7e':'#8d9e7b');
      leaflet(c,center(.93),y(.93),S*.50,S*.012,4.2,pick(colors));
    });
  }
  const cedarMap=sprigMap(false),fernMap=sprigMap(true);
  function sprigSurface(map,fern) {
    const c=map.image, size=c.width, rgba=c.getContext('2d').getImageData(0,0,size,size).data;
    const height=new Float32Array(size*size),rough=new Uint8Array(rgba.length);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const n=y*size+x,i=4*n,coverage=rgba[i+3]/255,grain=rgba[i+1]/255;
      const pulse=Math.sin(x*.17+Math.cos(y*.14)*.9)*Math.cos(y*.031-x*.014);
      const wet=clamp(.40+.39*pulse+.22*(grain-.62),0,1);
      height[n]=coverage*(.27+grain*.48);
      const r=Math.round((fern?.55:.62)*255-wet*(fern?69:55));
      rough[i]=rough[i+1]=rough[i+2]=r;rough[i+3]=255;
    }
    return finishRelief(height,rough,size,fern?1.2:.95);
  }
  const cedarSurface=sprigSurface(cedarMap,false),fernSurface=sprigSurface(fernMap,true);
  const mapleForms=[];
  function makeMapleForm(hub,pigmentOutlines,apices,size) {
    const lobes=apices.map(p=>Math.atan2(p[1]-hub[1],p[0]-hub[0]));
    if(lobes[0]>0)lobes[0]-=tau;
    const directions=[];
    for(let k=0;k<7;k++){
      const a=lobes[k],before=k?(lobes[k-1]+a)*.5:a-.32;
      directions.push([before,k,-1],[(before+a)*.5,k,-.51],[a,k,0],[a+.13,k,.50]);
    }
    directions.push([lobes[6]+.36,6,1],[.97,6,1],[1.57,3,1],[2.17,0,-1]);
    function rim(a){
      const dx=Math.cos(a),dy=Math.sin(a);let furthest=0;
      for(const points of pigmentOutlines)for(let j=0;j<points.length;j++){
        const p=points[j],q=points[(j+1)%points.length],sx=q[0]-p[0],sy=q[1]-p[1],det=dx*sy-dy*sx;
        if(Math.abs(det)<.00001)continue;
        const x=p[0]-hub[0],y=p[1]-hub[1],t=(x*sy-y*sx)/det,f=(x*dy-y*dx)/det;
        if(f>=0&&f<=1)furthest=Math.max(furthest,t);
      }
      return [(hub[0]+dx*(furthest+1.6))/size,(hub[1]+dy*(furthest+1.6))/size];
    }
    const rays=directions.map(([a,lobe,side],key)=>({uv:rim(a),lobe,side,key}));
    // A straight chord can shave off the convex shoulder of a long lobe. Spend
    // rim vertices where they recover most of the painted silhouette.
    const refinements=rays.map((p,i)=>{
      const j=(i+1)%rays.length,q=rays[j],a=directions[i][0],b=directions[j][0]+(j===0?tau:0);
      const dx=q.uv[0]-p.uv[0],dy=q.uv[1]-p.uv[1],chord=Math.hypot(dx,dy)||1;
      let best;
      for(const f of [.18,.35,.50,.67,.83]){
        const uv=rim(a+(b-a)*f),error=Math.abs(dx*(uv[1]-p.uv[1])-dy*(uv[0]-p.uv[0]))/chord;
        if(!best||error>best.error)best={uv,error,key:i+f,lobe:f<.5?p.lobe:q.lobe,side:p.side+(q.side-p.side)*f};
      }
      return best;
    }).sort((a,b)=>b.error-a.error).slice(0,16);
    const shoulder=rays.filter((p,i)=>i<28?i%4!==(Math.floor(i/4)%2?1:3):i!==30);
    return {hub:[hub[0]/size,hub[1]/size],rays,shoulder,rim:[...rays,...refinements].sort((a,b)=>a.key-b.key)};
  }
  function mapleSurface() {
    const S=1024,U=S/2;
    const c=document.createElement('canvas'),h=document.createElement('canvas');c.width=c.height=h.width=h.height=S;
    const paint=c.getContext('2d'),relief=h.getContext('2d');relief.fillStyle='#777';relief.fillRect(0,0,S,S);
    const dropSites=[];
    function stroke(ctx,a,m,b,width,colour){
      ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...a);ctx.quadraticCurveTo(...m,...b);
      ctx.lineWidth=width;ctx.strokeStyle=colour;ctx.stroke();
    }
    for(let k=0;k<4;k++){
      const ox=(k%2)*U, oy=Math.floor(k/2)*U;
      paint.save();relief.save();paint.translate(ox,oy);relief.translate(ox,oy);
      const hub=[U*(.49+.011*Math.sin(k)),U*.636];
      const bladeData=[],path=new Path2D(),polygons=[],apices=[];
      const angles=[-3.16,-2.69,-2.14,-1.55,-1.01,-.48,.03];
      const lengths=[.235,.391,.51,.593,.514,.395,.237];
      for(let p=0;p<angles.length;p++){
        const a=angles[p]+.046*Math.sin(k*2.9+p),l=U*lengths[p]*(1+.028*Math.cos(k*3.4+p*2.6));
        const dx=Math.cos(a),dy=Math.sin(a),nx=-dy,ny=dx;
        const bend=(.022*Math.cos(k*1.7+p*2.2))*U;
        const spine=t=>[hub[0]+l*t*dx+nx*bend*t*t,hub[1]+l*t*dy+ny*bend*t*t];
        const radius=t=>l*(.119+.084*(1-t))*Math.pow(Math.sin(Math.PI*Math.min(1,t)),.85);
        const edge=(t,r)=>{const q=spine(t);return [q[0]+nx*r,q[1]+ny*r];};
        const outline=[];
        for(const side of [-1,1]){
          const half=[];
          for(let j=0;j<=38;j++){
            const t=j/38,r=radius(t)*(j%2?.90:1.09)*(1+.057*Math.sin(j*2.7+k));
            half.push(edge(t,side*r));
          }
          outline.push(...(side<0?half:half.reverse()));
        }
        path.moveTo(...outline[0]);for(let j=1;j<outline.length;j++)path.lineTo(...outline[j]);path.closePath();
        polygons.push(outline);apices.push(spine(1));
        bladeData.push({spine,radius,edge});
      }
      // The lobes join at a broad palm above a separate petiole.
      path.moveTo(hub[0]+U*.18,hub[1]-U*.067);
      path.quadraticCurveTo(hub[0],hub[1]+U*.13,hub[0]-U*.19,hub[1]-U*.067);
      path.lineTo(hub[0],hub[1]-U*.20);path.closePath();
      const left=[hub[0]-U*.19,hub[1]-U*.067],right=[hub[0]+U*.18,hub[1]-U*.067],palm=[];
      for(let j=0;j<=16;j++){
        const t=j/16,s=1-t;palm.push([s*s*left[0]+2*s*t*hub[0]+t*t*right[0],
          s*s*left[1]+2*s*t*(hub[1]+U*.13)+t*t*right[1]]);
      }
      palm.push([hub[0],hub[1]-U*.20]);polygons.push(palm);
      mapleForms.push(makeMapleForm(hub,polygons,apices,U));
      const end=[hub[0]-U*.067,hub[1]+U*.285],mid=[hub[0]-U*.018,hub[1]+U*.125];
      stroke(paint,hub,mid,end,U*.0105,'#bc9257');
      stroke(relief,hub,mid,end,U*.010,'#9f9f9f');
      paint.fillStyle='#decba0';paint.fill(path);relief.fillStyle='#868686';relief.fill(path);
      paint.save();relief.save();paint.clip(path);relief.clip(path);
      for(const {spine,radius,edge} of bladeData){
        const grd=paint.createLinearGradient(...spine(.04),...spine(.97));
        grd.addColorStop(0,'rgba(127,117,62,.28)');grd.addColorStop(.48,'rgba(245,204,140,.22)');grd.addColorStop(1,'rgba(153,110,67,.29)');
        stroke(paint,spine(0),spine(.47),spine(1),U*.084,grd);
        for(let j=1;j<=10;j++)for(const side of [-1,1]){
          const t=.025+j*.078+(side>0?.015:0),s=Math.min(.985,t+.075);
          const start=spine(t),middle=edge(t+.018,side*radius(t)*.40),tip=edge(s,side*radius(s)*.93);
          stroke(paint,start,middle,tip,U*.0030*(1.15-t),'rgba(114,98,61,.43)');
          stroke(relief,start,middle,tip,U*.0036*(1.15-t),'#9e9e9e');
          if(j%2===0){
            const lv=edge(t+.025,side*radius(t)*.39);
            stroke(paint,lv,edge(t+.03,side*radius(t)*.54),edge(t+.002,side*radius(t)*.84),.64,'rgba(190,151,84,.55)');
          }
        }
        stroke(paint,spine(0),spine(.43),spine(.91),U*.0048,'#ddba81');
        stroke(relief,spine(0),spine(.43),spine(.91),U*.0055,'#b1b1b1');
      }
      for(let j=0;j<100;j++){
        const x=(.5+.46*Math.sin(j*23.4+k*2.3))*U,y=(.437+.40*Math.sin(j*14.23+k))*U;
        const rad=(.0015+.005*((j*17+k*13)%32)/32)*U;
        paint.fillStyle='rgba(118,83,51,.23)';paint.beginPath();paint.ellipse(x,y,rad*1.6,rad,.9,0,tau);paint.fill();
      }
      paint.restore();relief.restore();paint.restore();relief.restore();
      if(k!==1)for(const [u,v,r] of k===2?[[.503,.339,.015],[.475,.55,.007],[.510,.49,.005]]:k===3?[[.344,.434,.009],[.465,.571,.006]]:[[.49,.242,.011]]){
        dropSites.push([ox+U*u,oy+U*v,U*r]);
      }
    }
    const cData=paint.getImageData(0,0,S,S),colors=cData.data,veins=relief.getImageData(0,0,S,S).data;
    const ht=new Float32Array(S*S),rough=new Uint8Array(colors.length);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){
      const a=y*S+x,i=a*4;
      if(colors[i+3]<8){ht[a]=.48;rough[i]=rough[i+1]=rough[i+2]=150;rough[i+3]=255;continue;}
      const u=x/S,v=y/S,cell=field(u,v,74,241),blotch=field(u,v,21,271),wax=field(u,v,12,37);
      const g=field(u,v,158,41),shade=.79+.19*blotch+.085*cell+.018*g;
      colors[i]*=shade+.045;colors[i+1]*=shade;colors[i+2]*=shade-.018;
      ht[a]=veins[i]/255+.043*(cell-.5)+.018*g;
      rough[i]=rough[i+1]=rough[i+2]=Math.round(59+56*wax+27*cell+45*Math.max(0,(veins[i]/255-.55)));
      rough[i+3]=255;
    }
    for(const [cx,cy,r] of dropSites){
      for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){
        const a=y*S+x,i=4*a,r2=((x-cx)/r)**2+((y-cy)/r)**2;if(r2>=1 || colors[i+3]<210)continue;
        const cap=Math.sqrt(1-r2);ht[a]+=.74*cap;rough[i]=rough[i+1]=rough[i+2]=27+12*(1-cap);
      }
    }
    paint.putImageData(cData,0,0);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
    return {map,...finishRelief(ht,rough,S,3.2)};
  }
  const mapleSkin=mapleSurface();
  function barkSurface(){
    const S=512,paint=new Uint8Array(S*S*4),rough=new Uint8Array(paint.length),height=new Float32Array(S*S);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){
      const j=y*S+x,i=j*4,u=x/S,v=y/S;
      const twist=field(u,v,5,334)*.075+field(u,v,13,387)*.015;
      const layer=field((u+twist)*6,v,8,357),fibre=field((u+twist)*9,v,17,177);
      const breakage=field(u*2,v,31,796),fleck=field(u,v,149,181);
      const gap=Math.exp(-((layer-.56)**2)*1000)*(.37+.63*breakage);
      const plate=clamp(.78*layer+.32*fibre-.42*gap,0,1);
      const lum=118+51*plate+19*breakage+9*fleck;
      paint[i]=lum+10+6*fibre;paint[i+1]=lum-1;paint[i+2]=lum-13-7*plate;paint[i+3]=255;
      rough[i]=rough[i+1]=rough[i+2]=Math.round(119+47*breakage+34*plate-22*gap);rough[i+3]=255;
      height[j]=.26*plate-.16*gap+.08*fibre+.07*fleck;
    }
    return {map:dataMap(paint,S,true,true),...finishRelief(height,rough,S,2.7,true)};
  }
  const barkSkin=barkSurface();
  function rockAndMoss() {
    const S=512,rock=new Uint8Array(S*S*4),moss=new Uint8Array(rock.length),rough=new Uint8Array(rock.length);
    const height=new Float32Array(S*S),mossHeight=new Float32Array(S*S);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){
      const j=y*S+x,i=4*j,u=x/S,v=y/S;
      const middle=field(u,v,13,11), stratum=field(u+middle*.13,v+middle*.08,6,28);
      const crystal=field(u,v,188,9),sand=field(u,v,91,17),iron=field(u,v,44,51);
      const seam=Math.exp(-((stratum-.51)**2)*10200);
      const mica=clamp((crystal+.18*sand-.79)*3.5,0,1);
      const silt=clamp((middle-.26)*3.3,0,1);
      const lum=151+42*stratum+15*middle+30*sand+22*mica-30*seam;
      rock[i]=lum+6*iron;rock[i+1]=lum+7*middle;rock[i+2]=lum-2*iron+4*silt;rock[i+3]=255;
      rough[i]=rough[i+1]=rough[i+2]=Math.round(48+59*iron+39*sand+22*seam+13*(1-silt));rough[i+3]=255;
      height[j]=.25*middle+.15*sand+.105*crystal+.09*mica-.20*seam;
      // Cushion clusters change hue and brightness across millimetre leaves,
      // with dark hollows and a paler yellow-green growing tip.
      const tuft=field(u,v,73,722),bud=Math.pow(tuft,.70),carpet=field(u,v,23,185);
      mossHeight[j]=.30*carpet+.30*bud+.085*field(u+carpet*.012,v+tuft*.009,171,221);
      moss[i]=89+47*bud+32*carpet+12*mica;moss[i+1]=110+57*bud+27*carpet;
      moss[i+2]=64+35*bud+22*carpet;moss[i+3]=255;
    }
    return {map:dataMap(rock,S,true,true),moss:dataMap(moss,S,true,true),
      mossNormal:normalField(mossHeight,S,3.1,true),...finishRelief(height,rough,S,3.9,true)};
  }
  const strata=rockAndMoss();
  function broadleafSurface(){
    const S=256,pigment=new Uint8Array(S*S*4),rough=new Uint8Array(pigment.length),heights=new Float32Array(S*S);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){
      const j=y*S+x,i=4*j,u=x/S,v=y/S,t=1-v,cross=u*2-1;
      const midrib=Math.exp(-((cross/(.018+.025*v))**2));
      const rays=.5+.5*Math.cos(t*94+Math.abs(cross)*6.2+cross*cross*4.7);
      const secondary=rays**9*(1-Math.abs(cross))*.66;
      const cells=field(u,v,32,101),water=field(u,v,6,227);
      const luma=215+8*cells+15*midrib+9*secondary-6*Math.abs(cross);
      pigment[i]=luma-3+9*midrib;pigment[i+1]=luma+5;pigment[i+2]=luma-5;pigment[i+3]=255;
      rough[i]=rough[i+1]=rough[i+2]=Math.round(66+52*water+17*midrib+13*secondary+13*cells);rough[i+3]=255;
      heights[j]=.39*midrib+.11*secondary+.03*cells+.035*Math.cos(cross*83);
    }
    return {map:dataMap(pigment,S,true),...finishRelief(heights,rough,S,2.35)};
  }
  const broadleafSkin=broadleafSurface();
  // Keep the arrangement of trees, stones and fronds independent of the pixels
  // used to paint their surfaces. This is the original layout's seed state.
  seed=0x378b16d0;
  const colorCache=new Map();
  function color(s){if(!colorCache.has(s))colorCache.set(s,new T.Color(s));return colorCache.get(s);}
  function batch(name,options) {
    return {name,options,pos:[],uv:[],color:[],index:[]};
  }
  const bWood=batch('树皮与枝干',{...barkSkin,roughness:1,normalScale:new T.Vector2(.66,.66)});
  const bCedar=batch('雪杉针簇',{map:cedarMap,...cedarSurface,alphaTest:.24,roughness:1,normalScale:new T.Vector2(.53,.53),side:T.DoubleSide});
  const bFern=batch('蕨类叶片',{map:fernMap,...fernSurface,alphaTest:.22,roughness:1,normalScale:new T.Vector2(.64,.64),side:T.DoubleSide});
  const bMaple=batch('枫叶',{...mapleSkin,alphaTest:.23,roughness:1,normalScale:new T.Vector2(.82,.82),side:T.DoubleSide});
  const bStems=batch('枫叶叶柄与脉肩',{roughness:.52});
  const bDew=batch('叶面凝露',{color:0xd7eced,roughness:.055,metalness:0,transparent:true,opacity:.64,depthWrite:false});
  const bLeaf=batch('笹与阔叶',{...broadleafSkin,roughness:1,normalScale:new T.Vector2(.62,.62),side:T.DoubleSide});
  const bStone=batch('雨洗岩面与苔皮',{map:strata.map,normalMap:strata.normalMap,normalScale:new T.Vector2(.73,.73),
    roughnessMap:strata.roughnessMap,roughness:1});
  const bMoss=batch('岩缝苔丛',{roughness:.95,side:T.DoubleSide});bStone.moss=[];
  function add(b,p,u,v,c,shade=1) {
    b.pos.push(p.x,p.y,p.z);b.uv.push(u,v);
    b.color.push(c.r*shade,c.g*shade,c.b*shade);
    return b.pos.length/3-1;
  }
  function addFace(b,i,j,k){b.index.push(i,j,k);}
  function commit(b) {
    if(!b.index.length)return;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    g.setAttribute('color',new T.Float32BufferAttribute(b.color,3));
    g.setIndex(b.index);g.computeVertexNormals();g.computeBoundingSphere();
    const mat=b===bDew?new T.MeshPhysicalMaterial({...b.options,ior:1.333,clearcoat:.85,clearcoatRoughness:.045}):
      new T.MeshStandardMaterial({vertexColors:true,...b.options});
    if(b===bDew){
      mat.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          float waterFresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
          diffuseColor.a=mix(.12,.72,waterFresnel);
          outgoingLight=outgoingLight*.74+reflectedLight.directSpecular*1.90+reflectedLight.indirectSpecular*.45;
          #include <opaque_fragment>`);
      };
    }
    if(b===bStone){
      g.setAttribute('crown',new T.Float32BufferAttribute(b.moss,1));
      mat.onBeforeCompile=shader=>{
        shader.uniforms.mossSurface={value:strata.moss};shader.uniforms.mossMicrorelief={value:strata.mossNormal};
        shader.vertexShader='attribute float crown; varying float mossCrown;\n'+shader.vertexShader;
        shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmossCrown=crown;');
        shader.fragmentShader='uniform sampler2D mossSurface; uniform sampler2D mossMicrorelief; varying float mossCrown;\n'+shader.fragmentShader;
        shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
          vec3 rockPigment=texture2D(map,vMapUv).rgb;
          vec3 mossPigment=texture2D(mossSurface,vMapUv*1.67).rgb;
          float fringedMoss=smoothstep(.23,.62,mossCrown+(rockPigment.g-.48)*.95+(mossPigment.g-.40)*1.2);
          diffuseColor.rgb*=mix(rockPigment,mossPigment,fringedMoss);
        `);
        shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          roughnessFactor=mix(roughnessFactor,.91,fringedMoss);
        `);
        shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',
          T.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;',`
            vec3 tuftNormal=texture2D(mossMicrorelief,vMapUv*1.67).xyz*2.-1.;
            mapN=normalize(mix(mapN,tuftNormal,fringedMoss));
            mapN.xy *= normalScale;
          `));
      };
    }
    if([bCedar,bFern,bMaple,bLeaf].includes(b)){
      // A restrained, warm transmitted component at backlit angles preserves
      // the difference between a thin leaf and a two-sided painted sheet.
      mat.alphaToCoverage=!!b.options.alphaTest;
      mat.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          #if NUM_DIR_LIGHTS > 0
          float thinLight = smoothstep(-0.12,0.84,dot(-normal,directionalLights[0].direction));
          outgoingLight += 0.125 * thinLight * diffuseColor.rgb * vec3(1.12,.86,.52) * directionalLights[0].color;
          #endif
          #include <opaque_fragment>`);
      };
    }
    const m=new T.Mesh(g,mat);
    m.name=b.name;m.castShadow=b!==bDew;m.receiveShadow=true;group.add(m);
  }
  const up=V(0,1,0);
  function branch(path,radii,shade,sides=8){
    const start=bWood.pos.length/3,c=color(shade);let yUv=0;
    const axis=path.at(-1).clone().sub(path[0]).normalize();
    const ref=Math.abs(axis.y)>.89?V(1,0,0):up;
    const grooves=Array.from({length:sides},()=>range(.85,1.13));
    for(let i=0;i<path.length;i++){
      const tangent=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize();
      const basis=tangent.clone().cross(ref).normalize(),other=tangent.clone().cross(basis);
      if(i)yUv+=path[i-1].distanceTo(path[i])*.48;
      for(let k=0;k<=sides;k++) {
        const a=tau*k/sides,r=radii[i]*grooves[k%sides];
        const p=path[i].clone().addScaledVector(basis,Math.cos(a)*r).addScaledVector(other,Math.sin(a)*r);
        add(bWood,p,k/sides,yUv,c,.78+.21*grooves[k%sides]);
        if(i && k) {
          const j=start+(sides+1)*i+k;addFace(bWood,j-sides-2,j-sides-1,j);addFace(bWood,j-sides-2,j,j-1);
        }
      }
    }
  }
  const leafFocus=V(2.28,6.46,.91),dewTint=new T.Color(0xffffff);
  function droplet(at,n,r,tilt){
    const tangent=n.clone().cross(Math.abs(n.y)>.92?V(1,0,0):up).normalize(),across=n.clone().cross(tangent);
    const rows=[],sides=8;
    for(const [rad,ht] of [[.77,0],[1,.37],[.69,.80]]){
      const row=[];
      for(let j=0;j<sides;j++){
        const a=j/sides*tau,dx=Math.cos(a),dy=Math.sin(a);
        const p=at.clone().addScaledVector(tangent,rad*r*(1.06*dx+.13*ht*tilt))
          .addScaledVector(across,r*rad*.91*dy).addScaledVector(n,ht*r);
        row.push(add(bDew,p,0,0,dewTint));
      }
      rows.push(row);
    }
    const tip=add(bDew,at.clone().addScaledVector(n,r*.97).addScaledVector(tangent,.12*r*tilt),.5,1,dewTint);
    for(let j=0;j<sides;j++){
      const k=(j+1)%sides;
      for(let row=1;row<rows.length;row++){
        const a=rows[row-1],b=rows[row];addFace(bDew,a[j],a[k],b[k]);addFace(bDew,a[j],b[k],b[j]);
      }
      addFace(bDew,rows[2][j],rows[2][k],tip);
    }
  }
  function petiole(points,radii,tint) {
    const axis=points[2].clone().sub(points[0]).normalize(),right=axis.clone().cross(up).normalize(),other=axis.clone().cross(right);
    let prev;
    for(let i=0;i<3;i++){
      const ring=[];
      for(let j=0;j<3;j++){
        const a=tau*j/3+.38,r=radii[i],p=points[i].clone().addScaledVector(right,r*Math.cos(a)).addScaledVector(other,r*Math.sin(a));
        ring.push(add(bStems,p,j/3,i*.5,tint,.83+.10*i));
      }
      if(i)for(let j=0;j<3;j++){
        const k=(j+1)%3;addFace(bStems,prev[j],prev[k],ring[k]);addFace(bStems,prev[j],ring[k],ring[j]);
      }
      prev=ring;
    }
  }
  function mapleLamina(base,angle,length,width,drop,lift,roll,tint){
    const variant=Math.abs(Math.floor((base.z+base.y*2.1+angle)*17.3))%4,form=mapleForms[variant],hub=form.hub;
    const close=base.distanceToSquared(leafFocus)<1.7,phase=base.x*7.8+base.z*4.9+angle,c=color(tint);
    const dir=V(Math.cos(angle),0,Math.sin(angle)),lat=V(-dir.z,0,dir.x),arch=Math.sin(phase);
    function surface(u,v,relief=0){
      const t=1-v,curve=Math.sin(Math.PI*t),s=width*(u-.5),twist=roll+arch*(t-.22)*.55;
      const p=base.clone().addScaledVector(dir,length*t).addScaledVector(lat,s*Math.cos(twist)-relief*Math.sin(twist));
      p.y+=curve*lift+drop*t*t+s*Math.sin(twist)-Math.abs(s)*(.17+curve*.21)+relief*Math.cos(twist);
      return p;
    }
    function vertex(p,u,v){
      return add(bMaple,p,(u+variant%2)*.5,(2-Math.floor(variant/2)-v)*.5,c,.80+.18*(1-v)-.045*Math.abs(u-.5));
    }
    const crown=surface(...hub),center=vertex(crown,...hub),rows=[],innerPoints=[];
    const stations=close?[[.37,form.shoulder],[.73,form.rays],[1,form.rim]]:[[.42,form.shoulder],[1,form.rim]];
    for(const [f,rays] of stations){
      const row=[];
      for(const ray of rays){
        const [x,y]=ray.uv,u=hub[0]+(x-hub[0])*f,v=hub[1]+(y-hub[1])*f;
        const curl=Math.sin(phase+ray.lobe*1.82),twist=Math.cos(phase*.63+ray.lobe*1.53);
        const ridge=Math.pow(1-Math.abs(ray.side),1.4);
        const dist=Math.min(1.15,Math.hypot(x-hub[0],y-hub[1])/.43);
        const z=width*dist*(.059*(ridge-.62)*Math.sin(f*2.76)+f*f*(.055*curl+.058*twist*ray.side));
        const p=surface(u,v,z);
        row.push({key:ray.key,id:vertex(p,u,v)});
        if(!rows.length)innerPoints.push(p);
      }
      if(!rows.length)for(let j=0;j<row.length;j++)addFace(bMaple,center,row[(j+1)%row.length].id,row[j].id);
      else {
        const inner=rows.at(-1);
        let i=0,j=0;
        while(i<inner.length||j<row.length){
          const a=inner[i%inner.length].id,b=row[j%row.length].id;
          const nextI=i+1<inner.length?inner[i+1].key:i<inner.length?32:Infinity;
          const nextJ=j+1<row.length?row[j+1].key:j<row.length?32:Infinity;
          if(nextI<=nextJ){i++;addFace(bMaple,a,inner[i%inner.length].id,b);}
          else {j++;addFace(bMaple,a,row[j%row.length].id,b);}
        }
      }
      rows.push(row);
    }
    const stemColor=color(variant%2?'#ac8152':'#a3653d'),stem=surface(hub[0]-.044,hub[1]+.163);
    stem.y+=length*.023;
    petiole([base,stem,crown],[length*.0075,length*.0064,length*.0044],stemColor);
    const h=Math.abs(Math.sin(phase*783.13+base.y*16.6)*32456.77)%1;
    if(h<(close?.22:.017) && length>.17){
      const j=4+3*(Math.floor(h*917)%5),a=innerPoints[j],b=innerPoints[j+1];
      const at=crown.clone().multiplyScalar(.24).addScaledVector(a,.52).addScaledVector(b,.24);
      const n=b.clone().sub(crown).cross(a.clone().sub(crown)).normalize();
      droplet(at.addScaledVector(n,.00018),n,length*(.009+.010*Math.abs(Math.sin(phase*9.9))),Math.sin(phase));
    }
  }
  function pinnateSpray(b,base,angle,length,width,drop,lift,roll,c,phase){
    const fern=b===bFern,count=fern?17:23,dir=V(Math.cos(angle),0,Math.sin(angle)),lat=V(-dir.z,0,dir.x);
    // Each UV band follows the painted primary pinna, from its actual attachment
    // on the rachis through a flexing elbow to a separately turned outer tip.
    for(const side of [-1,1])for(let i=0;i<count;i++){
      const start=b.pos.length/3,turn=Math.sin(phase+2.17*i+side),shape=Math.cos(i*.93+phase);
      for(let j=0;j<2;j++){
        const edge=i+j,offset=.24*(side+1);
        const t=edge===0?0:edge===count?1:.035+(edge-.5+offset)/(count+1)*.94;
        const root=edge===0?0:edge===count?1:.025+t*.943,center=.5+.022*Math.sin(4.2*t);
        for(const f of [0,.46,1]){
          const u=center+(side<0?-center:1-center)*f,s=width*(u-.5);
          const rise=(.07+.065*(1-t))*Math.min(1,f*1.38);
          const v=clamp(root+rise*Math.min(1,root*17),0,1);
          const p=base.clone().addScaledVector(dir,length*v)
            .addScaledVector(lat,s*Math.cos(roll)-Math.sin(roll)*f*f*width*.062*turn);
          const curl=width*(f*f*.10*turn+.044*shape*Math.sin(Math.PI*f));
          p.y+=Math.sin(Math.PI*v)*lift+drop*v*v+s*Math.sin(roll)-Math.abs(s)*(.17+Math.sin(Math.PI*v)*.21)+curl;
          add(b,p,u,v,c,.80+.18*v-.035*f);
        }
      }
      for(let j=0;j<2;j++){
        const a=start+j;
        if(side<0){addFace(b,a,a+4,a+1);addFace(b,a,a+3,a+4);}
        else {addFace(b,a,a+1,a+4);addFace(b,a,a+4,a+3);}
      }
    }
  }
  // Cedar and fern sprays are attached to their branch in world space.
  function frond(b,base,angle,length,width,drop,lift,roll,tint){
    if(b===bMaple){mapleLamina(base,angle,length,width,drop,lift,roll,tint);return;}
    const n=5, start=b.pos.length/3, c=color(tint);
    const phase=base.x*2.37+base.z*1.62+angle*1.83+length,variation=Math.abs(Math.sin(phase*63.17)*39247.13)%1;
    const closeFern=(base.x-8.8)**2+(base.z-1.72)**2<1.25 || (base.x-2.06)**2+(base.z+4.98)**2<1.2;
    const nearCedar=base.x<3.2 && base.z>-4.35 && base.y>2;
    if(variation<(b===bFern?(closeFern?.54:.10):(nearCedar?.115:.004))){
      pinnateSpray(b,base,angle,length,width,drop,lift,roll,c,phase);return;
    }
    const dir=V(Math.cos(angle),0,Math.sin(angle)), lat=V(-dir.z,0,dir.x);
    for(let i=0;i<=n;i++){
      const t=i/n,curve=Math.sin(Math.PI*t);
      const mid=base.clone().addScaledVector(dir,length*t);
      mid.y+=curve*lift+drop*t*t;
      for(let k=-1;k<=1;k++){
        const spread=width*.5*k;
        const twist=roll;
        const p=mid.clone().addScaledVector(lat,spread*Math.cos(twist));
        p.y+=spread*Math.sin(twist)-Math.abs(spread)*(.17+curve*.21);
        const u=(k+1)/2;
        add(b,p,u,t,c,.79+.19*t-.035*Math.abs(k));
      }
      if(i) for(let k=0;k<2;k++) {
        const j=start+(i-1)*3+k;addFace(b,j,j+1,j+4);addFace(b,j,j+4,j+3);
      }
    }
  }
  const cedarHues=['#a9c2af','#bfd1af','#adc8bd','#9fbaaa','#bdd0ba','#d4dcab'];
  function cedar(x,z,height,spread){
    const foot=groundPoint(x,z);foot.y-=.06;
    const lean=V(range(-.27,.27),0,range(-.23,.23));
    const axis=t=>foot.clone().addScaledVector(lean,Math.sin(t*2.4)).add(V(0,height*t,0));
    const rad=height*.024;
    branch([axis(0),axis(.07),axis(.3),axis(.55),axis(.77),axis(1)],
      [rad*1.58,rad*1.11,rad*.91,rad*.72,rad*.39,.013],'#b29a84',12);
    for(let k=0;k<6;k++){
      const a=tau*k/6+range(-.23,.23),tip=pointAt(foot,a,rad*range(2.4,4));
      tip.y=ground(tip.x,tip.z)+.014;
      branch([axis(.04),pointAt(foot,a,rad*1.7,.06),tip],[rad*.61,rad*.45,.009],'#9e9783',6);
    }
    const count=height>5.4?12:10,phase=range(0,tau);
    for(let tier=0;tier<count;tier++){
      const v=tier/count,ht=.21+v*.765;
      const widest=Math.sin(Math.min(v/.23,1)*Math.PI*.5);
      const width=spread*(.64+.36*widest)*Math.pow(1-v,.60);
      const limbs=Math.round(8-v*4);
      for(let k=0;k<limbs;k++){
        const a=phase+tier*2.43+(k+range(-.19,.19))/limbs*tau;
        const len=width*range(.83,1.17), origin=axis(ht+range(-.016,.016));
        const mid=pointAt(origin,a,len*.50,-len*.12);
        const tip=pointAt(origin,a,len,-len*range(.06,.20)+v*.18);
        branch([origin,mid,tip],[.041*(1-v)+.008,.026*(1-v)+.007,.006],'#8f927c',5);
        const lift=.08+v*.07, upper=.09*len;
        frond(bCedar,origin,a,len*1.08,len*.53,tip.y-origin.y,upper+lift,range(-.2,.2),pick(cedarHues));
        for(let s=0;s<3;s++) for(const side of [-1,1]){
          const t=.22+s*.20, base=origin.clone().lerp(tip,t);
          base.y-=Math.sin(Math.PI*t)*len*.085;
          const length=len*(.64-s*.125)*range(.87,1.08);
          frond(bCedar,base,a+side*range(.47,.85),length,length*range(.63,.82),
            -length*range(.14,.38)+v*.12,length*.20,side*range(.17,.71),pick(cedarHues));
        }
      }
    }
    for(let k=0;k<6;k++){
      const a=k*tau/6,sz=height*.095;
      frond(bCedar,axis(.905),a,sz*.34,sz*.46,sz*.81,sz*.08,range(-.55,.55),pick(cedarHues));
    }
  }
  [[1.30,-6.65,6.05,1.62],[3.14,-7.68,6.72,1.66],[4.85,-8.0,5.35,1.14],
   [.92,-3.85,5.55,1.26],[3.16,-4.51,4.25,1.06],[10.15,-7.68,5.62,1.42],
   [12.0,-7.57,6.9,1.70],[13.12,-5.04,5.04,1.34],[13.48,-2.34,3.90,1.03],
   [11.72,-4.28,4.29,1.08],[.82,.95,2.52,.68]].forEach(v=>cedar(...v));

  const mapleGold=['#f0a347','#efb85a','#e58b4e','#d77e43','#ffd074','#df9043','#f6be6c'];
  const mapleRed=['#f3835c','#d95138','#f2794a','#cc5441','#e58f54','#f99e58','#ce5039'];
  function maple(x,z,height,spread,hues){
    const base=groundPoint(x,z),turn=range(0,tau);
    const p1=pointAt(base,turn,.17,height*.27),p2=pointAt(p1,turn+.75,.22,height*.23);
    branch([base.clone().add(V(0,-.05,0)),p1,p2],[height*.052,height*.038,height*.026],'#a29888',11);
    for(let k=0;k<6;k++){
      const a=turn+k*1.047, tip=pointAt(base,a,.48);tip.y=ground(tip.x,tip.z)+.02;
      branch([pointAt(base,a,.03,.26),pointAt(base,a,.25,.09),tip],[.10,.064,.011],'#918977',7);
    }
    function fork(from,a,len,r,depth,lift){
      const bend=pointAt(from,a,len*.47,len*(lift+.10)*.47);
      const tip=pointAt(bend,a+range(-.18,.18),len*.53,len*lift*.53);
      branch([from,bend,tip],[r,r*.70,r*.37],'#ab9c89',depth>2?7:5);
      if(depth<=1){
        const sunlit=pick(hues), shaded=pick(hues);
        for(let j=0;j<12;j++){
          const side=j%2===0?1:-1,t=range(.15,1.0);
          const direction=a+side*range(.42,1.85),org=from.clone().lerp(tip,t);
          const offset=range(.06,.20),socket=pointAt(org,direction,offset,range(-.07,.045));
          branch([org,socket],[.006,.004],'#a67c4f',4);
          const scale=range(.21,.34);
          frond(bMaple,socket,direction,scale,scale*1.16,-range(.05,.18),range(.025,.065),range(-.91,.91),j%3?sunlit:shaded);
        }
        // Fan-shaped terminal sprays broaden individual branch tips into overlapping
        // horizontal masses. Each leaf hangs on its own petiole and still shows sky.
        if(depth===0){
          for(let j=0;j<7;j++){
            const direction=a+(j-3)*.44+range(-.20,.20);
            const next=pointAt(tip,direction,range(.09,.26),range(-.065,.035));
            branch([tip,next],[.006,.003],'#a78556',4);
            const scale=range(.20,.30);
            frond(bMaple,next,direction,scale,scale*1.12,-scale*range(.17,.68),scale*.10,
              range(-.62,.92),j%2?sunlit:shaded);
          }
        }
      }
      if(depth>0){
        for(const side of [-1,1]){
          fork(side===1?tip:bend.clone().lerp(tip,range(.34,.86)),a+side*range(.28,1.09),
            len*range(.52,.79),r*.49,depth-1,range(-.26,.72));
        }
      }
    }
    for(let k=0;k<8;k++){
      const r=k/8, from=p1.clone().lerp(p2,r);
      from.y+=r*height*.16;
      if(k>4)branch([p2,from],[.063,.033],'#a79980',6);
      fork(from,turn+k*2.399,spread*range(.43,.65),height*range(.013,.025),3,
        k<4?range(.34,.74):range(.82,1.5));
    }
  }
  maple(1.55,-1.53,4.2,2.32,mapleRed);
  maple(11.25,-.26,3.38,1.75,mapleGold);

  function blade(base,a,length,width,dy,lift,clr){
    const c=color(clr),tip=pointAt(base,a,length,dy);
    const side=V(-Math.sin(a)*width*.5,0,Math.cos(a)*width*.5);
    if(width>.034) {
      const root=add(bLeaf,base,.5,0,c,.83);
      let prior=root;
      for(let j=1;j<=3;j++){
        const t=j*.25,s=Math.sin(t*Math.PI),m=base.clone().lerp(tip,t);
        m.y+=Math.sin(t*Math.PI)*lift;
        const breadth=s*(1.08-.24*t),slant=Math.sin(a*2+base.z+t*1.7)*.28;
        const left=m.clone().addScaledVector(side,-breadth);
        const right=m.clone().addScaledVector(side,breadth);
        left.y-=width*(.10+slant)*s;right.y-=width*(.10-slant)*s;
        const row=add(bLeaf,left,0,t,c,.94);add(bLeaf,m,.5,t,c,1.02);add(bLeaf,right,1,t,c,.99);
        if(j===1){addFace(bLeaf,root,row+1,row);addFace(bLeaf,root,row+2,row+1);}
        else for(let k=0;k<2;k++){
          addFace(bLeaf,prior+k,prior+k+1,row+k+1);addFace(bLeaf,prior+k,row+k+1,row+k);
        }
        prior=row;
      }
      const end=add(bLeaf,tip,.5,1,c,.96);
      addFace(bLeaf,prior,prior+1,end);addFace(bLeaf,prior+1,prior+2,end);
      return;
    }
    const m=base.clone().lerp(tip,.46);m.y+=lift;
    const i=add(bLeaf,base,.5,0,c,.73);
    add(bLeaf,m.clone().sub(side),0,.46,c,.91);
    add(bLeaf,m.clone().add(V(0,width*.16,0)),.5,.46,c,1.12);
    add(bLeaf,m.clone().add(side),1,.46,c,.99);add(bLeaf,tip,.50,1,c);
    addFace(bLeaf,i,i+2,i+1);addFace(bLeaf,i,i+3,i+2);
    addFace(bLeaf,i+1,i+2,i+4);addFace(bLeaf,i+2,i+3,i+4);
  }
  const bambooColors=['#9fb373','#91ae72','#b0bc79','#84a475','#9db887'];
  function bamboo(x,z,hgt,count){
    for(let k=0;k<count;k++){
      const a=range(0,tau),r=range(.06,.77);
      const p=groundPoint(x+Math.cos(a)*r,z+Math.sin(a)*r),ht=hgt*range(.55,1.1);
      const nodes=[p],rad=range(.024,.048);
      for(let i=1;i<=7;i++)nodes.push(pointAt(p,a,.31*i*i/49,ht*i/7));
      branch(nodes,nodes.map((v,i)=>rad*(1-.060*i)),'#acc38c',8);
      for(let i=1;i<7;i++){
        const foot=nodes[i],srad=rad*(1-i*.06);
        branch([foot,foot.clone().add(V(0,.036,0))],[srad*1.18,srad*1.18],'#ccd0a2',8);
        if(i<2)continue;
        const az=a+i*2.4,len=range(.21,.55);
        const stem=pointAt(foot,az,len,.13+len*.36);
        branch([foot,stem],[.013,.004],'#9da87d',5);
        for(let j=0;j<7;j++){
          const t=j/7,o=foot.clone().lerp(stem,t);
          blade(o,az+(j%2?1:-1)*range(.40,1.22),range(.14,.37),range(.038,.077),range(-.11,.07),.054,pick(bambooColors));
        }
      }
    }
  }
  bamboo(11.16,-2.82,2.52,10);bamboo(1.60,-5.45,2.76,9);bamboo(12.8,1.13,1.61,7);

  // The upper surfaces of these smoothly weathered stones get separate moss colour.
  // Shared edges use the same displacement to avoid open seams at close range.
  const ico=new T.IcosahedronGeometry(1,3),raw=ico.attributes.position,unique=[],faces=[],ids=new Map();
  for(let i=0;i<raw.count;i++){
    const v=V(raw.getX(i),raw.getY(i),raw.getZ(i)),id=[v.x,v.y,v.z].map(n=>Math.round(n*1e5)).join('/');
    if(!ids.has(id)){ids.set(id,unique.length);unique.push(v);}
    faces.push(ids.get(id));
  }
  ico.dispose();
  const granite=['#8b9b97','#8e9991','#79908c','#9ca598','#a6a693','#8e9487'];
  // Little acrocarpous cushions follow the actual (sometimes fractured) rock
  // triangles. Each cushion has pointed leaves of different ages at its edge.
  function cushion(p,n,r,theta,tint) {
    const tangent=n.clone().cross(V(0,0,1)).normalize(), across=n.clone().cross(tangent);
    const root=add(bMoss,p.clone().addScaledVector(n,r*.10),.5,.5,tint,.48);
    const top=add(bMoss,p.clone().addScaledVector(n,r*.70),.5,.5,tint,.92);
    for(let j=0;j<8;j++){
      const a=theta+j*2.40,dx=Math.cos(a),dy=Math.sin(a),span=r*(.64+.25*Math.sin(j*5.1+theta));
      const rim=p.clone().addScaledVector(tangent,dx*span).addScaledVector(across,dy*span);
      const side=tangent.clone().multiplyScalar(-dy).addScaledVector(across,dx);
      const l=add(bMoss,rim.clone().addScaledVector(side,-span*.28),0,0,tint,.63);
      const rr=add(bMoss,rim.clone().addScaledVector(side,span*.35),1,0,tint,.75);
      const tip=rim.clone().addScaledVector(n,r*(.64+.27*Math.cos(j*3.1+theta))).addScaledVector(tangent,r*.20*dx);
      const t=add(bMoss,tip,.5,1,tint,.98+.14*Math.cos(a));
      addFace(bMoss,root,rr,l);addFace(bMoss,top,l,t);addFace(bMoss,top,t,rr);
    }
  }
  function boulder(x,z,size) {
    const p=groundPoint(x,z),start=bStone.pos.length/3,angle=range(0,tau), shape=range(.39,.69),w=range(.86,1.38);
    const mossTint=color(pick(['#b1b99e','#b8bea3','#c2c5a9','#bccab2'])), graniteTint=color(pick(granite));
    const facets=[[.97,.43,-.13,.74],[.11,.98,.24,range(.61,.88)],[-.30,.16,.94,.74],[-.91,.06,-.38,range(.61,.80)]];
    const world=[],vertexColor=[],faceMasks=[],coverage=[];
    for(const v of unique) {
      let n=.98+.13*Math.sin(v.x*4+angle)*Math.cos(v.y*3.2+v.z*4.1)+.14*Math.sin(v.z*6.1+v.y*2+angle);
      let cut=-1;
      for(let j=0;j<facets.length;j++){
        const f=facets[j],d=f[0]*v.x+f[1]*v.y+f[2]*v.z;
        if(d>0 && f[3]/d<n){n=f[3]/d;cut=j;}
      }
      const xx=size*w*v.x*n, zz=size*v.z*n;
      const pt=V(p.x+Math.cos(angle)*xx-Math.sin(angle)*zz+v.y*.15*size,p.y+size*(.015+v.y*shape*n),p.z+Math.sin(angle)*xx+Math.cos(angle)*zz);
      const lichen=clamp((v.y-.39+Math.sin(v.x*5.7+angle+v.z)*.31+Math.cos(v.z*7.1-v.x*2.3)*.23)*1.75,0,1);
      const col=graniteTint.clone().lerp(mossTint,lichen);
      world.push(pt);vertexColor.push(col);faceMasks.push(cut);coverage.push(lichen);
      add(bStone,pt,pt.x*.83+pt.y*.37,pt.z*.73+pt.y*.51,col,.92+.17*(v.y*.6+.4*Math.sin(v.x*9+v.y*5)));
      bStone.moss.push(lichen);
    }
    // Duplicate the vertices on geological fracture planes, keeping the transition
    // to the mossy weathered crown sharp even with smooth normals elsewhere.
    for(let i=0;i<faces.length;i+=3){
      const a=faces[i],b=faces[i+1],c=faces[i+2],cut=faceMasks[a];
      if(cut>=0 && cut===faceMasks[b] && cut===faceMasks[c]){
        const j=bStone.pos.length/3;
        [a,b,c].forEach(k=>{
          const pt=world[k];add(bStone,pt,pt.x*.83+pt.y*.37,pt.z*.73+pt.y*.51,vertexColor[k],cut===1?1.1:.87);
          bStone.moss.push(coverage[k]);
        });
        addFace(bStone,j,j+1,j+2);
      }else addFace(bStone,start+a,start+b,start+c);
      if(size>.19 && coverage[a]+coverage[b]+coverage[c]>1.60){
        const v=world[a],ab=world[b].clone().sub(v),ac=world[c].clone().sub(v);
        const normal=ab.clone().cross(ac),area=normal.length()*.5;
        normal.normalize();
        const chance=(Math.sin(i*17.13+angle*9.73)*32759.63)%1;
        if(normal.y>.26 && Math.abs(chance)<Math.min(.73,area*67)){
          const anchor=v.clone().addScaledVector(ab,.32+.16*chance).addScaledVector(ac,.34-.20*chance);
          cushion(anchor,normal,.011+Math.min(.020,size*.018)+.008*Math.abs(chance),angle+i*.14,
            color(['#788950','#738a59','#849760','#8e9c65'][(i+Math.floor(angle*3))%4]));
        }
      }
    }
  }
  const groundGreens=['#718c62','#9aa96f','#95a16a','#7e9d68','#8fac78','#728e6b'];
  function fern(x,z,size){
    const p=groundPoint(x,z);p.y+=.02;
    const turn=range(0,tau);
    for(let j=0;j<9;j++){
      const r=size*range(.54,1.12),a=turn+j*2.40+range(-.28,.28);
      frond(bFern,p,a,r,r*.50,r*range(.00,.37),r*.44,range(-.34,.34),pick(['#b6cda5','#c3ca96','#a6bc85','#a6c99c']));
    }
  }
  function lowBush(x,z,size) {
    const p=groundPoint(x,z),start=range(0,tau);
    for(let i=0;i<9;i++){
      const a=start+i*2.40,len=size*range(.33,.72),from=pointAt(p,a,len*.12,0),tip=pointAt(p,a,len,len*range(.56,1.05));
      branch([from,tip],[.018,.008],'#968870',5);
      for(let j=1;j<7;j++){
        const o=from.clone().lerp(tip,j/7);
        for(const s of [-1,1])blade(o,a+s*range(.44,1.14),range(.1,.24)*size+.06,range(.08,.13)*size+.03,range(-.026,.08),.04,pick(groundGreens));
      }
    }
  }
  for(let i=0;i<880;i++){
    const x=range(.62,13.73),z=range(-8.55,3.78),[u,d]=local(x,z);
    if(Math.abs(u)<(d>7.1?3.15:1.84) || (d>6.5 && d<9.45 && Math.abs(u)<3.6) || furnishing(u,d))continue;
    const density=(Math.sin(x*1.8+z)+Math.sin(z*.87-x*.7))*.5;
    const roll=random();
    if(roll<.093) boulder(x,z,range(.12,.58)*(1+density*.34));
    else if(roll<.238 && density>-.5)fern(x,z,range(.20,.52));
    else if(roll<.29 && density>-.45)lowBush(x,z,range(.34,.90));
    else {
      const p=groundPoint(x,z);p.y+=.015;
      const a=range(0,tau),s=range(.085,.21);
      for(let j=0;j<8;j++)blade(p,a+j*2.40,range(.04,.14),range(.012,.032),s*range(.6,1.3),s*.36,pick(groundGreens));
    }
  }
  // A few large rocks give the near slope a readable outline and anchor the trees.
  [[8.5,2.1,.71],[9,2.24,.48],[10.55,1.15,.85],[13.24,2.96,.62],[12.14,2.41,.43],
   [13.36,-1.51,.74],[12.8,-3.0,.67],[1.4,-2.3,.48],[1.36,-5.88,.57],[11.62,-6.67,.69]].forEach(v=>boulder(...v));
  // Fern colonies catch the light on the damp side of exposed ledges; grassy gaps
  // between the colonies keep the different strata of the hillside in view.
  for(const [cx,cz] of [[8.8,1.72],[10.76,1.67],[12.77,2.63],[13.51,-1.00],[8.58,-.54],[2.06,-4.98]]){
    for(let j=0;j<8;j++){
      const a=range(0,tau),r=range(.05,.68),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;
      const [u,d]=local(x,z);if(Math.abs(u)<2.0 || furnishing(u,d))continue;
      fern(x,z,range(.21,.46));
      if(j%2===0)lowBush(x+.11,z-.14,range(.29,.53));
    }
  }
  // Maple samaras and wet fallen foliage appear in small drifts on the forest side.
  for(const [cx,cz,palette] of [[1.55,-1.53,mapleRed],[11.25,-.26,mapleGold]]){
    for(let i=0;i<110;i++){
      const a=range(0,tau),r=range(.30,2.16),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,[u,d]=local(x,z);
      if(x<.42 || x>13.8 || Math.abs(u)<(d>7?2.8:1.55) || furnishing(u,d))continue;
      const v=groundPoint(x,z);v.y+=.072;const s=range(.088,.17);
      frond(bMaple,v,range(0,tau),s,s*1.05,.004,.009,range(-.12,.12),pick(palette));
    }
  }
  [bWood,bCedar,bFern,bMaple,bLeaf,bStone,bMoss,bStems,bDew].forEach(commit);
  return group;
}
