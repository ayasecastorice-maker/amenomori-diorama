/* The street runs along the low front edge, with the shop's loading yard behind it. */
function buildStreet(h) {
  'use strict';
  let seed = 7319;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const iron = 0x42545a;
  const zinc = 0x8b9990;
  const cream = 0xd3d3b2;
  const warm = { emissive: 0xffb366, emissiveIntensity: 1.2 };
  const add = mesh => { h.add(mesh); return mesh; };
  const box = (...args) => h.box(...args);
  const cyl = (...args) => h.cyl(...args);
  const rod = (...args) => h.rod(...args);

  // Shape coordinates map onto (x, -z), and the extrusion rises in world y.
  function slab(x, z, width, depth, bottom, height, radius, color, bevel) {
    const a = width / 2 - bevel, b = depth / 2 - bevel;
    const shape = new THREE.Shape();
    shape.moveTo(-a + radius, -b);
    shape.lineTo(a - radius, -b);
    shape.quadraticCurveTo(a, -b, a, -b + radius);
    shape.lineTo(a, b - radius);
    shape.quadraticCurveTo(a, b, a - radius, b);
    shape.lineTo(-a + radius, b);
    shape.quadraticCurveTo(-a, b, -a, b - radius);
    shape.lineTo(-a, -b + radius);
    shape.quadraticCurveTo(-a, -b, -a + radius, -b);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: height - bevel * 2, bevelEnabled: bevel > 0,
      bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 5, steps: 1
    });
    geo.rotateX(-Math.PI / 2);
    const obj = new THREE.Mesh(geo, h.mat(color, { roughness: 0.74 }));
    obj.position.set(x, bottom + bevel, z);
    obj.castShadow = true;
    obj.receiveShadow = true;
    return add(obj);
  }
  slab(0, 0, 29.42, 18.45, -1.34, 0.19, 0.56, 0x203037, 0.045);
  slab(0, 0, 30, 19, -1.19, 0.90, 0.63, 0x35464b, 0.095);
  slab(0, 0, 29.98, 18.98, -0.48, 0.075, 0.63, 0x8f8e71, 0.018);
  slab(0, 0, 29.96, 18.96, -0.31, 0.31, 0.62, 0x51645b, 0.045);

  function texturedGround(x, z, w, d, y, canvas, roughness) {
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({ map: texture, roughness, metalness: 0.10 }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    return add(mesh);
  }
  function canvasTexture(w, d, density, paint) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * density); canvas.height = Math.round(d * density);
    const ctx = canvas.getContext('2d');
    paint(ctx, canvas.width, canvas.height, density);
    return canvas;
  }
  function speckle(ctx, w, d, count, opacity = .12) {
    for (let i = 0; i < count; i++) {
      ctx.fillStyle = random() < .45 ? 'rgba(212,225,212,' + opacity + ')' : 'rgba(4,17,20,' + opacity + ')';
      ctx.fillRect(random() * w, random() * d, .6 + random() * 1.35, .5 + random() * .95);
    }
  }
  function contact(ctx,x,y,rx,ry,angle,strength){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(rx,ry);
    const shade=ctx.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0,'rgba(11,17,18,'+strength+')');
    shade.addColorStop(.55,'rgba(11,17,18,'+strength*.70+')');
    shade.addColorStop(1,'rgba(11,17,18,0)');
    ctx.fillStyle=shade;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  const roadWidth = 29.72, roadDepth = 4.25, roadRear = 4.91;
  slab(0, roadRear + roadDepth / 2, roadWidth + .05, roadDepth + .06, -.012, .042, .11, 0x374c56, .008);
  const road = canvasTexture(roadWidth, roadDepth, 96, (ctx, w, d, s) => {
    const X = (x) => (x + roadWidth / 2) * s;
    const Z = (z) => (z - roadRear) * s;
    const base = ctx.createLinearGradient(0, 0, 0, d);
    base.addColorStop(0, '#3b403f'); base.addColorStop(.46, '#3e4140'); base.addColorStop(1, '#373b3c');
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, d);
    speckle(ctx, w, d, 47000, .10);
    function stripe(x,z,width,depth,color) {
      const sx=X(x),sz=Z(z),sw=width*s,sh=depth*s;
      ctx.fillStyle=color;ctx.fillRect(sx,sz,sw,sh);
      // Isolated islands of original asphalt show through the aged paint;
      // edge wear follows each marking's real-world orientation.
      ctx.save();ctx.beginPath();ctx.rect(sx,sz,sw,sh);ctx.clip();
      for(let j=0,n=Math.ceil(width*depth*78);j<n;j++){
        const u=random(),v=random(),edge=random()<.49;
        const xx=sx+(edge && sw<sh ? (j%2===0?0:sw-1) : u*sw);
        const zz=sz+(edge && sw>=sh ? (j%2===0?0:sh-1) : v*sh);
        ctx.fillStyle=j%3===0?'rgba(51,69,76,.72)':'rgba(74,94,96,.42)';
        ctx.fillRect(xx,zz,1+random()*3.9,.6+random()*1.9);
      }
      ctx.restore();
    }
    stripe(-14.54,5.12,29,.055,'#a2b0aa');
    stripe(-14.55,8.91,29.03,.055,'#a2b0aa');
    for(let x=-14; x < 14; x+=3.45) {
      if(x+1.4 < 1.4 || x > 4.7) stripe(x,7.006,1.62,.065,'#aeb9b2');
    }
    for(let z=5.04; z<8.98; z+=.61) stripe(1.94,z,2.11,.33,'#c3c9ba');
    stripe(.83,7.10,.13,1.70,'#afbbaf');
    stripe(5.0,5.24,.13,1.64,'#afbbaf');
    // Worn paint, asphalt patches and shallow pavement fissures.
    speckle(ctx, w, d, 19000, .12);
    ctx.strokeStyle = 'rgba(33,51,56,.36)'; ctx.lineWidth = 1.25;
    for(let i=0;i<13;i++){
      let x=random()*w, z=random()*d;
      ctx.beginPath(); ctx.moveTo(x,z);
      for(let k=0;k<5;k++){x+=random()*15;z+=(random()-.5)*10;ctx.lineTo(x,z);}
      ctx.stroke();
    }
    function manhole(x,z,r) {
      const cx=X(x),cy=Z(z); ctx.save(); ctx.translate(cx,cy);
      ctx.fillStyle='#313f43';ctx.beginPath();ctx.arc(0,0,r*s,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#88978e';ctx.lineWidth=1.8;ctx.stroke();
      ctx.lineWidth=1;ctx.strokeStyle='#5e6d6e';
      for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(0,0,(.35+.2*j)*r*s,0,Math.PI*2);ctx.stroke();}
      for(let k=0;k<7;k++){ctx.rotate(Math.PI*2/7);ctx.beginPath();ctx.moveTo(r*s*.38,0);ctx.lineTo(r*s*.78,0);ctx.stroke();}
      ctx.restore();
    }
    manhole(-7.5,7.85,.26); manhole(9.0,5.94,.26);
    contact(ctx,X(-10.39),Z(6.46),2.38*s,1.02*s,.108,.65);
    for(const wx of [-1.19,1.125])for(const wz of [-.65,.65]){
      const x=-10.39+wx*Math.cos(.108)-wz*Math.sin(.108);
      const z=6.46+wx*Math.sin(.108)+wz*Math.cos(.108);
      contact(ctx,X(x),Z(z),.34*s,.15*s,.108,.86);
    }
  });
  const asphalt=texturedGround(0,roadRear+roadDepth/2,roadWidth,roadDepth,.033,road,1);
  function grayscaleMap(width,height,sample){
    const bytes=new Uint8Array(width*height*4);
    for(let j=0;j<height;j++)for(let i=0;i<width;i++){
      const at=(i+j*width)*4,n=Math.min(255,Math.max(0,Math.round(sample(i,j))));
      bytes[at]=n;bytes[at+1]=n;bytes[at+2]=n;bytes[at+3]=255;
    }
    const t=new THREE.DataTexture(bytes,width,height,THREE.RGBAFormat);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.magFilter=THREE.LinearFilter;
    t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;return t;
  }
  function stoneNoise(x,z){
    let n=Math.imul(x^73856093,19349663)^Math.imul(z^83492791,15485863);
    n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296;
  }
  const aggregate=grayscaleMap(256,256,(x,z)=>{
    const grit=stoneNoise(x,z),smallStone=stoneNoise(x>>1,z>>1);
    return 104+grit*37+smallStone*24+(grit>.973?15:0);
  });
  aggregate.repeat.set(roadWidth/1.8,roadDepth/1.8);
  asphalt.material.bumpMap=aggregate;asphalt.material.bumpScale=.008;
  asphalt.material.roughnessMap=createRoadFilm(roadWidth,roadDepth,roadRear);
  asphalt.material.metalness=0;
  asphalt.material.map.anisotropy=12;
  h.wetAsphalt=asphalt;

  const walkWidth = 28.9, walkDepth = 2.32, walkZ = 3.76;
  slab(0, walkZ, walkWidth, walkDepth, .002, .158, .20, 0x788780, .024);
  const paving = canvasTexture(walkWidth - .13, walkDepth - .11, 72, (ctx,w,d,s) => {
    ctx.fillStyle='#58605c';ctx.fillRect(0,0,w,d);
    const p = .54*s;
    for(let j=0;j<Math.ceil(d/p);j++) for(let i=-1;i<Math.ceil(w/p);i++){
      const x=(i+.5*(j%2))*p;
      const value=Math.floor(109+random()*21);
      ctx.fillStyle='rgb('+value+','+(value+6)+','+(value+4)+')';
      ctx.fillRect(x+1.1,j*p+1.1,p-1.3,p-1.2);
      const edge=ctx.createLinearGradient(x,j*p,x,j*p+p*.25);
      edge.addColorStop(0,'rgba(40,46,44,.22)');edge.addColorStop(1,'rgba(40,46,44,0)');
      ctx.fillStyle=edge;ctx.fillRect(x+1.1,j*p+1.1,p-1.3,p*.25);
    }
    speckle(ctx,w,d,12000,.11);
    // Yellow raised-dot tiles mark the pedestrian crossing on the shop side.
    const start = (walkWidth/2 + 1.87)*s;
    for(let col=0;col<5;col++){
      ctx.fillStyle='#afa378';ctx.fillRect(start+col*.38*s,d-.43*s,.36*s,.35*s);
      ctx.fillStyle='#d1bd84';
      for(let y=0;y<4;y++)for(let x=0;x<4;x++){
        ctx.beginPath();ctx.arc(start+(col*.38+x*.076+.055)*s,d-(.37-y*.078)*s,.017*s,0,Math.PI*2);ctx.fill();
      }
    }
    for(const [x,z,rx,rz] of [[-8.02,3.22,.81,.45],[-8.91,3.12,.65,.39],[-7.91,3.87,.53,.32],[-3.56,3.13,.74,.47]]){
      contact(ctx,w/2+x*s,d/2+(z-walkZ)*s,rx*s,rz*s,0,.66);
    }
  });
  const pavement=texturedGround(0,walkZ,walkWidth-.13,walkDepth-.11,.1615,paving,1);
  const pavingGrit=aggregate.clone();pavingGrit.repeat.set(walkWidth/1.55,walkDepth/1.55);
  pavingGrit.needsUpdate=true;pavement.material.bumpMap=pavingGrit;pavement.material.bumpScale=.005;
  pavement.material.metalness=0;
  pavement.material.roughnessMap=grayscaleMap(1024,96,(i,j)=>{
    const x=i/1024*walkWidth,z=j/96*walkDepth;
    const rain=.5+.5*Math.sin(x*1.28+Math.sin(x*3.44+z*4.8)+z*3.66);
    return 115+rain*47+stoneNoise(i,j)*16-29*Math.exp(-z*z/.16);
  });
  // Cast domes taper at the tips, so their wet edges remain distinct in a low view.
  const studProfile=[[.0185,0],[.0166,.0048],[.0133,.0079],[0,.0085]];
  const stud=new THREE.LatheGeometry(studProfile.map(([r,y])=>new THREE.Vector2(r,y)),14);
  const studs=new THREE.InstancedMesh(stud,h.mat(0xac995a,{roughness:.51,metalness:.03}),80);
  const studPose=new THREE.Matrix4();
  for(let col=0,idx=0;col<5;col++)for(let row=0;row<4;row++)for(let k=0;k<4;k++){
    const sx=(walkWidth/2+1.87+col*.38+k*.076+.055)*72;
    const sz=(.37-row*.078)*72;
    studPose.makeTranslation((sx/paving.width-.5)*(walkWidth-.13),.162,
      walkZ+(.5-sz/paving.height)*(walkDepth-.11));
    studs.setMatrixAt(idx++,studPose);
  }
  add(studs);

  // Install drain grate geometry along the narrow gutter by the kerb.
  const grateSlats=[];
  // Both ends meet the cast frame. Sweep just the exposed faces of the crown.
  const crown=[[-.0085,-.011],[-.0085,.007],[-.0071,.0108],[-.004,.0124],
    [0,.013],[.004,.0124],[.0071,.0108],[.0085,.007],[.0085,-.011]];
  const barPositions=[],barIndices=[];
  crown.forEach(([x,y],i)=>{
    barPositions.push(x,y,0,x,y,.156);
    if(i){const k=(i-1)*2;barIndices.push(k,k+1,k+2,k+2,k+1,k+3);}
  });
  const grateBar=new THREE.BufferGeometry();grateBar.setAttribute('position',new THREE.Float32BufferAttribute(barPositions,3));
  grateBar.setIndex(barIndices);grateBar.computeVertexNormals();
  [-12.4,-6.8,-1.1,5.8,11.4].forEach(x=>{
    box(x,.037,5.017,.72,.006,.198,0x243739);
    for(const side of [-1,1])box(x+side*.355,.053,5.017,.020,.034,.199,iron);
    for(const zz of [4.927,5.107])box(x,.053,zz,.72,.034,.019,iron);
    for(let i=0;i<13;i++)grateSlats.push([x-.31+i*.052,.058,4.939]);
    box(x,.046,5.016,.68,.014,.018,0x364d4c);
    // Recess in the vertical curb face is set behind the lip of the grate.
    box(x,.110,4.918,.56,.060,.018,0x2f4343);
    for(const xx of [x-.25,x,x+.25])box(xx,.108,4.929,.022,.060,.020,zinc);
  });
  const bars=new THREE.InstancedMesh(grateBar,h.mat(0x626c6d,{metalness:.62,roughness:.32}),grateSlats.length);
  grateSlats.forEach((p,i)=>bars.setMatrixAt(i,new THREE.Matrix4().makeTranslation(...p)));
  add(bars);
  const granite=[0x939e91,0x89968c,0x8d9b92,0x97a293];
  for(let i=0;i<34;i++){
    const xx=-14.12+i*.854,underDrain=[-12.4,-6.8,-1.1,5.8,11.4].some(g=>Math.abs(g-xx)<.61);
    box(xx,.155,4.823,.837,.034,.162,granite[i%4]);
    if(!underDrain)box(xx,.104,4.902,.835,.097,.027,granite[(i+1)%4]);
  }
  const ironPores=aggregate.clone();ironPores.repeat.set(3.7,3.7);ironPores.needsUpdate=true;
  const castIron=h.mat(0x45504e,{metalness:.65,roughness:.50,bumpMap:ironPores,bumpScale:.0015});
  const wornIron=h.mat(0x737b70,{metalness:.73,roughness:.32});
  // Elliptical key slots pass through the lid. Their cut edges catch the light
  // independently from the dark gasket, centre emblem and raised traction pattern.
  const lidRadius=.262,disc=new THREE.Shape();disc.absarc(0,0,lidRadius,0,Math.PI*2);
  for(const sign of [-1,1]){
    const cut=new THREE.Path();cut.absellipse(sign*lidRadius*.63,0,.023,.0075,0,Math.PI*2,true,.25*sign);
    disc.holes.push(cut);
  }
  const lid=new THREE.ExtrudeGeometry(disc,{depth:.008,bevelEnabled:true,bevelSize:.0017,
    bevelThickness:.0016,bevelSegments:3,curveSegments:24});
  lid.rotateX(-Math.PI/2);
  const stampPositions=[],stampIndices=[];
  for(const [size,y] of [[1,0],[.89,.00105],[.68,.00168]]){
    for(const [x,z] of [[-.009,0],[-.0017,.004],[.0017,.004],[.009,0],[.0017,-.004],[-.0017,-.004]])stampPositions.push(x*size,y,z*size);
  }
  for(let row=0;row<2;row++)for(let i=0;i<6;i++){
    const a=row*6+i,b=row*6+(i+1)%6;stampIndices.push(a,b,b+6,a,b+6,a+6);
  }
  for(let i=1;i<5;i++)stampIndices.push(12,12+i,13+i);
  const lug=new THREE.BufferGeometry();lug.setAttribute('position',new THREE.Float32BufferAttribute(stampPositions,3));
  lug.setIndex(stampIndices);lug.computeVertexNormals();
  const tooling=[];
  function castCover(x,z,r){
    cyl(x,.038,z,r*1.10,r*1.10,.010,0x34423f,80);
    const casting=new THREE.Mesh(lid,castIron);casting.position.set(x,.045,z);add(casting);
    const over=(geom,material)=>{
      const mesh=new THREE.Mesh(geom,material);mesh.rotation.x=-Math.PI/2;mesh.position.set(x,.055,z);add(mesh);return mesh;
    };
    for(const f of [.22,.78,.96,1.055]){
      over(new THREE.TorusGeometry(r*f,f>1?.0041:.0026,7,80),wornIron);
    }
    for(const [count,band,offset] of [[44,.858,0],[46,.911,.5],[18,.335,.5]]){
      for(let j=0;j<count;j++){
        const a=(j+offset)*2*Math.PI/count,o=new THREE.Object3D();
        o.position.set(x+Math.cos(a)*r*band,.0547,z+Math.sin(a)*r*band);
        o.rotation.y=-a+(band>.90?-.58:.58);
        o.updateMatrix();tooling.push(o.matrix);
      }
    }
    // Relief of three cedar needles in the center of the municipal cover.
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      const P=(len,delta)=>[x+Math.cos(a+delta)*r*len,.056,z+Math.sin(a+delta)*r*len];
      rod(P(.23,0),P(.71,0),.0045,wornIron,6);
      for(const side of [-1,1]){
        rod(P(.44,0),P(.60,side*.21),.004,wornIron,6);
        rod(P(.56,0),P(.68,side*.17),.004,wornIron,6);
      }
    }
  }
  castCover(-7.5,7.85,lidRadius);castCover(9.0,5.94,lidRadius);
  const embossing=new THREE.InstancedMesh(lug,wornIron,tooling.length);
  tooling.forEach((m,i)=>embossing.setMatrixAt(i,m));add(embossing);
  // Folded leaves accumulate along the gutter at the woodland edge.
  const leaves=new THREE.BufferGeometry();
  leaves.setAttribute('position',new THREE.Float32BufferAttribute([0,.007,-.095,-.034,.005,-.027,0,.016,0,.038,.005,-.016,.017,.005,.073,0,.001,.091,-.026,.005,.036],3));
  leaves.setIndex([0,1,2,0,2,3,3,2,4,4,2,5,5,2,6,6,2,1]);leaves.computeVertexNormals();
  const leafMats=[0x996440,0xa27843,0x735d41,0x827349].map(color=>h.mat(color,{side:THREE.DoubleSide,roughness:.64}));
  for(let i=0;i<33;i++){
    const obj=new THREE.Mesh(leaves,leafMats[i%4]),s=.54+random()*.47;
    obj.rotation.y=random()*Math.PI*2;obj.scale.setScalar(s);
    const xx=i<22?4.7+random()*8.7:-12+random()*13;
    obj.position.set(xx,.040,5.0+Math.pow(random(),2)*.46);add(obj);
  }

  // The rear maintenance yard gives the model a complete second face.
  const yard = canvasTexture(12.35,5.15,46,(ctx,w,d,s)=>{
    ctx.fillStyle='#6e7b74';ctx.fillRect(0,0,w,d);
    speckle(ctx,w,d,24000,.27);
    ctx.strokeStyle='rgba(203,204,181,.58)';ctx.lineWidth=.035*s;
    for(let i=0;i<3;i++) {
      ctx.beginPath();ctx.moveTo((3.1+i*2.3)*s,.32*s);ctx.lineTo((3.1+i*2.3)*s,3.13*s);ctx.stroke();
    }
  });
  texturedGround(-7.51,-6.51,12.35,5.15,.018,yard,.89);
  slab(-13.20,-.28,2.65,8.56,.004,.058,.17,0x79847d,.01);
  // Concrete wall and wire mesh at the perimeter.
  box(-7.76,.24,-8.95,12.17,.48,.16,0x788784);
  box(-7.76,.49,-8.95,12.20,.07,.21,0x9aa59b);
  for(let i=0;i<8;i++) cyl(-13.76+i*1.72,.96,-8.95,.034,.039,1.2,zinc,8);
  rod([-13.76,1.49,-8.95],[-1.72,1.49,-8.95],.026,zinc);
  rod([-13.76,.64,-8.95],[-1.72,.64,-8.95],.024,zinc);
  const fenceCanvas=canvasTexture(3.2,.83,88,(ctx,w,d,s)=>{
    ctx.strokeStyle='rgba(133,152,143,.86)';ctx.lineWidth=1.1;
    for(let i=-d;i<w+d;i+=.20*s) {
      ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+d,d);ctx.moveTo(i,0);ctx.lineTo(i-d,d);ctx.stroke();
    }
  });
  const lattice=new THREE.CanvasTexture(fenceCanvas);
  lattice.wrapS=THREE.RepeatWrapping; lattice.repeat.x=12.04/3.2;
  const fence = new THREE.Mesh(new THREE.PlaneGeometry(12.04,.82),
    new THREE.MeshStandardMaterial({map:lattice,transparent:true,depthWrite:false,alphaTest:.09,side:THREE.DoubleSide,roughness:1}));
  fence.position.set(-7.74,1.06,-8.95);add(fence);

  function keiTruck(x,z) {
    const white=0xc1d4cd, body=0x9bb8b0, trim=0x647e81, glass=0x42606a;
    const b=(dx,y,dz,w,ht,d,col,opts)=>box(x+dx,y,z+dz,w,ht,d,col,opts);
    b(0,.36,0,3.05,.15,1.22,0x37484b);
    for(const dx of [-.94,.97])for(const dz of [-.62,.62]) {
      const w=cyl(x+dx,.28,z+dz,.255,.255,.15,0x29373a,14);w.rotation.x=Math.PI/2;
      const cap=cyl(x+dx,.28,z+dz+Math.sign(dz)*.068,.132,.132,.035,0x91a6a2,12);cap.rotation.x=Math.PI/2;
    }
    b(-.64,.57,0,1.82,.16,1.29,body);
    b(-1.49,.78,0,.09,.38,1.30,white);
    for(const side of [-1,1]){
      b(-.61,.78,.608*side,1.74,.39,.09,white);
      b(-.61,.97,.612*side,1.77,.045,.105,trim);
      for(const xx of [-1.37,-.69,.10]) b(xx,.76,.664*side,.048,.27,.022,0x8ba69d);
    }
    b(.91,.61,0,1.25,.53,1.34,white);
    b(.88,1.11,0,.98,.57,1.16,glass);
    b(.87,1.43,0,1.08,.105,1.34,white);
    for(const side of [-1,1]) {
      for(const xx of [.40,1.33]) b(xx,1.12,.574*side,.065,.58,.08,white);
      b(.48,1.1,.607*side,.048,.51,.046,trim);
      b(.58,.80,.680*side,.16,.038,.026,trim);
      b(1.14,1.04,.75*side,.15,.115,.09,iron);
    }
    b(1.49,.72,0,.10,.07,.45,iron);
    for(const side of [-1,1]) b(1.506,.76,.43*side,.074,.14,.22,0xdccf9c);
    b(1.53,.42,0,.09,.12,1.26,trim);
    b(1.58,.47,0,.01,.105,.23,0xd7bb68);
    b(-1.53,.48,0,.08,.13,1.23,trim);
    b(-.67,.72,-.14,.70,.25,.60,0x8e8067);
    b(-.66,.85,-.15,.072,.012,.60,0xbaa97d);
  }
  keiTruck(-7.2,-6.3);

  function cable(start,end,sag,radius,color=0x33434a) {
    const a=new THREE.Vector3(...start), b=new THREE.Vector3(...end);
    const mid=a.clone().lerp(b,.50);mid.y-=sag*2;
    const curve=new THREE.QuadraticBezierCurve3(a,mid,b);
    add(new THREE.Mesh(new THREE.TubeGeometry(curve,19,radius,5,false),h.mat(color)));
  }
  function utilityPole(x,z,height) {
    cyl(x,height/2,z,.115,.16,height,0x7a8580,12);
    for(const y of [.80,1.20,1.60]) {
      cyl(x,y,z,.154,.154,.19,0xb5a169,12);
      cyl(x,y+.11,z,.157,.157,.068,0x464d49,12);
    }
    box(x,height-.38,z,1.25,.105,.105,iron);
    for(const dx of [-.43,0,.43]){
      const xx=x+dx,porcelain=h.mat(0xdadbc4,{roughness:.24,metalness:.08});
      cyl(xx,height-.37,z,.027,.032,.18,zinc,12);
      cyl(xx,height-.265,z,.043,.052,.18,porcelain,16);
      for(let n=0;n<3;n++){
        cyl(xx,height-.30+n*.054,z,.052,.092-n*.009,.032,porcelain,16);
        cyl(xx,height-.32+n*.054,z,.088-n*.008,.061,.012,porcelain,16);
      }
      cyl(xx,height-.149,z,.036,.045,.052,porcelain,14);
      cyl(xx,height-.123,z,.039,.039,.014,iron,12);
    }
    for(const y of [height-.97,height-1.86])cyl(x,y,z,.136,.136,.075,iron,10);
    for(const dx of [-.48,.48])rod([x,height-.79,z],[x+dx,height-.425,z],.020,zinc,10);
    for(let k=0;k<5;k++){
      const side=k%2===0?-1:1,yy=height-2.05-k*.36;
      rod([x+side*.1,yy,z],[x+side*.27,yy+.018,z],.016,zinc,10);
      rod([x+side*.27,yy+.018,z],[x+side*.27,yy+.073,z],.015,zinc,10);
    }
  }
  utilityPole(-13.35,3.52,7.30);
  utilityPole(-13.44,-7.22,6.93);
  utilityPole(13.42,-6.98,7.68);
  for(const dx of [-.43,0,.43]){
    cable([-13.35+dx,7.16,3.52],[-13.44+dx,6.79,-7.22],.31,.014);
    cable([-13.44+dx,6.79,-7.22],[13.42+dx,7.54,-6.98],.93,.016);
  }
  cable([-13.35,5.7,3.52],[-11.8,3.50,.49],.32,.018);
  cyl(-13.12,5.46,3.52,.21,.20,.68,0x788b8d,12);
  cyl(-13.12,5.81,3.52,.231,.23,.046,zinc,12);
  for(const y of [5.28,5.42,5.55])cyl(-13.12,y,3.52,.215,.215,.035,zinc,12);
  for(const zz of [3.44,3.60]){
    cyl(-13.11,5.90,zz,.040,.055,.14,cream,12);
    cable([-13.11,5.96,zz],[-13.71,6.91,zz],.13,.012);
  }
  function lamp(x,z,height,dx) {
    cyl(x,height/2,z,.065,.105,height,iron,12);
    cyl(x,.25,z,.15,.18,.50,0x708180,12);
    rod([x,height-.44,z],[x+dx*.62,height+.09,z+.48],.065,iron);
    rod([x+dx*.62,height+.09,z+.48],[x+dx,height+.09,z+.79],.060,iron);
    box(x+dx,height+.055,z+.83,.35,.11,.63,0x5c6d6e);
    box(x+dx,height-.016,z+.83,.28,.056,.51,0xffdaa1,warm);
  }
  lamp(11.62,4.08,4.48,-.52);
  // Two slim protective rails guard the verge at the foot of the hillside.
  function vergeRail(x1,x2,z) {
    for(const x of [x1,x2]){
      cyl(x,.55,z,.045,.045,.74,0xaaaca1,10);
      cyl(x,.90,z,.052,.052,.055,0xc1c5ad,10);
    }
    rod([x1,.86,z],[x2,.86,z],.045,0xb9bfaf);
    rod([x1,.48,z],[x2,.48,z],.032,0x93a297);
  }
  vergeRail(6.9,9.00,4.58); vergeRail(12.0,13.95,4.58);
  // A small local bus stop: round green-edged sign over an enamel timetable.
  cyl(-.54,1.36,4.18,.044,.052,2.48,iron,10);
  const stopFace = canvasTexture(1,1,512,(ctx,w,d)=>{
    ctx.fillStyle='#275c55';ctx.beginPath();ctx.arc(w/2,d/2,w*.493,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#ebe2c5';ctx.beginPath();ctx.arc(w/2,d/2,w*.43,0,Math.PI*2);ctx.fill();
    ctx.textAlign='center';ctx.fillStyle='#29625a';ctx.font='bold 31px "Yu Gothic","Microsoft YaHei",sans-serif';ctx.fillText('山 里 交 通',w/2,153);
    ctx.font='bold 100px "Yu Gothic","Microsoft YaHei",sans-serif';ctx.fillText('雨ノ森',w/2,275);
    ctx.font='bold 28px sans-serif';ctx.fillText('AMENOMORI',w/2,325);
    ctx.fillRect(w*.34,351,w*.32,4);ctx.font='bold 24px sans-serif';ctx.fillText('BUS STOP',w/2,390);
  });
  const signTexture = new THREE.CanvasTexture(stopFace);signTexture.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Mesh(new THREE.CircleGeometry(.47,40),
    new THREE.MeshStandardMaterial({map:signTexture,transparent:true,alphaTest:.15,side:THREE.DoubleSide,roughness:.72}));
  const disk=cyl(-.54,2.44,4.18,.47,.47,.048,0x477168,48);disk.rotation.x=Math.PI/2;
  sign.position.set(-.54,2.44,4.209);add(sign);
  const rear=sign.clone();rear.rotation.y=Math.PI;rear.position.z=4.151;add(rear);
  box(-.54,1.38,4.18,.624,.863,.092,0x385b52);
  box(-.54,1.38,4.232,.590,.824,.017,0xc5cbba);
  const timetable=canvasTexture(.64,.88,1280,(ctx,w,d)=>{
    const font='"Yu Gothic","Hiragino Kaku Gothic ProN","Microsoft YaHei",sans-serif';
    ctx.fillStyle='#f9f0d8';ctx.fillRect(0,0,w,d);ctx.fillStyle='#34655b';ctx.fillRect(0,0,w,139);
    ctx.fillStyle='#fff0cf';ctx.font='bold 67px '+font;ctx.fillText('雨ノ森　時刻表',31,87);
    ctx.font='bold 20px sans-serif';ctx.fillText('AMENOMORI  /  LOCAL BUS TIMETABLE',35,119);
    ctx.fillStyle='#ac663d';ctx.fillRect(32,176,90,50);ctx.fillStyle='#ffedce';ctx.font='bold 31px sans-serif';ctx.fillText('02',57,211);
    ctx.fillStyle='#3a5149';ctx.font='bold 45px '+font;ctx.fillText('山里駅 ゆき',148,217);
    ctx.font='25px '+font;ctx.fillText('雨ノ森  •  神社口  •  山里駅前',35,271);
    ctx.fillStyle='#cfc7aa';ctx.fillRect(34,305,w-68,3);
    const cols=[37,144,460];const left=32,right=w-32;
    ctx.fillStyle='#789080';ctx.fillRect(left,327,right-left,48);
    ctx.fillStyle='#fff3da';ctx.font='bold 27px '+font;
    ['時','平日','土曜・休日'].forEach((v,i)=>ctx.fillText(v,cols[i]+10,360));
    const wk=['08　42','05　27　53','10　39','12　46','18　47','17　48','16　48','15　47','18　51','14　45','06　38','08　44','12　46'];
    const we=['24','10　49','21　55','23','08　43','18　53','14　48','18　53','12　49','15　47','20','09　45','23'];
    for(let k=0;k<wk.length;k++){
      const y=376+k*48;
      ctx.fillStyle=k%2===0?'#efe7d0':'#f8f1db';ctx.fillRect(left,y,right-left,48);
      ctx.fillStyle='#344e48';ctx.font='bold 29px sans-serif';ctx.fillText(String(6+k).padStart(2,'0'),cols[0]+11,y+34);
      ctx.font='29px sans-serif';ctx.fillText(wk[k],cols[1]+8,y+34);ctx.fillText(we[k],cols[2]+8,y+34);
    }
    ctx.fillStyle='#869588';ctx.fillRect(115,376,2,624);ctx.fillRect(424,376,2,624);
    ctx.fillStyle='#7e624e';ctx.font='23px '+font;ctx.fillText('天候により遅れる場合があります。',34,1050);
    ctx.fillStyle='#467469';ctx.fillRect(32,1081,w-64,4);
  });
  const scheduleMap=new THREE.CanvasTexture(timetable);scheduleMap.colorSpace=THREE.SRGBColorSpace;scheduleMap.anisotropy=8;
  const schedule=new THREE.Mesh(new THREE.PlaneGeometry(.550,.779),new THREE.MeshStandardMaterial({map:scheduleMap,roughness:.50,emissive:0xffffff,emissiveMap:scheduleMap,emissiveIntensity:.075}));
  schedule.position.set(-.54,1.38,4.243);add(schedule);
  box(-.54,1.80,4.20,.644,.034,.125,0x93a397);
  for(const xx of [-.825,-.255])for(const yy of [.982,1.78]){
    const rivet=cyl(xx,yy,4.247,.010,.010,.007,zinc,10);rivet.rotation.x=Math.PI/2;
  }
  cyl(-.54,.207,4.18,.17,.20,.090,0x78857c,18);
}
