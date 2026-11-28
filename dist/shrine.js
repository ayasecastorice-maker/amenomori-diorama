/* The hillside, rain shrine and its approach. Procedural original meshes and materials. */
function buildShrine(h) {
  const T = THREE;
  const group = new T.Group();
  group.name = '雨守神社 · forest and approach';
  h.add(group);
  let seed = 18453;
  function random() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }
  const between = (a, b) => a + (b-a)*random();
  const choose = a => a[Math.floor(random()*a.length)];
  const clamp = (x, a, b) => Math.max(a,Math.min(b,x));
  const tau = Math.PI*2;
  const mix=(p,q,t)=>p.map((v,k)=>v+(q[k]-v)*t);

  // Batch permanent joinery, tiles, ironwork and stonework by their finish.
  const bins = new Map(), colors = new Map(), cylinders = new Map();
  const box = new T.BoxGeometry(1,1,1).toNonIndexed();
  const matrix = new T.Matrix4(), normalMatrix = new T.Matrix3(), rotation = new T.Quaternion();
  const pos = new T.Vector3(), size = new T.Vector3(), point = new T.Vector3(), normal = new T.Vector3();
  const other = new T.Vector3(), up = new T.Vector3(0,1,0), euler = new T.Euler();
  function rgb(hex) {
    if(hex && hex.isColor) return hex;
    if (!colors.has(hex)) colors.set(hex,new T.Color(hex));
    return colors.get(hex);
  }
  function bin(key='solid') {
    if (!bins.has(key)) bins.set(key,{key,p:[],n:[],c:[],uv:[],film:[],seam:[]});
    return bins.get(key);
  }
  const textureDensity={terrain:.54,cliff:.84,stone:.83,tread:.83,riser:.83,bryophyte:7.5};
  function vertex(batch,v,n,c) {
    batch.p.push(v.x,v.y,v.z); batch.n.push(n.x,n.y,n.z); batch.c.push(c.r,c.g,c.b);
    if (batch.key==='lamp') return;
    const u=v.x*cs+v.z*sn, d=v.x*sn-v.z*cs;
    const nu=Math.abs(n.x*cs+n.z*sn), nd=Math.abs(n.x*sn-n.z*cs);
    const repeat=textureDensity[batch.key] || 1.47;
    if (Math.abs(n.y)>Math.max(nu,nd)*.8) batch.uv.push(u*repeat,d*repeat);
    else batch.uv.push((nu>nd?d:u)*repeat,v.y*repeat);
  }
  function solid(geometry, p, scale, col, angle=0, kind='solid', quat=null) {
    rotation.setFromEuler(euler.set(0,angle,0));
    matrix.compose(pos.fromArray(p),quat || rotation,size.fromArray(scale));
    normalMatrix.getNormalMatrix(matrix);
    const batch = bin(kind), color = rgb(col);
    const xyz = geometry.attributes.position, normals = geometry.attributes.normal;
    for (let i=0;i<xyz.count;i++) {
      point.fromBufferAttribute(xyz,i).applyMatrix4(matrix);
      normal.fromBufferAttribute(normals,i).applyMatrix3(normalMatrix).normalize();
      vertex(batch,point,normal,color);
    }
  }
  function cube(p,s,c,angle=0,kind='solid') { solid(box,p,s,c,angle,kind); }
  function cylinder(ratio,sides) {
    const k=ratio+'/'+sides;
    if (!cylinders.has(k)) cylinders.set(k,new T.CylinderGeometry(ratio,1,1,sides).toNonIndexed());
    return cylinders.get(k);
  }
  function trunk(a,b,rb,rt,c,sides=8,kind='solid') {
    const v = new T.Vector3().fromArray(b).sub(other.fromArray(a)), length = v.length();
    if(length<0.0001) return;
    const q=new T.Quaternion().setFromUnitVectors(up,v.normalize());
    solid(cylinder(Math.round(rt/rb*100)/100,sides),a.map((n,i)=>(n+b[i])/2),[rb,length,rb],c,0,kind,q);
  }
  function tri(a,b,c,clr,kind='solid') {
    const va=new T.Vector3(...a), vb=new T.Vector3(...b), vc=new T.Vector3(...c);
    const n=new T.Vector3().subVectors(vb,va).cross(new T.Vector3().subVectors(vc,va)).normalize();
    const batch=bin(kind), color=rgb(clr);
    vertex(batch,va,n,color); vertex(batch,vb,n,color); vertex(batch,vc,n,color);
  }
  function quad(a,b,c,d,clr,kind='solid') { tri(a,b,c,clr,kind);tri(a,c,d,clr,kind); }
  // Tileable material fields sampled in physical space. Colour and micro-relief
  // have different ranges so wet ceramic, weathered cedar and moss stay distinct.
  function sampleNoise(u,v,frequency,salt) {
    const x=u*frequency,y=v*frequency, i=Math.floor(x),j=Math.floor(y);
    let fx=x-i, fy=y-j;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
    function hash(a,b) {
      a=(a%frequency+frequency)%frequency;b=(b%frequency+frequency)%frequency;
      let n=Math.imul(a+317*salt,1597334677)^Math.imul(b+89,3812015801);
      n=Math.imul(n^(n>>>16),2246822519);
      return ((n^(n>>>13))>>>0)/4294967296;
    }
    const upper=hash(i,j)*(1-fx)+hash(i+1,j)*fx, lower=hash(i,j+1)*(1-fx)+hash(i+1,j+1)*fx;
    return upper+(lower-upper)*fy;
  }
  let surfaceFields;
  let graniteMaps;
  function raster(bytes,n,srgb) {
    const map=new T.DataTexture(bytes,n,n,T.RGBAFormat);
    map.wrapS=map.wrapT=T.RepeatWrapping;
    map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
    map.anisotropy=8;if(srgb) map.colorSpace=T.SRGBColorSpace;
    map.needsUpdate=true;return map;
  }
  // One 1.2 m sample of quarried stone. The broad bedding, fine quartz grains
  // and mica pits each have their own scale; the height field is in metres.
  function granite() {
    if(graniteMaps) return graniteMaps;
    const n=1024, texels=n*n, color=new Uint8Array(texels*4), surface=new Uint8Array(texels*4);
    const gradient=new Uint8Array(texels*4), height=new Float32Array(texels);
    for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
      const k=i+j*n,p=k*4,u=i/n,v=j/n;
      const bed=sampleNoise(u,v,4,31), patches=sampleNoise(u,v,11,38), facets=sampleNoise(u,v,84,13);
      const crystal=sampleNoise(u,v,239,16), dust=sampleNoise(u,v,727,6);
      const fracture=Math.abs(sampleNoise(u+.12*bed,v+.04*patches,7,71)-.51);
      const vein=Math.pow(Math.max(0,1-fracture/.035),2)*clamp((patches-.29)*2,0,1);
      const quartz=clamp((crystal+facets*.34-.88)*3.5,0,1);
      const mica=clamp((.37-crystal*.72-dust*.28)*4.5,0,1);
      const value=.696+.12*bed+.10*patches+.055*facets+.095*quartz-.095*mica+.07*vein+.008*dust;
      const iron=clamp((patches*.76+bed*.24-.62)*3,0,1);
      color[p]=255*clamp(value+.034*iron+.01*quartz,0,1);
      color[p+1]=255*clamp(value+.005,0,1);
      color[p+2]=255*clamp(value-.043*iron+.003,0,1);color[p+3]=255;
      height[k]=.005*bed+.0021*patches+.00095*facets+.00057*crystal+.00020*dust-.00042*mica-.0006*vein;
      // The water gathers in a connected shallow basin and leaves raised grains exposed.
      const wet=clamp((.68-(bed*.59+patches*.34+facets*.07))*3.5,0,1);
      surface[p]=255*clamp((.28*bed+.37*patches+.26*facets+.09*crystal-.29)*2.2,0,1);
      surface[p+1]=255*(.54+.21*patches+.12*mica-.15*wet);
      surface[p+2]=255*wet;surface[p+3]=255;
    }
    for(let j=0;j<n;j++)for(let i=0;i<n;i++) {
      const k=i+j*n,p=k*4;
      const x=(height[(i+1)%n+j*n]-height[(i+n-1)%n+j*n])*n*.83*.5;
      const y=(height[i+((j+1)%n)*n]-height[i+((j+n-1)%n)*n])*n*.83*.5;
      const inv=1/Math.hypot(x,y,1);
      gradient[p]=127.5*(1-x*inv);gradient[p+1]=127.5*(1-y*inv);
      gradient[p+2]=127.5*(1+inv);gradient[p+3]=255;
    }
    graniteMaps={map:raster(color,n,true),normalMap:raster(gradient,n,false),roughnessMap:raster(surface,n,false)};
    return graniteMaps;
  }
  function stoneSurface(kind) {
    const tread=kind==='tread';
    const mat=new T.MeshPhysicalMaterial({...granite(),vertexColors:true,side:T.DoubleSide,
      metalness:0,roughness:1,ior:1.51,clearcoat:tread?.18:kind==='riser'?.17:.12,
      clearcoatRoughness:tread?.15:.30,envMapIntensity:tread?1.12:.93});
    if(tread) {
      mat.onBeforeCompile=shader=>{
        shader.vertexShader='attribute float waterCatch; attribute float seam; varying vec2 vStoneWeather;\n'+shader.vertexShader;
        shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvStoneWeather=vec2(waterCatch,seam);');
        shader.fragmentShader='varying vec2 vStoneWeather;\n'+shader.fragmentShader;
        shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          float film=smoothstep(.26,.75,vStoneWeather.x*.69+texelRoughness.b*.62-.16);
          float patina=smoothstep(.39,.75,vStoneWeather.y*.77+texelRoughness.r*.36-.10);
          roughnessFactor=mix(roughnessFactor,.26,film*.64);
          diffuseColor.rgb*=mix(1.,.64,film)*mix(vec3(1.),vec3(.40,.56,.26),patina);
          roughnessFactor=mix(roughnessFactor,.72,patina);
        `).replace('#include <lights_physical_fragment>',`
          #include <lights_physical_fragment>
          material.clearcoat=mix(.12,.96,film)*(1.-.78*patina);
          material.clearcoatRoughness=mix(.28,.072,film);
        `);
      };
      mat.customProgramCacheKey=()=> 'shrine-pooled-stone-v1';
    } else if(kind==='riser') {
      mat.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
          #include <roughnessmap_fragment>
          float runoff=smoothstep(.59,.92,texture2D(roughnessMap,vRoughnessMapUv*vec2(2.85,.16)+vec2(.47,.26)).b);
          diffuseColor.rgb*=mix(1.,.77,runoff);
          roughnessFactor*=mix(1.,.77,runoff);
        `).replace('#include <lights_physical_fragment>',`
          #include <lights_physical_fragment>
          material.clearcoat=mix(.08,.38,runoff);
          material.clearcoatRoughness=mix(.35,.21,runoff);
        `);
      };
      mat.customProgramCacheKey=()=> 'shrine-rain-streaked-riser-v1';
    }
    mat.name=kind==='tread'?'Water in worn granite':kind==='riser'?'Damp fractured granite':'Weathered carved granite';
    return mat;
  }
  function mossSurface() {
    const n=256, diffuse=new Uint8Array(n*n*4), bumps=new Uint8Array(n*n*4);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++) {
      const p=(j*n+i)*4,u=i/n,v=j/n, bed=sampleNoise(u,v,6,74);
      const fans=sampleNoise(u+.021*bed,v,31,49),leaves=sampleNoise(u,v,109,36), tips=clamp((leaves*.68+fans*.32-.48)*2.4,0,1);
      const gap=clamp((.40-fans)*3.8,0,1);
      const val=.65+.11*bed+.20*tips-.17*gap;
      diffuse[p]=255*(val+.07*tips);diffuse[p+1]=255*(val+.044);diffuse[p+2]=255*(val-.065*tips);
      diffuse[p+3]=255;bumps[p]=bumps[p+1]=bumps[p+2]=255*(.15+.25*fans+.58*tips);bumps[p+3]=255;
    }
    return new T.MeshStandardMaterial({name:'Moss cushions and gametophytes',vertexColors:true,
      side:T.DoubleSide,map:raster(diffuse,n,true),bumpMap:raster(bumps,n,false),bumpScale:.00066,roughness:.85,metalness:0});
  }
  function material(kind) {
    if(kind==='ceramicShell')kind='tile';
    if(kind==='lamp') return new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
    if(kind==='stone'||kind==='tread'||kind==='riser') return stoneSurface(kind);
    if(kind==='bryophyte') return mossSurface();
    const options={vertexColors:true,side:T.DoubleSide,roughness:.68,metalness:.025};
    if(kind==='metal') return new T.MeshStandardMaterial({...options,roughness:.32,metalness:.62});
    if(!['wood','lacquer','tile','terrain','cliff'].includes(kind)) return new T.MeshStandardMaterial(options);
    const N=256, data=new Uint8Array(N*N*4), relief=new Uint8Array(N*N*4);
    if(!surfaceFields) {
      surfaceFields=new Float32Array(N*N*4);
      for(let y=0;y<N;y++)for(let x=0;x<N;x++) {
        const p=(y*N+x)*4,u=x/N,v=y/N;
        surfaceFields[p]=sampleNoise(u,v,4,1);surfaceFields[p+1]=sampleNoise(u,v,13,2);
        surfaceFields[p+2]=sampleNoise(u,v,82,3);surfaceFields[p+3]=sampleNoise(u,v,220,4);
      }
    }
    for(let y=0;y<N;y++) for(let x=0;x<N;x++) {
      const u=x/N,v=y/N, p=(y*N+x)*4;
      const n=surfaceFields[p], n2=surfaceFields[p+1], grit=surfaceFields[p+2], micro=surfaceFields[p+3];
      let lum=.85, bump=.5, tint=0;
      if(kind==='wood'||kind==='lacquer') {
        const grain=Math.pow(.5+.5*Math.cos(tau*(33*u+.60*Math.sin(tau*v)+1.45*n+.62*n2)),9);
        const growth=.5+.5*Math.sin(tau*(5*u+.38*Math.sin(tau*v)+.45*n));
        const knots=Math.max(0,.06-Math.abs(n2-.57))*(.4+growth);
        lum=.91+.09*growth-(kind==='wood'?.22:.12)*grain-.06*micro-knots;
        bump=.57-.34*grain+.19*grit;
      } else if(kind==='terrain') {
        const moss=clamp((n*.67+n2*.33-.42)*2.7,0,1);
        tint=moss;
        lum=.60+.23*n2+.16*grit+.08*micro+.12*moss;
        bump=.04+.45*n+.24*n2+.23*grit+.08*micro;
      } else if(kind==='cliff') {
        const seam=Math.pow(.5+.5*Math.cos(tau*(6*v+.58*Math.sin(tau*u)+1.65*n)),10);
        lum=.70+.17*n2+.16*grit-.16*seam+.04*micro;
        bump=.17+.41*n2+.20*grit+.13*micro-.18*seam;
      } else {
        lum=.86+.06*n2+.05*grit+.03*micro;bump=.32+.23*n+.09*micro;
      }
      const base=clamp(lum,0,1)*255, ht=clamp(bump,0,1)*255;
      data[p]=base*(1-.13*tint);data[p+1]=base;data[p+2]=base*(1-.28*tint);data[p+3]=255;
      relief[p]=relief[p+1]=relief[p+2]=ht;relief[p+3]=255;
    }
    function map(array,srgb) {
      const tex=new T.DataTexture(array,N,N,T.RGBAFormat);
      tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
      tex.generateMipmaps=true;tex.anisotropy=4;if(srgb)tex.colorSpace=T.SRGBColorSpace;
      tex.needsUpdate=true;return tex;
    }
    options.map=map(data,true);options.bumpMap=map(relief,false);
    options.bumpScale={terrain:.084,cliff:.077,wood:.015,lacquer:.005,tile:.005}[kind];
    options.roughness={terrain:.82,cliff:.84,wood:.60,lacquer:.39,tile:.39}[kind];
    options.metalness=kind==='tile'?.12:.01;
    return new T.MeshStandardMaterial(options);
  }
  const angle=.37, cs=Math.cos(angle), sn=Math.sin(angle);
  // d advances uphill, u measures the perpendicular offset from the stair.
  function path(u,d,y) { return [3.1+cs*u+sn*d,y,4.4+sn*u-cs*d]; }
  function local(x,z) { return [(x-3.1)*cs+(z-4.4)*sn,(x-3.1)*sn-(z-4.4)*cs]; }
  function pbox(u,d,y,w,l,ht,c,kind='wood') { cube(path(u,d,y),[w,ht,l],c,-angle,kind); }
  function beam(a,b,r,col,n=8,rt=r,kind='wood') { trunk(path(...a),path(...b),r,rt,col,n,kind); }
  function panel(a,b,c,d,col,kind='wood') { quad(path(...a),path(...b),path(...c),path(...d),col,kind); }
  function grade(d) { return .17 + clamp((d-.55)/7.1,0,1)*2.70; }
  function ground(x,z) {
    const [u,d]=local(x,z);
    const clearance=d>7.1 ? 2.85 : 1.25;
    const away=clamp((Math.abs(u)-clearance)/2.5,0,1);
    return Math.max(.09,grade(d)-.17+away*(.39+.40*Math.sin(x*1.15+z*.5)+.24*Math.sin(z*1.5-x*.22))+
      away*Math.min(.5,Math.max(0,-z-4)*.12));
  }
  h.shrineGround = ground;
  group.userData.heightAt = ground;
  const rows=43, cols=47, grid=[];
  for(let j=0;j<=rows;j++) {
    const row=[];grid.push(row);
    for(let i=0;i<=cols;i++) {
      const u=i/cols, v=j/rows, clip=Math.pow(Math.abs(u*2-1),5)*Math.pow(Math.abs(v*2-1),5);
      const x=.12+u*14.15-(u-.5)*clip*1.7+Math.sin(v*19+u*3)*.045;
      const z=-9.02+v*13.38-(v-.5)*clip*1.85+Math.sin(u*21+v*2)*.035;
      const y=ground(x,z), delta=.045;
      const normal=new T.Vector3(ground(x-delta,z)-ground(x+delta,z),2*delta,ground(x,z-delta)-ground(x,z+delta)).normalize();
      const f=.47+.16*Math.sin(x*.85+z*.54)+.18*Math.sin(z*1.94-x*.25);
      const color=new T.Color('#7a715a').lerp(new T.Color('#879775'),clamp(f,0,1));
      row.push({p:new T.Vector3(x,y,z),n:normal,c:color});
    }
  }
  const top=bin('terrain');
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
    const a=grid[j][i], b=grid[j+1][i], c=grid[j+1][i+1], d=grid[j][i+1];
    for(const v of [a,b,d,b,c,d]) vertex(top,v.p,v.n,v.c);
  }
  const border=[...grid[0],...grid.slice(1).map(r=>r[cols]),...grid[rows].slice(0,cols).reverse(),...grid.slice(1,-1).reverse().map(r=>r[0])];
  const bedrock=['#596863','#68746f','#6e756a','#747467','#676961','#757669','#746f62','#71786b','#747f6c','#7f8a70','#8b9472'];
  const ledges=bedrock.map((_,k)=>border.map(({p},i)=>{
    const t=k/(bedrock.length-1), dx=p.x-7.13,dz=p.z+2.33, len=Math.hypot(dx,dz);
    const wave=.5*Math.sin(i/border.length*tau*7+k*.43)+.5*Math.sin(i/border.length*tau*12-k*.19);
    const bulge=Math.sin(t*Math.PI)*(.18+.20*wave+.06*Math.sin(k*2));
    return [p.x+dx/len*bulge,p.y*t+(Math.sin(t*Math.PI)*wave*.089),p.z+dz/len*bulge];
  }));
  border.forEach((v,i)=>{
    const j=(i+1)%border.length;
    for(let k=0;k<ledges.length-1;k++) quad(ledges[k][i],ledges[k][j],ledges[k+1][j],ledges[k+1][i],bedrock[k],'cliff');
    tri([7.1,0,-2.1],ledges[0][i],ledges[0][j],'#505a55','cliff');
  });
  const slate=['#9ba5a2','#959e9d','#a9aaa0','#939d9a','#a0a69f'];
  const rim=['#818c82','#78877f','#879285','#828d83'];
  function smoothFace(batch,a,b,c) {
    const indexed=batch.key==='tread'||batch.key==='riser'||batch.key==='ceramicShell';
    if(indexed && !batch.indices)batch.indices=[];
    for(const q of [a,b,c]) {
      if(indexed){
        if(q.id!==undefined){batch.indices.push(q.id);continue;}
        q.id=batch.p.length/3;batch.indices.push(q.id);
      }
      vertex(batch,q.p,q.n,q.c);
      if(batch.key==='tread') {batch.film.push(q.catchment);batch.seam.push(q.seam);}
    }
  }
  // Small pleurocarpous mats follow sheltered joints. Every leaf fan starts on
  // the actual cushion triangles, including where a cushion crosses a sloping tread.
  function cushion(u,d,rx,rz,stoneHeight,roll) {
    const mat=bin('bryophyte'), sides=15,mid=[],rim=[], dome=.0035+roll()*.0095;
    const bend=roll()*tau,fringe=roll()*tau;
    const tone=rgb(roll()<.52?'#819058':'#748955').clone();
    const inner=rgb('#596b47').clone().lerp(tone,.24), skirt=rgb('#596452'),tip=rgb('#98a165');
    function sample(x,z,height,dx,dz,tint) {
      return {p:new T.Vector3(...path(u+x,d+z,stoneHeight(u+x,d+z)+height)),
        n:new T.Vector3(cs*dx+sn*dz,1,sn*dx-cs*dz).normalize(),c:tint};
    }
    const center=sample(0,0,dome,0,0,tone);
    for(let i=0;i<sides;i++) {
      const a=i*tau/sides,r=.72+.16*Math.sin(3*a+bend)+.14*Math.sin(5*a+fringe)+roll()*.31;
      const z=Math.sin(a)*rz*r,x=(Math.cos(a)*r+.16*Math.sin(2*a+bend))*rx;
      rim.push(sample(x,z,-.0007,Math.cos(a)*.67,Math.sin(a)*.67,skirt));
      mid.push(sample(x*.61,z*.61,dome*(.62+.21*roll()),Math.cos(a)*.26,Math.sin(a)*.26,
        inner.clone().lerp(tone,.53+.30*roll())));
    }
    for(let i=0;i<sides;i++) {
      const j=(i+1)%sides;
      smoothFace(mat,center,mid[i],mid[j]);smoothFace(mat,mid[i],rim[i],rim[j]);smoothFace(mat,mid[i],rim[j],mid[j]);
      // Fine creeping shoots fade into the algal stain beyond the dense mat.
      if((i+Math.floor(bend))%3===0){
        const start=rim[i].p.clone().lerp(rim[j].p,.42),origin=local(start.x,start.z);
        let du=origin[0]-u,dd=origin[1]-d;const len=Math.hypot(du,dd);du/=len;dd/=len;
        const runner=.006+.004*Math.sin(i*5.27+bend),at=(along,side,h)=>{
          const x=origin[0]+du*along-dd*side,z=origin[1]+dd*along+du*side;
          return path(x,z,stoneHeight(x,z)+h);
        };
        const sprig=inner.clone().lerp(tone,.42);
        for(let j=0;j<3;j++){
          const l=j*runner*.52,s=j%2?-1:1;
          tri(at(l,0,.0004),at(l+runner*.52,s*.0019,.0014),at(l+runner,s*.0044,.0012),sprig,'bryophyte');
        }
      }
    }
    const fans=Math.max(9,Math.floor(rx*rz*5700));
    function lifted(p,x,z,height){return [p.x+cs*x+sn*z,p.y+height,p.z+sn*x-cs*z];}
    for(let f=0;f<fans;f++) {
      const i=Math.floor(roll()*sides), j=(i+1)%sides, t=roll();
      const root=mid[i].p.clone().lerp(mid[j].p,t);
      if(roll()<.50) root.lerp(center.p,1-Math.sqrt(roll()));
      else root.lerp(rim[j].p,roll()*.84);
      const len=.004+.006*roll(), phase=roll()*tau,leaves=4+Math.floor(roll()*3);
      const color=tone.clone().lerp(tip,.21+.61*roll());
      for(let leaf=0;leaf<leaves;leaf++) {
        const a=phase+tau*leaf/leaves,dx=Math.cos(a)*len,dz=Math.sin(a)*len;
        const left=lifted(root,dx*.44-dz*.17,dz*.44+dx*.17,len*.52);
        const right=lifted(root,dx*.44+dz*.17,dz*.44-dx*.17,len*.51);
        const end=lifted(root,dx,dz,len*(.52+roll()*.55));
        const ridge=lifted(root,dx*.49,dz*.49,len*.75);
        const base=root.toArray();
        tri(base,ridge,left,color,'bryophyte');tri(base,right,ridge,color,'bryophyte');
        tri(left,ridge,end,color,'bryophyte');tri(ridge,right,end,color,'bryophyte');
      }
    }
  }
  // Split faces, chipped noses and dished footsteps have a continuous surface.
  function slab(u,d,y,w,l,depth,c,moss) {
    const radius=Math.min(w,l)*between(.09,.16), hw=w*.5, hl=l*.5;
    const corners=[[-hw+radius,-hl],[-hw*.16,-hl], [hw-radius,-hl],[hw,-hl+radius],
      [hw,hl-radius],[hw-radius,hl],[-hw+radius,hl],[-hw,hl-radius],[-hw,-hl+radius]];
    const outline=corners.map(([x,z])=>[x+between(-.013,.013),z+between(-.012,.012)]);
    const chips=outline.map(()=>between(.012,.028));
    // Local variation leaves the positions of the shrine's other fittings stable.
    let detailSeed=(Math.imul(Math.round((u+15)*1001),5693)^Math.imul(Math.round((d+9)*997),4729))>>>0;
    const roll=()=>{detailSeed=(Math.imul(detailSeed,1664525)+1013904223)>>>0;return detailSeed/4294967296;};
    const pitch=(roll()-.5)*.033,crossfall=(roll()-.5)*.012,phase=roll()*tau;
    const worn=roll()*.35+.61, wearU=(roll()-.5)*.28,walkway=Math.abs(u)<1.3;
    function footfall(x,z) {
      const across=walkway?(u+x-wearU)/.98:x/(hw*.84);
      return Math.exp(-across*across-Math.pow((z+hl*.12)/(hl*.76),2));
    }
    const bowlX=(.18*Math.cos(phase))*w,bowlZ=-hl*.16;
    const waterLine=y-.0145+.0035*Math.sin(phase*1.8);
    function shell(x,z) {
      const basin=Math.exp(-((x-bowlX)**2/(w*w*.083)+(z-bowlZ)**2/(l*l*.086)));
      const ripple=.0026*Math.sin(x*9+phase)*Math.cos(z*13-phase)+.00135*Math.sin(22*x+9*z-phase)*Math.cos(23*z+phase);
      return y+z*pitch+x*crossfall-.012*worn*footfall(x,z)-.0085*basin+ripple;
    }
    function elevation(x,z) {
      const rock=shell(x,z);
      const seal=clamp((1-Math.max(Math.abs(x)/hw,Math.abs(z)/hl))/.24,0,1);
      return rock+Math.max(0,waterLine-rock)*seal*seal*(3-2*seal);
    }
    function heightAt(x,z){
      x-=u;z-=d;
      if(Math.abs(x)<hw-.057 && Math.abs(z)<hl-.057)return elevation(x,z);
      let nearest=Infinity,edge=0,run=.02,drop=.02;
      for(let i=0;i<boundary.length;i++){
        const a=boundary[i],b=boundary[(i+1)%boundary.length],dx=b.x-a.x,dz=b.z-a.z;
        const t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);
        const px=x-a.x-t*dx,pz=z-a.z-t*dz,dist=px*px+pz*pz;
        if(dist>=nearest)continue;
        nearest=dist;edge=px*(a.nx+(b.nx-a.nx)*t)+pz*(a.nz+(b.nz-a.nz)*t);
        run=a.run+(b.run-a.run)*t;drop=a.drop+(b.drop-a.drop)*t;
      }
      const fraction=clamp(1+edge/run,0,1);
      return elevation(x,z)-drop*(1-Math.sqrt(1-fraction*fraction))-Math.min(.06,Math.max(0,edge)*1.42);
    }
    const habitat=clamp(.45+.35*Math.sin(d*1.23-u*1.12)+.25*Math.sin(d*.44+u*2.58),0,1);
    const color=rgb(c),darker=color.clone().multiplyScalar(.72),faceColor=color.clone().multiplyScalar(.90);
    const top=bin('tread');
    function surface(x,z) {
      const du=(elevation(x+.001,z)-elevation(x-.001,z))*500,dd=(elevation(x,z+.001)-elevation(x,z-.001))*500;
      const normal=new T.Vector3(-cs*du-sn*dd,1,-sn*du+cs*dd).normalize();
      const edge=clamp((Math.max(Math.abs(x)/hw,Math.abs(z)/hl)-.65)*2,0,1);
      const outer=Math.abs(u+x)>.83 || w<.32;
      const growth=moss?clamp((Math.max(Math.abs(x)/hw,z/hl)-.48)*2,0,1)*
        (.32+.68*habitat)*(outer?1:.62)*(.80+.20*Math.sin(x*17-z*15+phase)):0;
      const film=clamp((waterLine-shell(x,z)+.0022)/.0055,0,1);
      return {p:new T.Vector3(...path(u+x,d+z,elevation(x,z))),n:normal,c:color.clone().lerp(darker,.38*edge),
        catchment:clamp(.18+worn*.55*footfall(x,z)+film*.60+.08*Math.sin(x*3-z*6+phase)-edge*.13,0,1),seam:growth};
    }
    const profile=[];
    for(let i=0;i<outline.length;i++) {
      const [x,z]=outline[i], [xx,zz]=outline[(i+1)%outline.length];
      profile.push([x,z,chips[i]]);
      const span=Math.hypot(xx-x,zz-z), splits=Math.floor(span/.16);
      for(let k=1;k<=splits;k++) {
        const t=(k+(roll()-.5)*.45)/(splits+1),nick=(roll()<.21?.013:.004)*roll();
        profile.push([x+(xx-x)*t-(x+(xx-x)*t)/hw*nick,z+(zz-z)*t-(z+(zz-z)*t)/hl*nick,
          .009+roll()*.014+nick*.9]);
      }
    }
    // The coarse survey points locate breaks in the original block. Shorter
    // intervals resolve the softer wave along a nose and its recessed underside.
    const boundary=[];
    for(let i=0;i<profile.length;i++) {
      const a=profile[i],b=profile[(i+1)%profile.length],span=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const n=Math.max(1,Math.ceil(span/(d<7.9?.061:.094)));
      for(let j=0;j<n;j++) {
        const t=j/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
        const uneven=Math.sin(t*Math.PI)*(.002+.002*Math.sin(x*37+z*25+phase));
        boundary.push({x:x-uneven*x/hw,z:z-uneven*z/hl,chip:a[2]+(b[2]-a[2])*t});
      }
    }
    const count=boundary.length;
    for(let i=0;i<count;i++){
      const q=boundary[i],a=boundary[(i+count-1)%count],b=boundary[(i+1)%count];
      const len=Math.hypot(b.x-a.x,b.z-a.z);
      q.nx=(b.z-a.z)/len;q.nz=(a.x-b.x)/len;
      const nose=Math.max(0,-q.nz), wornEdge=.50+.50*Math.cos(q.x*10.4+q.z*8+phase);
      const cleft=clamp((Math.cos(q.x*16.7+q.z*13+phase)-.48)*2,0,1)*(.5+.5*Math.sin(31*q.x-20*q.z+phase));
      q.run=.009+nose*(.007+.009*wornEdge)+q.chip*.40;
      q.drop=.009+q.chip*.68+.012*nose*wornEdge;
      q.recess=.0025+(nose*.70+.30)*cleft*.024;
      // Move every concentric boundary along the same ray. Adjacent chamfers
      // keep their order even where two tiny chips meet at a corner.
      q.invRadius=1/Math.max(.04,q.x*q.nx+q.z*q.nz);
      q.tx=q.x*(1-q.run*q.invRadius);q.tz=q.z*(1-q.run*q.invRadius);
    }
    const center=surface(0,0);
    const terrace=d>=8 && w>.65;
    const sampling=terrace?[.15,.44,.57,.69,.875,.94,1]:[.15,.30,.44,.57,.69,.79,.875,.94,1];
    const rings=sampling.map(r=>boundary.map(q=>surface(q.tx*r,q.tz*r)));
    const rind=bin('riser'),skin=[];
    const levels=[0,.19,.42,.68,.87,1];
    for(const t of levels)skin.push(boundary.map(q=>{
      const ang=t*Math.PI*.5;
      const blend=Math.sin(ang),yy=elevation(q.tx,q.tz)-q.drop*(1-Math.cos(ang));
      return {p:new T.Vector3(...path(u+q.tx+(q.x-q.tx)*blend,d+q.tz+(q.z-q.tz)*blend,yy)),
        c:color.clone().lerp(faceColor,t*.56)};
    }));
    // Neighbouring terrace pavers are separated by millimetres. The sheltered
    // faces in those joints only need their recessed shoulder and lower heel.
    const cuts=terrace?[[.038,1,.17],[depth,0,.09]]:
      [[.014,.48,.045],[.038,1,.17],[.071,.71,.19],[.119,.34,.135],[depth,0,.09]];
    for(const [fall,carve,dim] of cuts) {
      skin.push(boundary.map(q=>{
        const heel=fall===depth, shift=q.recess*carve+(heel?.004:0);
        const yy=heel?y-depth:elevation(q.tx,q.tz)-q.drop-fall;
        const scale=1-shift*q.invRadius;
        return {p:new T.Vector3(...path(u+q.x*scale,d+q.z*scale,yy)),c:faceColor.clone().multiplyScalar(1-dim)};
      }));
    }
    for(let k=0;k<skin.length;k++)for(let i=0;i<count;i++){
      const v=skin[k][i],next=skin[k][(i+1)%count].p,prev=skin[k][(i+count-1)%count].p;
      const below=skin[Math.min(k+1,skin.length-1)][i].p,above=skin[Math.max(k-1,0)][i].p;
      v.n=k?new T.Vector3().subVectors(below,above).cross(new T.Vector3().subVectors(next,prev)).normalize():rings[rings.length-1][i].n;
    }
    for(let i=0;i<count;i++) {
      const j=(i+1)%count;
      smoothFace(top,center,rings[0][i],rings[0][j]);
      for(let k=1;k<rings.length;k++) {
        smoothFace(top,rings[k-1][i],rings[k][i],rings[k][j]);
        smoothFace(top,rings[k-1][i],rings[k][j],rings[k-1][j]);
      }
      for(let k=1;k<skin.length;k++){
        smoothFace(rind,skin[k-1][i],skin[k][i],skin[k][j]);
        smoothFace(rind,skin[k-1][i],skin[k][j],skin[k-1][j]);
      }
    }
    if(moss) {
      for(const side of [-1,1,0]) {
        const cover=random(),scale=random(),offset=random();
        const rimBlock=w<.32, sideU=side?u+side*hw:u;
        const fertile=(rimBlock?.80:Math.abs(sideU)>.87?.70:.32)*(.19+habitat*1.12);
        if(cover>fertile) continue;
        if(side) {
          const rx=Math.min(hw*.53,.034+.067*scale), rz=Math.min(hl*.82,.054+.137*roll());
          const xc=u+side*(hw-.004-rx*.43),zc=d+(offset-.50)*(l-2*rz)*.71;
          cushion(xc,zc,rx,rz,heightAt,roll);
          if(roll()<.76) cushion(xc-side*rx*.40,zc+(zc>d?-1:1)*rz*.73,rx*.65,rz*.63,heightAt,roll);
        } else {
          const rx=Math.min(hw*.42,.045+.13*scale),rz=Math.min(hl*.20,.02+.029*roll());
          cushion(u+(offset-.5)*(w-2*rx)*.92,d+hl*.72,rx,rz,heightAt,roll);
        }
      }
    }
  }
  const steps=19;
  for(let i=0;i<steps;i++) {
    const d=.43+i*.402,y=grade(d+.13)+.055,w=2.32+.12*Math.sin(i*.69),joint=between(-.61,.61);
    for(const [left,right] of [[-w/2,joint],[joint+.020,w/2]]) slab((left+right)/2,d,y,right-left,.475,.30,choose(slate),true);
    for(const sign of [-1,1]) slab(sign*(w/2+.12),d,y+.055,.235,.416,.32,choose(rim),true);
  }
  for(let i=-3;i<=3;i++) for(let j=0;j<7;j++) slab(i*.73,8.05+j*.55,3.035,.727,.543,.25,choose(slate),Math.abs(i)>1);
  const wood='#9c513a', red='#d9603a', highlight='#e97b4d', lacquer='#a74431', charcoal='#354848';
  function torii(d,y,width,height,front) {
    const leg=front?.159:.128;
    for(const s of [-1,1]) {
      const x=s*width*.385;
      beam([x*1.05,d,y],[x*.93,d,y+height-.16],leg,red,32,leg*.87,'lacquer');
      beam([x*1.05,d,y],[x*1.035,d,y+.39],leg*1.3,'#465453',24,leg*1.14,'metal');
      beam([x*1.05,d,y+.025],[x*1.05,d,y+.13],leg*1.7,'#818d86',24,leg*1.5,'stone');
      for(const t of [.158,.357,height*.725,height-.245]) {
        const xx=x*(1.05-.12*t/(height-.16)),r=t<.4?leg*1.255:leg*(1.015-.1*t/height);
        beam([xx,d,y+t],[xx,d,y+t+.032],r,t<.4?'#9b8564':'#a86c42',24,r,'metal');
      }
      for(let k=0;k<8;k++) {
        const phi=k*tau/8, xx=x*1.04+leg*1.20*Math.cos(phi), zz=d+leg*1.20*Math.sin(phi);
        beam([xx,zz,y+.257],[xx+.011*Math.cos(phi),zz+.011*Math.sin(phi),y+.257],.019,'#a29a77',7,.014,'metal');
      }
      slab(x*1.05,d,y+.02,leg*3.76,leg*3.72,.2,'#9aa196',true);
      pbox(x*.99,d,y+height*.72,.38,.27,.16,highlight);
      pbox(x*.93,d,y+height-.13,leg*2.72,.35,.09,'#bd4c35','lacquer');
    }
    pbox(0,d,y+height*.73,width*.94,.21,.14,red);
    pbox(0,d,y+height-.27,.27,.2,.46,red);
    // Split and warp the upper lintels; both ends lift up into the silhouette.
    const N=20;
    for(let i=0;i<N;i++) {
      const x1=width*(i/N-.5), x2=width*((i+1)/N-.5);
      const lift=x=>Math.pow(Math.abs(2*x/width),2.8)*.18;
      const y1=y+height+lift(x1), y2=y+height+lift(x2);
      for(const [za,zb,ya,yb,color] of [[d-.145,d+.145,-.17,-.045,red],[d-.167,d+.167,-.045,-.006,'#bd7249'],[d-.20,d+.20,-.006,.065,charcoal]]) {
        panel([x1,za,y1+ya],[x2,za,y2+ya],[x2,za,y2+yb],[x1,za,y1+yb],color,'lacquer');
        panel([x1,zb,y1+yb],[x2,zb,y2+yb],[x2,zb,y2+ya],[x1,zb,y1+ya],color,'lacquer');
        panel([x1,za,y1+yb],[x2,za,y2+yb],[x2,zb,y2+yb],[x1,zb,y1+yb],color,'lacquer');
        if(i===0 || i===N-1) {
          const x=i===0?x1:x2, yy=i===0?y1:y2;
          panel([x,za,yy+ya],[x,zb,yy+ya],[x,zb,yy+yb],[x,za,yy+yb],color);
        }
      }
      for(const s of [-1,1]) panel([x1,d,y1+.14],[x2,d,y2+.14],[x2,d+s*.217,y2+.064],[x1,d+s*.217,y1+.064],'#51655f','metal');
    }
    if(front) {
      pbox(0,d-.15,y+height-.37,.36,.08,.53,'#ad8644');
      pbox(0,d-.199,y+height-.37,.29,.028,.44,'#344945');
      const plaque=document.createElement('canvas'); plaque.width=96;plaque.height=160;
      const ctx=plaque.getContext('2d'); ctx.fillStyle='#e9cb83';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold 59px "Yu Mincho","Noto Serif CJK JP",serif'; ctx.fillText('雨',48,43);ctx.fillText('守',48,109);
      const texture=new T.CanvasTexture(plaque);texture.colorSpace=T.SRGBColorSpace;
      const mesh=new T.Mesh(new T.PlaneGeometry(.29,.44),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}));
      mesh.position.fromArray(path(0,d-.217,y+height-.37));mesh.rotation.y=-angle;group.add(mesh);
    }
  }
  torii(.62,grade(.62)+.04,3.87,3.31,true);
  torii(5.97,grade(5.97)+.06,3.08,2.65,false);
  function lantern(u,d,y,s) {
    const p=(x,z,yy)=>path(u+x*s,d+z*s,y+yy*s);
    const section=(yy0,yy1,r0,r1,color,n=12)=>{
      trunk(p(0,0,yy0),p(0,0,yy1),r0*s,r1*s,color,n,'stone');
    };
    // Carved kasuga-style lantern with fluted shaft and a pagoda cap.
    [[0,.07,.44,.44],[.07,.17,.44,.31],[.17,.22,.31,.32],[.22,.31,.28,.18],
      [.31,.38,.18,.145],[.38,.43,.16,.16],[.74,.81,.147,.17],[.97,1.01,.35,.34]].forEach(([a,b,r,q],i)=>section(a,b,r,q,i%3?'#96a095':'#829187',i<3?8:16));
    function turned(profile,facets,lobes,carving,baseColor) {
      const batch=bin('stone'),rows=profile.map(([h,r,cut,offset=0])=>Array.from({length:facets},(_,i)=>{
        const a=tau*i/facets;
        const channel=(.5+.5*Math.cos(a*lobes+offset))**carving;
        const radius=r+cut*channel;
        return {p:new T.Vector3(...p(Math.cos(a)*radius,Math.sin(a)*radius,h)),
          c:rgb(baseColor).clone().multiplyScalar(1-clamp(-cut*channel*4,0,.14))};
      }));
      for(let k=0;k<rows.length;k++) for(let i=0;i<facets;i++){
        const here=rows[k][i],j=(i+1)%facets,prev=rows[k][(i+facets-1)%facets];
        const lower=rows[Math.max(k-1,0)][i],upper=rows[Math.min(k+1,rows.length-1)][i];
        here.n=new T.Vector3().subVectors(rows[k][j].p,prev.p).cross(new T.Vector3().subVectors(upper.p,lower.p)).normalize();
      }
      for(let k=1;k<rows.length;k++)for(let i=0;i<facets;i++){
        const j=(i+1)%facets;
        smoothFace(batch,rows[k-1][i],rows[k-1][j],rows[k][j]);smoothFace(batch,rows[k-1][i],rows[k][j],rows[k][i]);
      }
    }
    turned([[.43,.135,0],[.442,.140,0],[.455,.134,-.006],[.477,.133,-.011],
      [.692,.128,-.010],[.720,.130,-.005],[.74,.137,0]],48,12,2.4,'#89978c');
    turned([[.81,.17,0],[.827,.19,-.004],[.859,.215,.012],[.894,.248,.019],[.928,.288,.01],[.952,.32,-.006],[.97,.35,0]],48,8,1.8,'#8c998f');
    cube(p(0,0,1.20),[.314*s,.345*s,.314*s],'#ffd386',-angle,'lamp');
    for(const i of [-1,1])for(const j of [-1,1]) cube(p(i*.178,j*.178,1.20),[.093*s,.42*s,.093*s],'#677b72',-angle,'stone');
    for(const side of [-1,1]){
      for(const [a,b] of [[-.159,0],[0,.159]]){
        trunk(p(a,side*.187,1.11),p(b,side*.187,1.30),.015*s,.015*s,'#637970',5,'stone');
        trunk(p(side*.187,a,1.28),p(side*.187,b,1.09),.013*s,.013*s,'#637970',5,'stone');
      }
    }
    section(1.39,1.45,.32,.38,'#849287',8);
    // The six valleys of the stone kasa curve towards projecting drip points.
    const facets=42, umbrella=[.16,.27,.39,.53,.68,.82,.94,1].map(t=>Array.from({length:facets},(_,i)=>{
      const a=i*tau/facets,crest=(.5+.5*Math.cos(6*a))**1.9;
      const r=t*(.437+.104*crest),yy=1.72-.244*(1-(1-t)**2.1)-.036*crest*t**4;
      return p(Math.cos(a)*r,Math.sin(a)*r,yy);
    }));
    for(let i=0;i<facets;i++){
      const j=(i+1)%facets;
      tri(p(0,0,1.72),umbrella[0][i],umbrella[0][j],'#93a095','stone');
      for(let k=1;k<umbrella.length;k++)quad(umbrella[k-1][i],umbrella[k][i],umbrella[k][j],umbrella[k-1][j],'#869488','stone');
      const a=umbrella[umbrella.length-1][i],b=umbrella[umbrella.length-1][j],base=new T.Vector3(...p(0,0,1.44));
      const inset=(v,t,down)=>[base.x+(v[0]-base.x)*t,v[1]-down*s,base.z+(v[2]-base.z)*t];
      quad(a,b,inset(b,.986,.029),inset(a,.986,.029),'#7c897d','stone');
      quad(inset(a,.986,.029),inset(b,.986,.029),inset(b,.92,.046),inset(a,.92,.046),'#6d7e72','stone');
    }
    [[1.69,1.73,.15,.11],[1.73,1.79,.09,.12],[1.79,1.85,.12,.11],[1.85,1.92,.11,.055],[1.92,1.97,.055,.008]].forEach(([a,b,r,q])=>section(a,b,r,q,'#8e9b8c',16));
    if(h.glow && s>.87) {const [x,yy,z]=p(0,0,1.20);h.glow(x,yy,z,.82*s,0xffb65e,.23);}
  }
  for(const [d,spacing,s] of [[.91,1.99,1.0],[3.93,1.58,.86],[7.72,2.0,1.03]]) {
    for(const sign of [-1,1]) {const [x,,z]=path(sign*spacing,d,0);lantern(sign*spacing,d,ground(x,z),s);}
  }
  // A raised timber hall and wraparound veranda, with each outer face modelled.
  const center=9.89;
  for(const u of [-2.04,-1.40,0,1.40,2.04]) for(const z of [-1.40,1.32]) {
    pbox(u,center+z,3.08,.27,.31,.31,'#92958b');
    pbox(u,center+z,3.32,.19,.20,.52,'#6c493a');
  }
  pbox(0,center,3.49,4.61,3.43,.22,'#87523c');
  for(let i=0;i<22;i++) pbox(0,center-1.65+i*.155,3.625,4.58,.15,.066,i%3===0?'#bd8862':'#b67e59');
  for(let i=0;i<4;i++) pbox(0,center-2.13+i*.16,2.98+i*.163,1.60,.40,.18,'#a17958');
  pbox(0,center,4.59,3.48,2.28,1.92,'#e0c7a4');
  for(const u of [-1.72,-.99,0,.99,1.72]) for(const k of [-1,1]) {
    pbox(u,center+k*1.15,4.61,.14,.18,2.01,wood);
  }
  for(const u of [-1.74,1.74]) for(const off of [-.92,0,.92]) {
    pbox(u,center+off,4.62,.16,.15,2.05,wood);
  }
  for(const y of [3.73,4.0,5.20,5.54]) {
    pbox(0,center,y,3.68,2.42,.09,wood);
  }
  // Locked, slatted doors, timber side windows, brass hardware.
  const frontage=center-1.24;
  for(const u of [-.48,.48]) {
    pbox(u,frontage,4.51,.86,.12,1.69,'#654d40');
    pbox(u,frontage-.08,4.77,.71,.06,.88,'#bf9b76');
    for(let j=-3;j<=3;j++) pbox(u+j*.102,frontage-.12,4.77,.032,.038,.89,wood);
    for(const y of [4.43,4.74,5.06]) pbox(u,frontage-.135,y,.73,.033,.035,wood);
    pbox(u+(u>0?-.30:.30),frontage-.145,4.34,.055,.04,.15,'#d4a759');
    for(const y of [3.86,4.07]) {
      pbox(u,frontage-.087,y,.73,.044,.051,'#966348');
      for(const sx of [-1,1])pbox(u+sx*.35,frontage-.116,y,.082,.022,.054,'#b7965c','metal');
    }
    for(const yy of [3.72,4.26,5.27]) {
      pbox(u+Math.sign(u)*.31,frontage-.10,yy,.16,.023,.063,'#aa905c','metal');
      for(const off of [-.045,.044])beam([u+Math.sign(u)*.31+off,frontage-.117,yy],[u+Math.sign(u)*.31+off,frontage-.128,yy],.011,'#dac492',8,.008,'metal');
    }
    const cx=u+(u>0?-.28:.28);
    for(let i=0;i<14;i++){
      const a=i*tau/14,b=(i+1)*tau/14;
      beam([cx+Math.cos(a)*.044,frontage-.188,4.31+Math.sin(a)*.051],[cx+Math.cos(b)*.044,frontage-.188,4.31+Math.sin(b)*.051],.009,'#d0ac6d',5,.009,'metal');
    }
  }
  for(const k of [-1,1]) {
    for(const win of [-.53,.53]) {
      pbox(k*1.798,center+win,4.64,.065,.79,.83,'#ecba7e','lamp');
      for(let j=-3;j<=3;j++) pbox(k*1.855,center+win+j*.115,4.64,.059,.025,.84,'#785747');
      for(const y of [4.22,4.37,4.56,4.76,5.06])pbox(k*1.862,center+win,y,.066,.84,.034,'#825e48');
    }
    for(const back of [-1,1]) for(let i=0;i<3;i++) {
      const u=k*(.97+i*.55), d=center+back*1.58;
      pbox(u,d,3.99,.11,.11,.74,red);pbox(u,d,4.36,.15,.15,.07,charcoal);
    }
    for(const off of [-1.55,-.55,.55,1.55]) pbox(k*2.13,center+off,4.01,.105,.105,.76,red);
    for(const y of [3.84,4.19]) {
      pbox(k*2.13,center,y,.11,3.25,.09,red);
      for(const back of [-1,1]) pbox(k*1.55,center+back*1.58,y,1.24,.12,.09,red);
    }
  }
  for(const u of [-1.72,-.74,.74,1.72]) for(const z of [-1.09,1.09]) {
    const sign=Math.sign(z);
    for(let j=0;j<3;j++) {
      const yy=5.49+j*.106,zz=center+z+sign*j*.083;
      pbox(u,zz,yy,.20+j*.05,.24+j*.05,.092,'#9d6543');
      for(const sx of [-1,1]){
        const aa=[u+sx*.05,zz,yy+.02],bb=[u+sx*(.19+j*.09),zz+sign*.018,yy+.06];
        beam(aa,bb,.058,'#ba8254',4,.072,'wood');
        pbox(bb[0],bb[1],yy+.098,.095,.140,.064,'#c69a65');
      }
    }
  }
  const ceramic=['#526e71','#59767a','#52727a','#5e7778','#4c6a73','#647e80','#526c73','#5b7377'];
  const tileRims=['#79908c','#7d9693','#7a9190','#70888b'];
  const roofPoint=(k,t,sign)=>{
    const half=2.72-1.30*t, reach=1.97*(1-t);
    return [half*k,center+sign*reach,5.82+1.49*Math.pow(t,1.57)+.224*Math.pow(Math.abs(k),3.2)*(1-t)];
  };
  const hipPoint=(k,t,sign)=>{
    const p=roofPoint(sign,t,1);
    return [p[0],center+k*(p[1]-center),p[2]-.070*(1-k*k)*(1-t)];
  };

  const lift=(p,dy)=>[p[0],p[1],p[2]+dy];
  function crest(p,across,into,r) {
    const basis=(dx,dy,dd)=>[p[0]+dx*across[0]+dd*into[0],p[1]+dx*across[1]+dd*into[1],p[2]+dy];
    // The three tomoe are raised swells that narrow to a curling tip.
    beam(basis(0,0,-.017),basis(0,0,.004),r,'#627b7e',24,r,'tile');
    beam(basis(0,0,.004),basis(0,0,.010),r*.83,'#526a70',24,r*.78,'tile');
    for(let i=0;i<3;i++) {
      const a=i*tau/3;let prior;
      for(let k=0;k<=7;k++){
        const t=k/7,phi=a-.44+t*1.54,rho=r*(.52-.24*t);
        const half=r*(.010+.14*Math.sin(Math.PI*Math.pow(t,.68))*(1-.42*t));
        const row=[-1,0,1].map(s=>basis(Math.cos(phi)*(rho+s*half),Math.sin(phi)*(rho+s*half),
          .0105+(s===0?r*.067*Math.sin(Math.PI*t):.0002)));
        if(prior)for(let j=0;j<2;j++)panel(prior[j],row[j],row[j+1],prior[j+1],'#859294','tile');
        prior=row;
      }
    }
  }
  // Japanese hon-gawara: broad concave pan tiles and overlapping round caps.
  // Eave aprons, lips and kiritsuma end pieces remain geometry at every zoom.
  function tileSurface(project,n,rows,details=true) {
    const tiles=bin('ceramicShell');
    function mantle(sample,sections,color,edge) {
      const q=[0,.36,1].map(s=>Array.from({length:sections+1},(_,i)=>{
        const loc=sample(i/sections,s);
        return {loc,p:new T.Vector3(...path(...loc)),c:color};
      }));
      let flip=false;
      for(let j=0;j<3;j++)for(let i=0;i<=sections;i++){
        const a=q[j][Math.max(0,i-1)].p,b=q[j][Math.min(sections,i+1)].p;
        const c=q[Math.max(0,j-1)][i].p,d=q[Math.min(2,j+1)][i].p;
        const normal=new T.Vector3().subVectors(b,a).cross(new T.Vector3().subVectors(d,c)).normalize();
        if(j===1 && i===Math.floor(sections/2))flip=normal.y<0;
        q[j][i].n=normal;
      }
      if(flip)for(const row of q)for(const point of row)point.n.negate();
      for(let i=1;i<=sections;i++) {
        const a=q[0][i-1].loc,b=q[0][i].loc;
        panel(a,b,lift(b,-.015),lift(a,-.015),edge,'tile');
        for(let j=1;j<3;j++){
          const a=q[j-1][i-1],b=q[j-1][i],c=q[j][i],d=q[j][i-1];
          if(flip){smoothFace(tiles,a,c,b);smoothFace(tiles,a,d,c);}
          else {smoothFace(tiles,a,b,c);smoothFace(tiles,a,c,d);}
        }
      }
    }
    for(let row=0;row<rows;row++) {
      const t0=row/rows,t1=Math.min(.988,(row+1.21)/rows);
      for(let i=0;i<n;i++) {
        const lo=-1+2*i/n,hi=-1+2*(i+1)/n;
        const color=rgb(choose(ceramic)),edge='#718381',width=hi-lo;
        const warp=.0016*Math.sin(i*11.73+row*1.46);
        // The tapered hip tiles become narrower near the ridge. Their fired
        // cross-section diminishes with their width rather than bunching up.
        const sectionScale=t=>{
          const a=project(lo,t),b=project(hi,t);
          return Math.min(1,Math.hypot(b[0]-a[0],b[1]-a[1])/.145);
        };
        const footScale=sectionScale(t0),headScale=sectionScale(t1),gauge=s=>footScale+(headScale-footScale)*s;
        mantle((f,s)=>{
          const theta=(f-.50)*1.69;
          const at=lo+width*(.50+Math.sin(theta)/(2*Math.sin(.845)));
          const liftY=.084*(1-Math.cos(theta))*gauge(s)+.002+.024*(1-s)**2+warp*Math.sin(f*Math.PI)*Math.sin(s*Math.PI);
          return lift(project(at,t0+(t1-t0)*s),liftY);
        },7,color,edge);
        mantle((f,s)=>{
          const theta=f*Math.PI,at=lo+Math.cos(theta)*width*(.343-.026*s);
          const crown=(.053-.008*s)*Math.sin(theta)*gauge(s);
          return lift(project(at,t0+(t1-t0)*s),.031+.019*(1-s)**2+crown+warp*Math.sin(Math.PI*s));
        },10,color.clone().lerp(rgb('#778b8a'),.22),edge);
        if(row===0 && details) {
          const left=project(lo,0),right=project(hi,0),inward=project(lo,.02);
          const len=Math.hypot(right[0]-left[0],right[1]-left[1]);
          const across=[(right[0]-left[0])/len,(right[1]-left[1])/len];
          let into=[-across[1],across[0]];
          if((inward[0]-left[0])*into[0]+(inward[1]-left[1])*into[1]>0)into=into.map(n=>-n);
          crest(lift(left,.049),across,into,Math.min(.073,len*.40));
          // The flared flat eave tile has a pendant drip edge between cap ends.
          let last;
          for(let k=0;k<=8;k++){
            const f=k/8,base=mix(left,right,f),belly=Math.sin(f*Math.PI)**1.7;
            const row=[lift(base,.020),[base[0]+into[0]*.009,base[1]+into[1]*.009,base[2]+.01-.031*belly],
              [base[0]+into[0]*.006,base[1]+into[1]*.006,base[2]-.002-.043*belly]];
            if(last)for(let j=0;j<2;j++)panel(last[j],row[j],row[j+1],last[j+1],'#7b8c89','tile');
            last=row;
          }
        }
      }
    }
  }
  for(const sign of [-1,1]){
    const face=(k,t)=>roofPoint(k,t,sign), hip=(k,t)=>hipPoint(k,t,sign);
    tileSurface(face,27,9);tileSurface(hip,19,9);
    for(const [pfn,count] of [[face,27],[hip,19]]) for(let i=0;i<count;i++){
      const k=-1+2*i/count,k2=-1+2*(i+1)/count, a=pfn(k,0),b=pfn(k2,0);
      const back=p=>[p[0]*.78,center+(p[1]-center)*.72,p[2]-.17];
      const front=p=>lift(p,-.10);
      panel(front(a),front(b),back(b),back(a),'#976d51','wood');
      panel(a,b,front(b),front(a),'#945d44','wood');
      const rafterTip=lift(mix(a,b,.55),-.13), root=back(mix(a,b,.55));
      beam(rafterTip,root,.057,'#bc8c64',4,.062,'wood');
      beam(rafterTip,mix(rafterTip,root,.115),.062,'#dcbf90',4,.060,'wood');
      beam(lift(a,-.043),lift(b,-.043),.018,'#b48a58',6,.018,'metal');
    }
    // Round ridge tiles unite the hip seams and the main ridge.
    for(const k of [-1,1]) for(let i=0;i<10;i++) {
      const a=lift(face(k,i/10),.088), b=lift(face(k,(i+1)/10),.085);
      beam(a,b,.085,choose(tileRims),14,.072,'tile');
    }
  }
  // Layered decorative ridge with plaster courses, brass terminals and crossed finials.
  for(let i=0;i<19;i++) {
    const x=-1.53+i*.165;
    pbox(x,center,7.30,.165,.22,.13,'#6a8180','tile');
    pbox(x,center,7.384,.17,.16,.055,i%2?'#adad96':'#9caa98','tile');
    beam([x-.085,center,7.42],[x+.087,center,7.42],.093,choose(tileRims),16,.081,'tile');
  }
  for(const u of [-1.56,1.56]) {
    crest([u,center,7.42],[0,1],[Math.sign(u),0],.137);
    for(const side of [-1,1]) {
      const a=[u,center-side*.36,7.19], b=[u,center+side*.40,7.75];
      beam(a,b,.057,'#a77c4a',4,.070,'wood');
      beam(mix(a,b,.80),b,.074,'#c9ae71',4,.074,'metal');
    }
  }
  // Smaller entrance gable. Its rake has layered bargeboards, a central carved
  // pendant and separate roof tile courses running toward each side.
  const frontPorch=center-2.24,backPorch=center-.63;
  for(const u of [-1.0,1.0]) {
    pbox(u,center-1.69,4.54,.16,.16,1.95,red,'lacquer');
    for(const [yy,w] of [[3.7,.20],[5.2,.23],[5.3,.34],[5.42,.49]])pbox(u,center-1.69,yy,w,.27,.095,yy===5.3?'#a27346':'#a75b41','wood');
  }
  for(const side of [-1,1]) {
    function porchPoint(k,t) {
      return [side*1.43*(1-t),mix([frontPorch],[backPorch],(k+1)/2)[0],
        5.50+.90*Math.pow(t,1.42)+.075*Math.pow(1-t,4)];
    }
    tileSurface(porchPoint,9,6);
    for(let i=0;i<16;i++) {
      const a=porchPoint(-1,i/16),b=porchPoint(-1,(i+1)/16);
      panel(a,b,lift(b,-.13),lift(a,-.13),'#aa7150','wood');
      beam(lift(a,-.027),lift(b,-.027),.024,'#d3b980',6,.024,'metal');
      beam(lift(a,-.117),lift(b,-.117),.035,'#825737',6,.035,'wood');
    }
  }
  beam([0,frontPorch-.045,6.43],[0,backPorch,6.43],.068,'#6f8b8c',14,.068,'tile');
  crest([0,frontPorch-.06,6.43],[1,0],[0,-1],.102);
  panel([-.42,frontPorch+.02,5.84],[.42,frontPorch+.02,5.84],[.095,frontPorch+.02,6.18],[-.095,frontPorch+.02,6.18],'#be9064','wood');
  // Paired relief scrolls remain joined to the gable pendant and the front
  // faces of the bracket ends; their carved shoulders catch the eave light.
  function carvedScroll(x,d,y,sign,scale) {
    const trace=new T.CatmullRomCurve3([[0,.022],[.055,.078],[.13,.105],[.196,.091],[.217,.047],
      [.194,.017],[.157,.022],[.148,.052],[.170,.066],[.185,.056]].map(([u,v])=>new T.Vector3(u,v,0)));
    let prior;
    for(let i=0;i<=24;i++){
      const t=i/24,mid=trace.getPoint(t),axis=trace.getTangent(t),radius=.003+.016*Math.sin(Math.PI*t)**.65;
      const row=Array.from({length:7},(_,j)=>{
        const angle=j*Math.PI/6,cross=radius*Math.cos(angle);
        return [x+sign*scale*(mid.x-axis.y*cross),d-.0004-scale*radius*Math.sin(angle)*.82,
          y+scale*(mid.y+axis.x*cross)];
      });
      if(prior)for(let j=0;j<6;j++)panel(prior[j],row[j],row[j+1],prior[j+1],j<2?'#a4744c':'#bf9168','wood');
      prior=row;
    }
  }
  for(const s of [-1,1]){
    carvedScroll(0,frontPorch+.02,5.871,s,1);
    for(const x of [-1,1])carvedScroll(x,center-1.69-.135,5.381,s,.65);
  }
  for(const side of [-1,1]){
    const gableSide=[side*.69,frontPorch+.013,5.75];
    beam(gableSide,[0,frontPorch+.013,6.20],.046,'#a47b4c',8);
    beam(gableSide,[0,frontPorch+.013,5.79],.063,'#a47b4c',8);
  }
  // Straw rope, zig-zag paper streamers and the slatted offering box.
  let prev=[-.90,center-1.75,5.37];
  for(let i=1;i<=14;i++) {
    const x=-.90+i*1.8/14, next=[x,center-1.75,5.22+.15*x*x/.81];
    beam(prev,next,.039,'#d5aa68',6);prev=next;
    if(i%3===1&&i<14) {
      const d=center-1.75,y=next[2];
      panel([x-.018,d,y],[x+.062,d,y],[x-.008,d,y-.15],[x-.085,d,y-.15],'#e4dcc9');
      panel([x-.008,d,y-.15],[x+.058,d,y-.15],[x-.028,d,y-.28],[x-.097,d,y-.28],'#e4dcc9');
    }
  }
  pbox(0,center-1.75,3.86,.75,.46,.39,'#9e6949');
  for(let i=-3;i<=3;i++) pbox(i*.093,center-1.75,4.07,.046,.50,.07,'#554b3d');
  for(const u of [-1.17,1.17]) {
    beam([u,center-1.32,5.57],[u,center-1.32,5.24],.018,charcoal,6);
    const p=(y)=>path(u,center-1.32,y);
    trunk(p(4.92),p(5.23),.14,.18,'#ffbd6b',8,'lamp');
    trunk(p(4.89),p(4.95),.17,.16,charcoal,8);trunk(p(5.21),p(5.28),.19,.10,charcoal,8);
  }
  // Braided bell pull, tassel and bronze bell above the primary offering box.
  const bellD=center-1.61;
  beam([.43,bellD,5.20],[.43,bellD,5.34],.08,'#b79a60',20,.09,'metal');
  beam([.43,bellD,5.09],[.43,bellD,5.22],.115,'#a58e5e',20,.075,'metal');
  beam([.43,bellD,5.065],[.43,bellD,5.10],.122,'#c7ae70',20,.114,'metal');
  for(let strand=0;strand<3;strand++){
    const phase=strand*tau/3,rope=t=>[.43+.041*Math.sin(t*3.1)+.022*Math.cos(phase+t*32),bellD-.036+.022*Math.sin(phase+t*32),5.08-1.15*t];
    for(let k=0;k<32;k++)beam(rope(k/32),rope((k+1)/32),.018,strand===0?'#9e4f39':strand===1?'#ddc49c':'#e5bb75',5);
  }
  for(let i=0;i<13;i++){
    const a=i*tau/13;beam([.43+.024*Math.cos(a),bellD-.04+.024*Math.sin(a),3.94],
      [.43+.073*Math.cos(a),bellD-.04+.073*Math.sin(a),3.76+.014*Math.sin(3*a)],.012,'#cdae72',5,.007);
  }
  // Ema rack. Tiny timber plaques hang from individual cords; all lettered
  // faces share one original texture and one mesh regardless of plaque count.
  function prayerRack(u,d){
    const [x,,z]=path(u,d,0),base=ground(x,z);
    for(const s of [-1,1]){
      slab(u+s*.82,d,base+.10,.33,.33,.22,'#94a094',true);
      pbox(u+s*.82,d,base+.87,.12,.13,1.6,'#a97952');
      pbox(u+s*.82,d,base+.24,.149,.165,.23,'#5e6963','metal');
    }
    for(const yy of [.68,1.12,1.50])pbox(u,d,base+yy,1.76,.088,.071,'#8e6244');
    for(const s of [-1,1])panel([u-.99,d,base+1.84],[u+.99,d,base+1.84],[u+.99,d+s*.35,base+1.58],[u-.99,d+s*.35,base+1.58],'#667a71','tile');
    for(let i=0;i<14;i++){
      const xx=u-.97+i*.149;
      for(const s of [-1,1])beam([xx,d,base+1.849],[xx,d+s*.35,base+1.59],.021,'#8a9790',7,.024,'tile');
    }
    pbox(u,d,base+1.86,2.03,.10,.078,'#7d8270','metal');
    const atlas=document.createElement('canvas');atlas.width=768;atlas.height=512;
    const g=atlas.getContext('2d');g.textAlign='center';g.textBaseline='middle';
    const inscriptions=['心願成就','平安','縁結び','晴天','良縁','合格','無事','福','健康','感謝','雨守','守'];
    const positions=[],uvs=[];
    for(let i=0;i<12;i++){
      const row=Math.floor(i/6), col=i%6, xx=u-.65+col*.264+between(-.018,.018),topY=base+1.39-row*.43;
      const inclination=between(-.11,.11),cos=Math.cos(inclination),sin=Math.sin(inclination);
      const zz=d-.105-between(0,.035),yy=topY-.20;
      const board=(vx,vy,depth=0)=>[xx+vx*cos-vy*sin,zz+depth,yy+vx*sin+vy*cos];
      const a=board(-.115,-.102),b=board(.115,-.102),c=board(.115,.066),e=board(0,.137),f=board(-.115,.066);
      const color=choose(['#d9ae78','#ddbc8d','#c99862','#e0ba84']);
      panel(a,b,c,f,color,'wood');tri(path(...f),path(...c),path(...e),color,'wood');
      const rear=v=>[v[0],v[1]+.034,v[2]];
      for(const [j,k] of [[a,b],[b,c],[c,e],[e,f],[f,a]])panel(j,k,rear(k),rear(j),'#ac8155','wood');
      panel(rear(f),rear(c),rear(b),rear(a),color,'wood');tri(path(...rear(e)),path(...rear(c)),path(...rear(f)),color,'wood');
      const tie=board(0,.096),pole=[xx+between(-.04,.04),d-.04,topY+.112];
      beam(tie,pole,.010,'#a75245',5);beam(board(.049,.066),pole,.008,'#ae5a42',5);
      // The ink is drawn once at 192x128 px per plaque.
      const ax=(i%4)*192, ay=Math.floor(i/4)*160;
      g.fillStyle='#5e403c';g.font='bold 31px "Yu Mincho","Noto Serif CJK JP",serif';
      g.fillText(inscriptions[i],ax+96,ay+72,164);
      g.strokeStyle='#a7503e';g.lineWidth=2.5;g.strokeRect(ax+144,ay+102,20,20);
      g.font='14px serif';g.fillStyle='#a7503e';g.fillText('印',ax+154,ay+112);
      const corners=[board(-.110,-.094,-.002),board(.110,-.094,-.002),board(.110,.064,-.002),board(-.110,.064,-.002)];
      const uv=[[ax/768,1-(ay+130)/512],[(ax+192)/768,1-(ay+130)/512],[(ax+192)/768,1-ay/512],[ax/768,1-ay/512]];
      for(const index of [0,1,2,0,2,3]){positions.push(...path(...corners[index]));uvs.push(...uv[index]);}
    }
    const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geom.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
    const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    group.add(new T.Mesh(geom,new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false})));
  }
  prayerRack(2.17,7.15);
  // Granite purification basin. The water sits inside a tapered hollow, below
  // a carved lip; two bamboo ladles rest across its rim.
  function basin(u,d) {
    const [x,,z]=path(u,d,0),yy=ground(x,z);
    const pr=(f,r,y)=>[u+Math.cos(f)*r,d+Math.sin(f)*r*.82,yy+y];
    const rings=[[.41,.04],[.45,.14],[.37,.19],[.44,.34],[.472,.61],[.441,.68],[.352,.68],[.342,.625],[.303,.32]];
    for(let k=0;k<32;k++) {
      const a=k*tau/32,b=(k+1)*tau/32;
      for(let j=0;j<rings.length-1;j++){
        const [r,y]=rings[j],[s,z]=rings[j+1];
        panel(pr(a,r,y),pr(b,r,y),pr(b,s,z),pr(a,s,z),j===5?'#b2b5a2':j<2?'#818d80':'#99a193','stone');
      }
      tri(path(u,d,yy+.607),path(...pr(a,.343,.607)),path(...pr(b,.343,.607)),'#5f8789','metal');
    }
    for(const s of [-1,1])beam([u+s*.22,d-.43,yy+.695],[u+s*.22,d+.43,yy+.695],.023,'#bdac79',10);
    for(const side of [-1,1]){
      const z=d+side*.125;
      beam([u-.31,z,yy+.721],[u+.37,z+.036,yy+.735],.013,'#c8b67e',8);
      beam([u-.219,z,yy+.728],[u-.219,z,yy+.823],.072,'#b99c64',16,.077);
      beam([u-.219,z,yy+.823],[u-.219,z,yy+.828],.064,'#665d44',16,.064);
    }
    beam([u-.42,d+.37,yy+.05],[u-.42,d+.37,yy+1.22],.045,'#8c8758',12);
    for(const y of [.29,.63,.97])beam([u-.42,d+.37,yy+y],[u-.42,d+.37,yy+y+.026],.05,'#aa9863',12);
    beam([u-.42,d+.40,yy+1.12],[u-.15,d+.12,yy+.90],.050,'#9c9864',12,.045);
    beam([u-.15,d+.12,yy+.895],[u-.15,d+.12,yy+.615],.010,'#a8c5bb',8,.008,'metal');
  }
  basin(-2.22,2.3);
  // Living canopy, undergrowth and loose boulders are added by the ecology layer.
  // Minimal vermilion rail along the rear terrace, visible when orbiting the hill.
  for(let k=0;k<7;k++){
    const u=-2.42+k*.8;
    pbox(u,11.68,3.31,.10,.11,.65,lacquer);pbox(u,11.68,3.65,.15,.15,.065,charcoal);
  }
  for(const y of [3.28,3.52]) pbox(-.02,11.68,y,4.96,.10,.075,red);
  for(const [kind,a] of bins) {
    const g=new T.BufferGeometry();
    if(a.indices)g.setIndex(a.indices);
    g.setAttribute('position',new T.Float32BufferAttribute(a.p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(a.n,3));
    g.setAttribute('color',new T.Float32BufferAttribute(a.c,3));
    if(a.uv.length) g.setAttribute('uv',new T.Float32BufferAttribute(a.uv,2));
    if(a.film.length) g.setAttribute('waterCatch',new T.Float32BufferAttribute(a.film,1));
    if(a.seam.length) g.setAttribute('seam',new T.Float32BufferAttribute(a.seam,1));
    const mat=material(kind);
    const m=new T.Mesh(g,mat); m.castShadow=kind!=='lamp';m.receiveShadow=kind!=='lamp';group.add(m);g.computeBoundingSphere();
  }
  // heightAt remains available to the ecological layer; release build-time arrays.
  box.dispose();for(const g of cylinders.values())g.dispose();
  bins.clear();cylinders.clear();colors.clear();surfaceFields=null;
  return group;
}
