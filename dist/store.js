/* Original model of a small mountain-road shop. All imagery is drawn locally. */
function buildStore(h) {
  const { box, rod, cyl } = h;
  const ink = 0x273c3f, zinc = 0x647975, cream = 0xd8c49a;
  const jade = 0x285e58, trim = 0x57877b, apricot = 0xf2a553;
  const interior = { roughness: 0.77 };
  const warm = { emissive: 0xffbb72, emissiveIntensity: 0.56, roughness: 0.6 };
  const jp = '"Yu Gothic","Hiragino Kaku Gothic ProN","Microsoft YaHei",sans-serif';
  const add = mesh => { h.add(mesh); return mesh; };

  function paint(w, ht, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = ht;
    draw(canvas.getContext('2d'), w, ht);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  }
  function panel(x, y, z, width, height, map, angle = 0, glow = 0.18) {
    const material = new THREE.MeshStandardMaterial({
      map, roughness: 0.76, metalness: 0.02,
      emissive: 0xffffff, emissiveMap: map, emissiveIntensity: glow
    });
    const surface = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    surface.position.set(x, y, z);
    surface.rotation.y = angle;
    add(surface);
    return surface;
  }
  function logo(c, x, y, radius, shade) {
    c.save(); c.translate(x,y); c.scale(radius,radius);
    c.strokeStyle = shade; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 0.085;
    c.beginPath(); c.arc(0,0,0.92,0,Math.PI*2); c.stroke();
    for (const shift of [-0.37, 0.2]) {
      c.beginPath(); c.moveTo(shift-0.30,0.21); c.lineTo(shift,-0.39);
      c.lineTo(shift+0.30,0.21); c.stroke();
      c.beginPath(); c.moveTo(shift,-0.15); c.lineTo(shift,0.47); c.stroke();
    }
    c.restore();
  }
  // Tubes sit behind aged acrylic. The print blocks the light, while the edges
  // of the diffuser and the narrow joints between panels fall into shadow.
  function diffuser(c,w,ht,panels) {
    const edge=c.createLinearGradient(0,0,0,ht);
    edge.addColorStop(0,'rgba(33,41,37,.32)');
    edge.addColorStop(.08,'rgba(58,53,38,.12)');
    edge.addColorStop(.35,'rgba(254,247,215,.07)');
    edge.addColorStop(.70,'rgba(255,248,225,.10)');
    edge.addColorStop(1,'rgba(48,49,40,.29)');
    c.fillStyle=edge;c.fillRect(0,0,w,ht);
    for(let i=0;i<panels;i++){
      const left=i*w/panels,width=w/panels;
      const falloff=c.createLinearGradient(left,0,left+width,0);
      falloff.addColorStop(0,'rgba(46,46,41,.15)');
      falloff.addColorStop(.09,'rgba(76,68,53,.045)');
      falloff.addColorStop(.49,'rgba(255,250,225,.06)');
      falloff.addColorStop(.89,'rgba(83,72,54,.03)');
      falloff.addColorStop(1,'rgba(44,46,43,.13)');
      c.fillStyle=falloff;c.fillRect(left,0,width,ht);
      if(i){c.fillStyle='rgba(44,46,41,.38)';c.fillRect(left,0,1,ht);}
    }
  }
  const sign = paint(1536,180,(c,w,ht) => {
    c.fillStyle = '#eee4c6'; c.fillRect(0,0,w,ht);
    c.fillStyle = '#287269'; c.fillRect(0,0,235,ht);
    logo(c,117,90,67,'#f8e9c4');
    c.fillStyle = '#254f4c'; c.textBaseline = 'middle'; c.font = '700 110px '+jp;
    c.fillText('雨 ノ 森 商 店',282,87,950);
    c.fillStyle = '#376e64'; c.fillRect(1288,26,2,128);
    c.font = 'bold 49px sans-serif'; c.fillText('24 H',1330,73);
    c.font = 'bold 22px sans-serif'; c.fillText('OPEN',1352,118);
    c.fillStyle = '#d99750'; c.fillRect(0,ht-9,w,9);
    diffuser(c,w,ht,4);
  });
  const poleSign = paint(384,440,(c,w,ht) => {
    c.fillStyle = '#f2deb2'; c.fillRect(0,0,w,ht); c.fillStyle = '#347268'; c.fillRect(0,0,w,260);
    logo(c,w/2,133,99,'#f9e8bb');
    c.textAlign='center'; c.textBaseline='middle'; c.fillStyle='#285e57';
    c.font='bold 62px '+jp;c.fillText('雨ノ森',w/2,310);
    c.font='bold 28px sans-serif';c.fillText('OPEN 24 H',w/2,381);
    c.fillStyle='#de9753';c.fillRect(0,419,w,11);
    diffuser(c,w,ht,1);
  });
  function poster(bg,fg,title,sub,motif) {
    return paint(220,280,(c,w,ht) => {
      c.fillStyle=bg;c.fillRect(0,0,w,ht);
      c.fillStyle=fg;c.fillRect(15,15,w-30,3);c.font='bold 30px '+jp;
      c.textAlign='center';c.fillText(title,w/2,60);
      if(motif==='rice') {
        for(const [dx,dy] of [[-29,3],[28,17]]) {
          c.fillStyle='#faf0cf';c.beginPath();c.moveTo(110+dx,83+dy);
          c.quadraticCurveTo(116+dx,77+dy,120+dx,85+dy);c.lineTo(151+dx,155+dy);
          c.quadraticCurveTo(151+dx,163+dy,143+dx,164+dy);c.lineTo(73+dx,164+dy);
          c.quadraticCurveTo(66+dx,161+dy,71+dx,153+dy);c.closePath();c.fill();
          c.fillStyle='#374a3b';c.fillRect(94+dx,142+dy,26,24);
        }
      } else {
        c.fillStyle='#fbdf96';c.beginPath();c.arc(111,126,46,0,Math.PI*2);c.fill();
        c.fillStyle='#547c55';c.beginPath();c.ellipse(127,77,19,7,-0.47,0,Math.PI*2);c.fill();
      }
      c.fillStyle=fg;c.font='bold 22px '+jp;c.fillText(sub,w/2,219);
      for(let i=0;i<3;i++)c.fillRect(47+i*42,237,32,4);
    });
  }
  const riceAd=poster('#bc684f','#fff0cb','おにぎり','手づくり','rice');
  const teaAd=poster('#5c8871','#faf0c9','山のゆず','季節限定','fruit');

  // Slab, tiled knee wall and visible interior shell.
  box(-7.5,0.245,-0.6,9.1,0.17,6.5,0x71817b);
  box(-7.5,0.365,-0.59,8.98,0.12,6.37,0x99998c,interior);
  const floorTile=paint(1024,1024,(c,w,ht)=>{
    c.fillStyle='#86867d';c.fillRect(0,0,w,ht);
    let seed=4231;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let y=0;y<4;y++)for(let x=0;x<4;x++){
      const tone=Math.floor(random()*10);
      c.fillStyle='rgb('+(180+tone)+','+(180+tone)+','+(166+tone)+')';c.fillRect(x*256+1,y*256+1,253,253);
    }
    for(let i=0;i<12000;i++){
      c.fillStyle=random()>.5?'rgba(246,242,216,.28)':'rgba(83,83,72,.15)';
      c.fillRect(random()*w,random()*ht,random()*1.8+.6,random()*1.6+.5);
    }
  });
  floorTile.wrapS=floorTile.wrapT=THREE.RepeatWrapping;floorTile.repeat.set(4.5,3.2);
  const floorSurface=panel(-7.5,.426,-.59,8.98,6.37,floorTile,0,0);
  floorSurface.rotation.x=-Math.PI/2;floorSurface.material.roughness=.38;
  box(-7.5,1.84,-3.74,9.00,2.94,0.13,0x829a8c);
  box(-11.94,1.84,-0.60,0.13,2.96,6.28,0x8c9d8c);
  box(-3.06,1.84,-2.08,0.14,2.96,3.34,0x8b9d92);
  box(-3.06,0.68,1.05,0.14,0.64,3.07,0x628276);
  box(-3.06,2.98,1.05,0.14,0.43,3.07,0x6b8b80);
  box(-7.5,3.09,-0.59,8.96,0.19,6.34,0xbfbeb2,interior);
  for(let x=-11.15;x<-3.1;x+=1.2)box(x,2.991,-.59,.014,.014,6.20,0x9da099);
  for(let z=-3.13;z<2.54;z+=.60)box(-7.50,2.991,z,8.86,.014,.012,0xa5a69c);
  box(-9.73,0.62,2.56,4.45,0.52,0.14,0x55786c);
  box(-4.33,0.62,2.56,2.52,0.52,0.14,0x55786c);
  box(-7.5,2.94,2.56,9.02,0.31,0.16,jade);

  // Corrugated roof and continuous parapet, with drainage details.
  box(-7.50,3.28,-0.59,9.30,0.24,6.56,ink);
  box(-7.50,3.43,-0.59,9.20,0.10,6.49,0x657b77);
  function roofFinish(){
    const w=1024,ht=1024,color=new Uint8Array(w*ht*4),rough=new Uint8Array(w*ht*4);
    const noise=new Float32Array(128*128);let seed=69231;
    function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
    for(let i=0;i<noise.length;i++)noise[i]=random();
    function sample(x,y){
      const u=Math.floor(x),v=Math.floor(y);
      const a=x-u,b=y-v,ax=a*a*(3-2*a),by=b*b*(3-2*b);
      const p=noise[(u&127)+128*(v&127)],q=noise[((u+1)&127)+128*(v&127)];
      const r=noise[(u&127)+128*((v+1)&127)],s=noise[((u+1)&127)+128*((v+1)&127)];
      return (p+(q-p)*ax)*(1-by)+(r+(s-r)*ax)*by;
    }
    for(let y=0;y<ht;y++){
      const z=2.595-y*6.39/ht;
      for(let x=0;x<w;x++){
        const worldX=-12.06+x*9.12/w;
        const strip=(worldX+11.92)/.415;
        const seamDistance=Math.abs(strip-Math.round(strip))*.415;
        const seamSoil=Math.exp(-seamDistance*42);
        const variation=noise[(Math.floor(strip)+128)&127];
        const weather=sample(x*.013,y*.010),runoff=sample(x*.168+27,y*.0043);
        const fleck=5.1*(random()-.5);
        const tone=12*variation+19*weather+9*runoff-34*seamSoil+fleck;
        const boltDist=Math.min(Math.abs(z+3.51),Math.abs(z+.55),Math.abs(z-2.23));
        const oxide=seamSoil*Math.max(0,1-boltDist/.16)*(.6+.4*variation);
        const i=4*(y*w+x);
        color[i]=85+tone+oxide*24;color[i+1]=103+tone+oxide*2;color[i+2]=99+tone-oxide*11;
        color[i+3]=255;
        const gloss=53+weather*54+runoff*46+oxide*48+seamSoil*19+fleck;
        rough[i]=rough[i+1]=rough[i+2]=gloss;rough[i+3]=255;
      }
    }
    function map(bytes){
      const t=new THREE.DataTexture(bytes,w,ht);t.generateMipmaps=true;t.magFilter=THREE.LinearFilter;
      t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=8;t.needsUpdate=true;return t;
    }
    const albedo=map(color);albedo.colorSpace=THREE.SRGBColorSpace;return {albedo,roughness:map(rough)};
  }
  const roofSkin=roofFinish();
  const roof=panel(-7.50,3.485,-0.60,9.12,6.39,roofSkin.albedo,0,0);
  roof.rotation.x=-Math.PI/2;roof.material.metalness=.46;roof.material.roughness=1;roof.material.roughnessMap=roofSkin.roughness;
  for(const x of [-12.08,-2.92])box(x,3.55,-0.59,0.10,0.15,6.6,zinc);
  box(-7.5,3.55,-3.84,9.23,0.15,0.10,zinc);
  box(-7.5,3.55,2.63,9.23,0.15,0.10,zinc);
  for(const x of [-11.96,-3.01]){
    cyl(x,1.74,-3.86,0.065,0.065,2.99,0x536965);
    rod([x,0.27,-3.86],[x,0.21,-3.99],0.065,ink);
  }
  const grille=paint(256,128,(c,w,ht)=>{
    c.fillStyle='#7b8981';c.fillRect(0,0,w,ht);
    c.fillStyle='#3f5654';
    for(let i=9;i<ht-5;i+=10)c.fillRect(8,i,w-16,4);
    c.fillRect(123,4,7,ht-8);
  });
  function cooler(x,z,s){
    box(x,3.55,z,1.64*s,0.12,1.18*s,ink);
    box(x,3.81,z,1.51*s,0.49,1.05*s,0xb1b6a3);
    panel(x,3.82,z+0.53*s,1.32*s,0.32,grille,0,0);
    const fan=paint(144,144,(c,w,ht)=>{
      c.fillStyle='#bcc1ac';c.fillRect(0,0,w,ht);
      c.save();c.translate(72,72);c.fillStyle='#576c63';
      c.beginPath();c.arc(0,0,62,0,2*Math.PI);c.fill();
      c.strokeStyle='#9cae9a';c.lineWidth=2;
      for(let r=10;r<62;r+=8){c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.stroke();}
      for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.beginPath();c.moveTo(0,0);c.lineTo(60,0);c.stroke();}
      c.restore();
    });
    const top=panel(x,4.06,z,0.93*s,0.93*s,fan,0,0);top.rotation.x=-Math.PI/2;
  }
  cooler(-9.35,-2.35,1.07);cooler(-7.63,-2.35,0.84);
  rod([-10.12,3.54,-2.34],[-11.38,3.54,-2.34],0.05,zinc);
  rod([-11.38,3.54,-2.34],[-11.38,3.54,-3.82],0.05,zinc);
  cyl(-4.24,3.70,-2.94,0.13,0.13,0.44,0x647977);
  cyl(-4.24,3.94,-2.94,0.22,0.22,0.065,ink);

  // Window frames, luminous lintel and shallow canopy.
  for(const x of [-11.94,-10.34,-8.90,-7.53,-6.50,-5.58,-4.28,-3.06]) {
    box(x,1.79,2.62,0.063,2.82,0.091,ink);
  }
  for(const [x,w] of [[-9.73,4.43],[-4.33,2.48]]) {
    box(x,0.91,2.64,w,0.075,0.14,0x95ad91);
    box(x,2.36,2.64,w,0.045,0.09,zinc);
  }
  for(const z of [-0.43,0.55,1.57,2.56])box(-3.02,1.87,z,0.093,1.89,0.063,ink);
  box(-3.02,0.99,1.05,0.10,0.065,3.02,zinc);
  box(-3.02,2.68,1.05,0.10,0.08,3.02,zinc);
  for(const x of [-7.02,-6.05]){
    box(x,0.55,2.64,0.89,0.25,0.05,0x508074);
    box(x,1.27,2.66,0.84,0.055,0.045,0xecd087);
  }
  box(-6.54,1.28,2.69,0.033,0.32,0.057,zinc);
  box(-6.54,2.76,2.67,1.98,0.16,0.18,ink);
  box(-6.54,2.77,2.78,0.24,0.05,0.04,0xc8a66f,warm);
  box(-6.56,0.196,2.95,1.85,0.044,0.67,0x405b56);
  for(let i=0;i<8;i++)box(-7.36+i*0.23,0.223,2.95,0.025,0.008,0.52,0x91a491);
  panel(-11.1,1.52,2.69,0.65,0.85,riceAd);
  panel(-8.23,1.42,2.69,0.53,0.7,teaAd);
  const awning=box(-7.5,2.94,3.03,9.2,0.095,0.91,0x618780);
  awning.rotation.x=0.075;
  box(-7.5,2.91,3.45,9.23,0.12,0.09,jade);
  box(-7.5,3.35,2.81,9.26,0.68,0.33,jade);
  const fascia=panel(-7.50,3.36,2.985,8.99,0.57,sign,0,3.15);
  fascia.name='山麓便利店・正面灯箱';
  fascia.material.emissive.setHex(0xfff2da);
  for(const y of [3.057,3.661])box(-7.5,y,2.985,9.06,.026,.038,0x647972);
  box(-2.94,3.35,-0.56,0.21,0.67,6.55,jade);
  box(-2.825,3.47,-0.56,0.035,0.19,6.48,0xc2cab0);
  box(-2.82,3.24,-0.56,0.04,0.045,6.48,apricot);
  const lampMetal=h.mat(0x858d89,{metalness:.57,roughness:.34});
  const lampCeramic=h.mat(0xc2c4b6,{roughness:.54});
  // Long prismatic diffuser below each canopy fitting. The tiny ridges bend
  // continuously around the underside and both visible, rounded side flanges.
  const ribCount=82;
  const prismMap=paint(64,8,(c,w,ht)=>{
    const shade=c.createLinearGradient(0,0,w,0);
    shade.addColorStop(0,'#b6afa0');shade.addColorStop(.22,'#fffbee');
    shade.addColorStop(.55,'#f4efdf');shade.addColorStop(.82,'#d2cabc');shade.addColorStop(1,'#b6afa0');
    c.fillStyle=shade;c.fillRect(0,0,w,ht);
  });
  prismMap.wrapS=THREE.RepeatWrapping;prismMap.repeat.x=ribCount;
  const prismProfile=[[.033,-.073],[-.014,-.073],[-.028,-.059],[-.028,.059],[-.014,.073],[.033,.073]];
  const prismPositions=[],prismUV=[],prismIndices=[];
  for(let i=0;i<=ribCount*3;i++){
    const u=i/(ribCount*3),tooth=i%3===1?.0045:0;
    prismProfile.forEach(([py,pz],j)=>{
      prismPositions.push(u-.5,py-(j===2||j===3?tooth:0),pz+Math.sign(pz)*(j===1||j===4?tooth:0));
      prismUV.push(u,j/(prismProfile.length-1));
      if(!i||!j)return;
      const a=(i-1)*prismProfile.length+j-1,b=a+prismProfile.length;
      prismIndices.push(a,b,b+1,a,b+1,a+1);
    });
  }
  const lens=new THREE.BufferGeometry();
  lens.setAttribute('position',new THREE.Float32BufferAttribute(prismPositions,3));
  lens.setAttribute('uv',new THREE.Float32BufferAttribute(prismUV,2));lens.setIndex(prismIndices);lens.computeVertexNormals();
  function fluorescent(x,y,z,width,tint,power,covered) {
    const lamp=h.mat(0xdad8cd,{emissive:tint,emissiveIntensity:power,roughness:.32});
    const half=width/2;
    box(x,y+.074,z,width+.13,.058,.213,lampMetal);
    if(covered){
      // Prismatic canopy diffusers project below the steel weather housing.
      const prism=lamp.clone();prism.emissiveMap=prismMap;prism.roughness=.23;
      const diffuserBody=new THREE.Mesh(lens,prism);
      diffuserBody.position.set(x,y+.006,z);diffuserBody.scale.x=width;add(diffuserBody);
      for(const dz of [-.086,.086])box(x,y+.031,z+dz,width+.06,.040,.015,lampMetal);
      for(const dx of [-half-.026,half+.026])box(x+dx,y+.027,z,.052,.107,.197,lampMetal);
      for(const dx of [-half*.60,half*.60])box(x+dx,y+.011,z,.019,.083,.157,0xb0afa1);
    }else{
      for(const dz of [-.052,.052]){
        rod([x-half,y,z+dz],[x+half,y,z+dz],.021,lamp,14);
        for(const dx of [-half,half])box(x+dx,y+.014,z+dz,.047,.076,.064,lampCeramic);
      }
      for(const dz of [-.093,.093])box(x,y+.048,z+dz,width+.055,.029,.015,0xc5c6ba);
    }
  }
  const fixtureX=[-10.38,-7.52,-4.66];
  const canopyKelvin=[0xffc283,0xffc98e,0xffbf7d];
  const interiorKelvin=[0xffe4c7,0xf6efe0,0xffe7c9];
  fixtureX.forEach((x,index)=>{
    fluorescent(x,2.811,3.34,2.33,canopyKelvin[index],6.3,true);
    fluorescent(x,2.82,1.54,2.18,interiorKelvin[index],3.65,false);
    fluorescent(x,2.83,-.92,2.18,interiorKelvin[(index+1)%3],3.05,false);
  });
  for(const [x,y,z,tint,power] of [[-9.55,2.78,1.05,0xffe5c7,7.7],[-5.45,2.76,-.45,0xe6efe7,8.6]]){
    const light=new THREE.PointLight(tint,power,4.75,2);
    light.position.set(x,y,z);add(light);
  }

  // Original shop brands. The same package artwork is wrapped around bottles,
  // printed on paper sleeves and enlarged on the shop's promotional flags.
  const brands=[
    ['深蒸し茶','GREEN TEA','#47745b','#e7dbad','#b7c986'],
    ['山のゆず','YUZU SODA','#d48a38','#fff4ce','#fbd77a'],
    ['天然水','SPRING WATER','#599ca3','#eff4da','#b6e4de'],
    ['ミルク珈琲','MILK COFFEE','#805143','#ffebc8','#d5b991'],
    ['白ぶどう','GRAPE SODA','#70864d','#f7edb0','#d4da87'],
    ['梅ソーダ','PLUM SODA','#ae545d','#ffead5','#efb6a1'],
    ['朝の牛乳','MORNING MILK','#638ca1','#fff1d6','#d2e7dc'],
    ['岩しお','SEA SALT','#ba7550','#ffe6a7','#f1c283'],
    ['海苔ごま','NORI & SESAME','#4e6662','#eee8bd','#c0bd8a'],
    ['梅むすび','UMEBOSHI','#ad5652','#f6e5ba','#dd9c87'],
    ['ほうじ茶','ROASTED TEA','#886641','#ffdfac','#deb774'],
    ['柚子飴','CITRUS DROPS','#d59a43','#fff1cf','#e6bf73']
  ];
  const silver=h.mat(0xb6bcb0,{roughness:0.26,metalness:0.78});
  const capMaterial=h.mat(0xdecdae,{roughness:0.46});
  const paleMetal=h.mat(0xb3bcab,{roughness:0.34,metalness:0.52});
  function skin(map, glow=0.07){
    return new THREE.MeshStandardMaterial({map,roughness:0.42,emissive:0xffffff,emissiveMap:map,emissiveIntensity:glow});
  }
  function printLabel(index, wrapped){
    const [name,english,bg,fg,accent]=brands[index];
    return paint(wrapped?768:384,384,(c,w,ht)=>{
      c.fillStyle=bg;c.fillRect(0,0,w,ht);
      c.fillStyle=accent;c.fillRect(0,20,w,8);c.fillRect(0,ht-55,w,47);
      const centers=wrapped?[w*0.5,0,w]:[w/2];
      for(const px of centers){
        c.save();c.translate(px,0);
        c.fillStyle=fg;c.beginPath();c.arc(0,95,42,0,Math.PI*2);c.fill();
        c.strokeStyle=bg;c.lineWidth=3;c.beginPath();c.moveTo(-25,107);c.lineTo(-8,82);c.lineTo(3,96);c.lineTo(15,77);c.lineTo(30,104);c.stroke();
        c.textAlign='center';c.fillStyle=fg;c.font='bold 19px sans-serif';c.fillText('AMENOMORI',0,168);
        c.font='bold 57px '+jp;c.fillText(name,0,232,wrapped?275:330);
        c.font='bold 17px sans-serif';c.fillText(english,0,268);
        c.fillStyle=accent;c.fillRect(-62,290,124,2);
        c.fillStyle=bg;c.font='bold 15px '+jp;c.fillText('森 の 商 店　•　山 仕 込',0,359);
        c.restore();
      }
      if(wrapped){
        c.fillStyle='#f5ead2';c.fillRect(123,265,70,42);c.fillStyle='#364943';
        for(let i=0;i<24;i++)c.fillRect(128+i*2.5,271,1+i%2,27);
        c.font='12px sans-serif';c.fillText('350 ml',565,302);
      }
    });
  }
  const foil=brands.map((_,i)=>skin(printLabel(i,true),0.078));
  const paper=brands.map((_,i)=>skin(printLabel(i,false),0.068));
  const shapes=new Map();
  function shape(key,make){
    if(!shapes.has(key))shapes.set(key,make());
    return shapes.get(key);
  }
  function lathe(key,profile,segments=20){
    return shape(key,()=>new THREE.LatheGeometry(profile.map(p=>new THREE.Vector2(...p)),segments));
  }
  function solid(geometry,material,x,y,z,sx=1,sy=1,sz=1,ry=0){
    const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);
    mesh.scale.set(sx,sy,sz);mesh.rotation.y=ry;return add(mesh);
  }
  function roundBox(w,ht,d,r,material,x,y,z){
    const rad=Math.min(r,w*.25,ht*.25,d*.4);
    const geo=shape([w,ht,d,rad].join('/'),()=>{
      const s=new THREE.Shape(),l=-w/2+rad,rr=w/2-rad,b=-ht/2+rad,t=ht/2-rad;
      s.moveTo(l,b);s.lineTo(rr,b);s.lineTo(rr,t);s.lineTo(l,t);s.closePath();
      const g=new THREE.ExtrudeGeometry(s,{depth:d-2*rad,bevelEnabled:true,bevelThickness:rad,bevelSize:rad,bevelSegments:3});
      g.translate(0,0,-d*.5+rad);return g;
    });
    return solid(geo,material.isMaterial?material:h.mat(material),x,y,z);
  }
  const pooled=new Map(), marker=new THREE.Object3D();
  function instance(geometry,material,x,y,z,sx,sy,sz,ry=0){
    const key=geometry.id+'/'+material.id;
    if(!pooled.has(key))pooled.set(key,{geometry,material,transforms:[]});
    marker.position.set(x,y,z);marker.scale.set(sx,sy,sz);marker.rotation.set(0,ry,0);marker.updateMatrix();
    pooled.get(key).transforms.push(marker.matrix.clone());
  }
  // Define normalized profiles relative to the shelf, with rounded base, curved
  // shoulder, indented waist, neck and cap. Keep labels tangent to the profile.
  const bottleBody=lathe('bottle',[[0,0],[.70,.005],[.91,.028],[.96,.07],[.95,.15],[1,.19],[.98,.24],[.90,.29],[.96,.35],[.99,.66],[.975,.733],[.90,.769],[.830,.791],[.814,.798],[.74,.792],[0,.792]]);
  const bottleShoulder=lathe('pressed PET shoulder',[[.986,.714],[.992,.73],[.951,.764],[.899,.791],
    [.814,.817],[.693,.84],[.56,.859],[.452,.876],[.519,.879],[.522,.885],[.442,.891],[.443,.913]],28);
  const petShell=new THREE.MeshPhysicalMaterial({color:0xc3d8cf,roughness:.10,metalness:.02,ior:1.55,
    clearcoat:.64,clearcoatRoughness:.075,transparent:true,opacity:.40,depthWrite:false,envMapIntensity:1.30});
  // At grazing incidence the two PET walls overlap in projection. A denser edge
  // keeps the clear neck legible even in front of the vending case's white diffuser.
  petShell.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float petEdge=pow(1.0-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),1.35);
      outgoingLight=mix(outgoingLight,outgoingLight*vec3(.25,.38,.36),petEdge*.94);
      diffuseColor.a=mix(.27,.88,petEdge);
      #include <opaque_fragment>
    `);
  };
  // Molded ribs change the cap's actual outline under raking refrigerator light.
  const screwCap=shape('knurled closure',()=>{
    const sections=48,rings=[[.88,-.49],[.956,-.44],[.995,-.33],[1,.31],[.969,.414],[.858,.484]];
    const positions=[],indices=[];
    for(let j=0;j<rings.length;j++)for(let i=0;i<sections;i++){
      const angle=i*Math.PI*2/sections,groove=(j===2||j===3)&&i%3===1?.066:0,r=rings[j][0]-groove;
      positions.push(Math.sin(angle)*r,rings[j][1],Math.cos(angle)*r);
      if(!j)continue;
      const a=(j-1)*sections+i,b=(j-1)*sections+(i+1)%sections;
      indices.push(a,b,b+sections,a,b+sections,a+sections);
    }
    const top=positions.length/3;positions.push(0,.484,0);
    for(let i=0;i<sections;i++)indices.push(top,(rings.length-1)*sections+i,(rings.length-1)*sections+(i+1)%sections);
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();return g;
  });
  const bottleSleeve=lathe('bottleSleeve',[[.998,.32],[1,.71]]);
  const canBody=lathe('can',[[.01,.008],[.79,.008],[.92,.035],[.98,.061],[.98,.09],[1,.12],[1,.86],[.97,.90],[.90,.94],[.92,.972]]);
  const canLid=lathe('rolled can rim and stamped recess',[[.888,.963],[.927,.971],[.942,.985],[.935,.998],
    [.912,1.004],[.876,1.003],[.854,.993],[.854,.976],[.806,.959],[.76,.963],[.71,.975],[0,.975]],28);
  const pullRing=shape('aluminium stay-on tab',()=>{
    const s=new THREE.Shape();
    s.moveTo(0,-.44);s.bezierCurveTo(.16,-.44,.229,-.32,.222,-.13);s.lineTo(.191,.287);
    s.bezierCurveTo(.168,.434,-.168,.434,-.191,.287);s.lineTo(-.222,-.13);
    s.bezierCurveTo(-.229,-.32,-.16,-.44,0,-.44);
    const finger=new THREE.Path();finger.absellipse(0,.185,.118,.150,0,Math.PI*2,true,0);s.holes.push(finger);
    const relief=new THREE.Path();relief.absellipse(0,-.194,.103,.101,0,Math.PI*2,true,0);s.holes.push(relief);
    const g=new THREE.ExtrudeGeometry(s,{depth:.009,bevelEnabled:true,bevelThickness:.004,bevelSize:.011,bevelSegments:1,curveSegments:4});
    g.rotateX(-Math.PI/2);return g;
  });
  const tabMetal=h.mat(0xbfc5bf,{metalness:.84,roughness:.24});
  const canSleeve=lathe('canSleeve',[[1.002,.095],[1.002,.87]]);
  const lidGeo=shape('lid',()=>new THREE.CylinderGeometry(1,1,1,18));
  const labelPlane=shape('label',()=>new THREE.PlaneGeometry(1,1));
  const basicCube=shape('cube',()=>new THREE.BoxGeometry(1,1,1));
  function layeredPacket(key,rows){
    return shape(key,()=>{
      const coords=[],uvs=[],faces=[];
      const ring=[[-1,-.67],[-.79,-1],[.79,-1],[1,-.67],[1,.67],[.79,1],[-.79,1],[-1,.67],[-1,-.67]];
      rows.forEach(([yy,hw,hd],j)=>{
        ring.forEach(([xx,zz],k)=>{coords.push(xx*hw,yy,zz*hd);uvs.push(k/8,yy);
          if(j>0&&k<8){const n=j*9+k;faces.push(n-9,n,n+1,n-9,n+1,n-8);}
        });
      });
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(faces);g.computeVertexNormals();return g;
    });
  }
  function crimpedPouch(variant){
    return shape('printed foil pouch '+variant,()=>{
      // Closely spaced rows preserve the abrupt fold at the heat welds.
      const heights=[0,.035,.082,.16,.31,.50,.68,.83,.915,.968,1];
      const columns=12,rows=heights.length-1,rowLength=columns+1,sideVertices=rowLength*(rows+1);
      const positions=[],uvs=[],indices=[];
      for(let face=0;face<2;face++)for(let row=0;row<=rows;row++){
        const v=heights[row];
        for(let col=0;col<=columns;col++){
          const u=col/columns,s=u*2-1,cross=Math.sin(Math.PI*u),body=Math.sin(Math.PI*v)**.61;
          const weld=Math.min(1,v/.105,(1-v)/.105);
          const width=.475+.025*body-.046*Math.sin(Math.PI*v*2)**2;
          const phase=variant*.77+face*.84;
          const fold=Math.sin(15.8*s+8.7*v+phase)*.034+.027*Math.sin(10*v-8*s+phase);
          const depth=.045+weld*(.086+.39*cross**.66)+weld*fold*(.38+.62*body);
          const jaw=.011*(col%2)*Math.pow(1-body,4);
          positions.push(s*width+(row===rows?.007*Math.sin(4*u+phase):0),v-jaw*(row===rows?1:-1),depth*(face?-1:1));
          uvs.push(face?1-u:u,v);
          if(!row||!col)continue;
          const b=positions.length/3-1,a=b-1,c=a-rowLength,d=b-rowLength;
          if(face)indices.push(c,b,d,c,a,b);else indices.push(c,d,b,c,b,a);
        }
      }
      function stitch(a,b){indices.push(a,a+sideVertices,b+sideVertices,a,b+sideVertices,b);}
      for(let col=0;col<columns;col++){stitch(col,col+1);stitch(rows*rowLength+col+1,rows*rowLength+col);}
      for(let row=0;row<rows;row++){stitch((row+1)*rowLength,row*rowLength);stitch(row*rowLength+columns,(row+1)*rowLength+columns);}
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();return g;
    });
  }
  const pouches=[crimpedPouch(0),crimpedPouch(1)];
  const milk=layeredPacket('milk',[[0,.45,.45],[.02,.50,.50],[.71,.50,.50],[.93,.48,.05],[1,.48,.035]]);
  const rice=layeredPacket('rice',[[0,.37,.39],[.05,.50,.49],[.19,.48,.50],[.67,.22,.42],[.95,.07,.34],[1,.015,.30]]);
  const bottleColors=[0xaaba7e,0xffbf62,0x95d1d4,0xb18160,0xb4c37a,0xcb8b7b];
  const twist=0.025;
  function stock(kind,sku,x,y,z,height,width,angle=0) {
    if(kind==='bottle'||kind==='can'){
      const r=width/2, asBottle=kind==='bottle';
      const mat=asBottle?h.mat(bottleColors[sku%6],{roughness:.25,metalness:.06}):silver;
      instance(asBottle?bottleBody:canBody,mat,x,y,z,r,height,r);
      instance(asBottle?bottleSleeve:canSleeve,foil[sku],x,y,z,r,height,r,Math.PI+angle);
      if(asBottle){
        instance(bottleShoulder,petShell,x,y,z,r,height,r);
        instance(screwCap,capMaterial,x,y+height*.952,z,r*.49,height*.094,r*.49,angle);
        instance(lidGeo,h.mat(0x45665d),x,y+height*.895,z,r*.46,height*.018,r*.46);
      }else{
        instance(canLid,silver,x,y,z,r,height,r);
        instance(pullRing,tabMetal,x,y+height*.976,z+.048*r,r,height,r,angle);
      }
    }else if(kind==='pouch'){
      instance(pouches[sku%2],paper[sku],x,y,z,width,height,width*.52,angle);
    }else{
      const geo=kind==='milk'?milk:rice,dep=width*.74;
      const body=h.mat(kind==='rice'?0xeff0d6:new THREE.Color(brands[sku][2]).getHex(),{roughness:.63});
      instance(geo,body,x,y,z,width,height,dep,angle);
      const factor=kind==='rice'?.39:.80;
      const dx=Math.sin(angle),dz=Math.cos(angle),offset=dep*.508;
      instance(labelPlane,paper[sku],x+dx*offset,y+height*(kind==='rice'?.27:.43),z+dz*offset,width*factor,height*(kind==='rice'?.36:.55),1,angle);
      if(kind==='rice')instance(basicCube,h.mat(0x374e3c),x,y+height*.09,z,width*.48,height*.16,dep*1.01,angle);
    }
  }
  const priceMat=skin(paint(1024,128,(c,w,ht)=>{
    c.fillStyle='#e1d7bc';c.fillRect(0,0,w,ht);
    for(let i=0;i<8;i++){
      const x=i*128;c.fillStyle=i%3===0?'#e9a04a':'#faf0d4';c.fillRect(x+3,5,120,115);
      c.fillStyle='#304e49';c.font='bold 18px '+jp;c.fillText(brands[i][0],x+10,34);
      c.font='bold 43px sans-serif';c.fillText('¥'+[128,158,110,135,148,165,120,98][i],x+9,83);
      c.fillStyle='#716d5c';for(let n=0;n<17;n++)c.fillRect(x+11+n*3.5,94,1+n%2,10);
    }
  }),.17);
  function shelf(x,z,width,levels,count,section) {
    box(x,0.65,z,width,.43,.56,0x806953,interior);
    box(x,1.49,z-.25,width,1.9,.07,0xc6a779,interior);
    for(const side of [-1,1]){
      box(x+side*(width/2-.028),1.46,z-.23,.045,1.75,.07,0x6c7669);
    }
    for(let k=0;k<levels;k++){
      const y=.88+k*.433;
      box(x,y,z,width+.04,.055,.61,0xddb883,interior);
      instance(labelPlane,priceMat,x,y-.029,z+.311,width,.074,1);
      for(let i=0;i<count;i++){
        const cell=width/count, px=x-width/2+cell*(i+.5);
        const kind=['bottle','can','pouch','rice','milk'][(section+k+Math.floor(i/4))%5];
        const sku=kind==='milk'?6:kind==='rice'?8+(i%2):kind==='pouch'?7+((i>>1)%2):((i>>1)+k*2)%6;
        const height=kind==='bottle'?.32:kind==='can'?.216:kind==='rice'?.175:kind==='pouch'?.265:.275;
        const widthScale=kind==='bottle'?.56:kind==='can'?.55:kind==='rice'?.89:.76;
        stock(kind,sku,px,y+.031,z+.16,height,cell*widthScale,((i*7+k)%5-2)*twist);
        if((i+k)%4!==0)stock(kind,sku,px+.006,y+.031,z-.045,height,cell*widthScale);
      }
    }
  }
  shelf(-8.66,-2.89,5.5,4,19,0);
  shelf(-9.83,1.27,3.5,3,14,2);
  shelf(-8.7,-.61,3.4,3,13,1);

  // Cash counter, a register with a tilted screen, and a hot food cabinet.
  roundBox(2.23,.77,.80,.041,0x778d7e,-4.36,.80,1.55);
  roundBox(2.36,.105,.87,.025,0xe6c9a2,-4.36,1.24,1.55);
  box(-4.98,1.40,1.57,.33,.22,.32,ink);
  const till=roundBox(.48,.31,.082,.017,ink,-4.98,1.62,1.58);till.rotation.x=-.21;
  const receipt=paint(300,200,(c,w,ht)=>{
    c.fillStyle='#254b4a';c.fillRect(0,0,w,ht);c.fillStyle='#92cbb3';c.font='bold 27px sans-serif';c.fillText('REGISTER 01',15,45);
    c.fillRect(14,68,270,2);c.font='bold 52px sans-serif'; c.fillText('¥ 378',77,151);
  });
  const display=panel(-4.98,1.62,1.633,.41,.24,receipt,0,.42);display.rotation.x=-.21;
  box(-4.56,1.34,1.80,.18,.07,.19,ink);
  box(-4.16,1.30,1.53,.62,.06,.45,zinc);
  for(const xx of [-4.44,-3.88])for(const zz of [1.33,1.72])box(xx,1.55,zz,.022,.46,.022,zinc);
  box(-4.16,1.80,1.53,.64,.07,.45,zinc);
  for(const yy of [1.36,1.54]){
    box(-4.16,yy,1.53,.57,.018,.35,0xcdab76);
    for(let i=0;i<3;i++)instance(shape('sphere',()=>new THREE.SphereGeometry(1,16,10)),h.mat(0xd79c58),-4.35+i*.18,yy+.043,1.53,.071,.048,.062);
  }
  box(-4.17,1.79,1.69,.5,.026,.03,0xffd084,warm);
  const fridgeX=-4.37,fridgeZ=-2.81;
  roundBox(2.10,2.27,.66,.04,0x54736c,fridgeX,1.55,fridgeZ);
  for(const side of [-1,1]){
    const fx=fridgeX+side*.50;
    box(fx,1.55,-2.453,.92,1.88,.041,0xb1b9a4,interior);
    for(let k=0;k<4;k++){
      const by=.77+k*.408;box(fx,by,-2.41,.89,.028,.2,cream,interior);
      for(let j=0;j<4;j++)stock('bottle',(j+k)%6,fx-.32+j*.214,by+.02,-2.32,.28,.108);
    }
    box(fx-.44,1.54,-2.23,.036,1.90,.04,ink);
    box(fx+.44,1.54,-2.23,.036,1.90,.04,ink);
    box(fx,2.49,-2.23,.91,.04,.04,ink);
    box(fx,.59,-2.23,.91,.04,.04,ink);
    const fridgeTube=h.mat(0xd4e2da,{emissive:0xe1f3e7,emissiveIntensity:1.65,roughness:.3});
    rod([fx+side*.408,.66,-2.29],[fx+side*.408,2.41,-2.29],.012,fridgeTube,10);
  }

  // Recessed vending case, enamel carcass, physical product shelves and buttons.
  const vx=-3.56,vz=3.12,vm=0xcfd4c0;
  roundBox(1.17,2.07,.62,.048,0x477b75,vx,1.25,vz-.07);
  roundBox(1.18,.13,.77,.027,ink,vx,.25,vz);
  roundBox(1.17,.16,.75,.029,vm,vx,2.24,vz);
  roundBox(1.16,.63,.75,.025,vm,vx,.612,vz);
  roundBox(.080,1.3,.72,.02,vm,vx-.548,1.53,vz);
  roundBox(.080,1.3,.72,.02,vm,vx+.548,1.53,vz);
  box(vx,1.54,vz+.268,1.06,1.32,.03,0x71908c);
  const coolerPanel=paint(384,512,(c,w,ht)=>{
    const light=c.createLinearGradient(0,0,w,0);
    light.addColorStop(0,'#8eadae');light.addColorStop(.06,'#d9f1e8');
    light.addColorStop(.21,'#b6cfc7');light.addColorStop(.51,'#acbfb6');
    light.addColorStop(.83,'#c4d9d0');light.addColorStop(.94,'#e4f3ec');light.addColorStop(1,'#9bb4b0');
    c.fillStyle=light;c.fillRect(0,0,w,ht);
    for(let row=1;row<=3;row++){
      const y=ht*row/3.3,shadow=c.createLinearGradient(0,y-25,0,y+12);
      shadow.addColorStop(0,'rgba(38,60,54,0)');shadow.addColorStop(.67,'rgba(38,60,54,.24)');
      shadow.addColorStop(1,'rgba(38,60,54,0)');c.fillStyle=shadow;c.fillRect(0,y-25,w,37);
    }
  });
  panel(vx,1.54,vz+.288,1.045,1.30,coolerPanel,0,1.04);
  const vendLED=h.mat(0xc2d5d5,{emissive:0xc8eeff,emissiveIntensity:3.25,roughness:.3});
  for(const dx of [-.503,.503]){
    box(vx+dx,1.55,vz+.326,.029,1.23,.036,0x728683);
    rod([vx+dx,.955,vz+.349],[vx+dx,2.145,vz+.349],.011,vendLED,10);
  }
  const header=h.label('山の飲料　·　COLD',{w:768,h:96,bg:'#39756a',fg:'#fff1bf',size:58});
  panel(vx,2.243,vz+.38,1.05,.117,header,0,1.23);
  const vmPrice=skin(paint(288,64,c=>{c.fillStyle='#f1e6c5';c.fillRect(0,0,288,64);c.fillStyle='#385962';c.font='bold 41px sans-serif';c.textAlign='center';c.fillText('¥ 120',144,48);}),.30);
  for(let r=0;r<3;r++){
    const yy=.974+r*.399;
    box(vx,yy,vz+.334,1.04,.041,.143,0xa2ac95);
    for(let j=0;j<6;j++){
      const xx=vx-.421+j*.168,kind=(r+j)%3===0?'can':'bottle';
      stock(kind,(2*r+j)%6,xx,yy+.028,vz+.339,kind==='can'?.186:.251,kind==='can'?.098:.105);
      instance(labelPlane,vmPrice,xx,yy+.001,vz+.41,.109,.032,1);
      const b=roundBox(.086,.026,.032,.009,r===2?0xd88d5b:0x598d86,xx,yy-.027,vz+.407);
    }
  }
  roundBox(.356,.238,.036,.014,ink,vx+.316,.761,vz+.383);
  box(vx+.305,.827,vz+.408,.214,.024,.012,0xcfc9a8);
  box(vx+.298,.816,vz+.418,.144,.006,.010,ink);
  const bezel=cyl(vx+.371,.718,vz+.414,.042,.042,.018,silver,18);bezel.rotation.x=Math.PI/2;
  box(vx+.37,.718,vz+.429,.006,.049,.008,ink);
  box(vx+.204,.714,vz+.413,.055,.028,.023,0xd9a66c);
  roundBox(.592,.173,.028,.012,ink,vx-.126,.451,vz+.390);
  box(vx-.125,.499,vz+.415,.51,.023,.028,zinc);
  panel(vx-.122,.440,vz+.411,.40,.058,h.label('取 出 口',{w:192,h:64,bg:'#384b45',fg:'#e5d5a9',size:40}),0,.13);
  // Steel service door and vents on the side seen from the opening camera.
  box(-2.965,1.33,-2.24,0.080,1.98,0.87,0x627c74);
  box(-2.905,1.32,-2.24,0.046,1.85,0.75,0x87988b);
  box(-2.874,1.28,-1.97,0.055,0.07,0.12,ink);
  panel(-2.867,0.75,-2.24,0.52,0.30,grille,Math.PI/2,0);
  box(-2.93,2.46,-2.27,0.18,0.12,0.31,ink);
  box(-2.83,2.45,-2.27,0.025,0.078,0.24,0xffc788,warm);
  for(const z of [-3.38,-3.58]){
    rod([-2.94,0.34,z],[-2.94,2.63,z],0.028,0x5c736b);
  }
  panel(-2.97,1.87,-1.01,0.44,0.59,riceAd,Math.PI/2);
  // Bottle crates at the back, and an enamel shop sign at the sidewalk corner.
  for(const [x,z,stack] of [[-11.13,-3.84,2],[-10.50,-3.84,1]]){
    for(let k=0;k<stack;k++){
      box(x,0.33+k*0.29,z,0.55,0.25,0.3,0x55786a);
      box(x,0.45+k*0.29,z,0.58,0.037,0.32,0x8c9c76);
      for(let n=0;n<4;n++)box(x-0.18+n*0.115,0.33+k*0.29,z-0.154,0.06,0.10,0.012,ink);
    }
  }
  cyl(-12.31,0.23,3.08,0.23,0.28,0.15,0x767d70);
  cyl(-12.31,2.44,3.08,0.085,0.104,4.42,0x82968a);
  box(-12.31,4.65,3.08,1.16,1.33,0.25,ink);
  panel(-12.31,4.65,3.216,1.08,1.25,poleSign,0,1.65);
  panel(-12.31,4.65,2.944,1.08,1.25,poleSign,Math.PI,1.48);
  box(-12.31,5.34,3.08,1.20,0.06,0.30,zinc);

  // Step-through bicycle. Real wheels and spokes stay recognizable in silhouette.
  const bikeZ=3.47, left=-10.97, right=-9.62, hubY=0.53, wheelR=0.36;
  const V=(x,y,z=bikeZ)=>[x,y,z];
  const line=(a,b,r,col)=>rod(a,b,r,col,6);
  for(const axle of [left,right]){
    const tyre=new THREE.Mesh(new THREE.TorusGeometry(wheelR,0.043,6,24),h.mat(0x283434));
    tyre.position.set(axle,hubY,bikeZ);add(tyre);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(wheelR-0.050,0.014,5,24),h.mat(0xa3afa0));
    rim.position.copy(tyre.position);add(rim);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/6,dx=Math.cos(a)*(wheelR-0.055),dy=Math.sin(a)*(wheelR-0.055);
      line(V(axle-dx,hubY-dy),V(axle+dx,hubY+dy),0.009,0x8b9c92);
    }
  }
  const crank=V(-10.32,0.46), seat=V(-10.48,0.93), head=V(-9.80,0.96);
  line(V(left,hubY),crank,0.029,apricot);line(V(left,hubY),seat,0.026,apricot);
  line(crank,seat,0.042,apricot);line(crank,head,0.041,apricot);
  line(V(-10.44,0.76),V(-10.04,0.67),0.030,apricot);
  line(V(-10.04,0.67),head,0.030,apricot);line(V(right,hubY),head,0.032,zinc);
  box(-10.48,0.994,bikeZ,0.28,0.075,0.15,ink);
  line(head,V(-9.83,1.11),0.026,zinc);
  line(V(-9.83,1.11,bikeZ-0.17),V(-9.83,1.11,bikeZ+0.17),0.021,ink);
  line(V(-10.3,0.45),V(-10.4,0.17,bikeZ+0.10),0.014,zinc);
  for(const y of [0.88,1.02]){
    for(const zz of [bikeZ-0.11,bikeZ+0.11])line(V(-9.64,y,zz),V(-9.38,y,zz),0.010,ink);
    for(const xx of [-9.64,-9.38])line(V(xx,y,bikeZ-0.11),V(xx,y,bikeZ+0.11),0.010,ink);
  }
  for(const xx of [-9.64,-9.51,-9.38]){
    for(const zz of [bikeZ-0.11,bikeZ+0.11])line(V(xx,0.88,zz),V(xx,1.02,zz),0.010,ink);
  }
  // Clear-coated, folded-metal bicycle mudguards, a rear carrier and kick plates.
  for(const axle of [left,right]){
    const fender=new THREE.Mesh(new THREE.TorusGeometry(.399,.021,8,38,Math.PI*.86),paleMetal);
    fender.position.set(axle,hubY,bikeZ);fender.rotation.z=.07*Math.PI;add(fender);
  }
  for(const zz of [bikeZ-.072,bikeZ+.072]){
    line(V(left-.28,.97,zz),V(left+.16,.97,zz),.014,zinc);
    line(V(left-.26,.97,zz),V(left,.54,zz),.014,zinc);
    line(V(left+.15,.97,zz),V(left,.54,zz),.014,zinc);
  }
  for(let i=0;i<5;i++)line(V(left-.25+i*.09,.97,bikeZ-.072),V(left-.25+i*.09,.97,bikeZ+.072),.012,zinc);

  // A small stack of open slatted crates, actual produce and bottle deposits.
  const sphere=shape('sphere',()=>new THREE.SphereGeometry(1,16,10));
  const herbs=h.mat(0x56663a,{roughness:.64});
  const citrus=shape('yuzu peel',()=>{
    const g=new THREE.SphereGeometry(1,28,18);
    const pos=g.attributes.position,colors=[];
    for(let i=0;i<pos.count;i++){
      const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),azimuth=Math.atan2(z,x);
      const groove=Math.cos(azimuth*9+.4*y)*.021*(1-Math.abs(y)**5);
      const ripple=.018*Math.sin(x*5+y*3)*Math.cos(z*6-y*3);
      pos.setXYZ(i,x*(1+groove+ripple),y*(1-.135*Math.abs(y)**6)+ripple*.49,z*(1+groove+ripple)*.968);
      const speck=.5+.5*Math.sin(x*17+y*13)*Math.cos(z*16+.6*y);
      const shade=.91+.08*speck-.12*Math.abs(y)**6;
      colors.push(shade,.94*shade+.035*speck,.83*shade);
    }
    g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeVertexNormals();return g;
  });
  const peelPores=(()=>{
    const w=256,h=128,bytes=new Uint8Array(w*h*4);let seed=196;
    const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<w*h;i++){
      bytes[4*i]=Math.round(125+rnd()*12);bytes[4*i+1]=Math.round(159+rnd()*32);
      bytes[4*i+2]=128;bytes[4*i+3]=255;
    }
    for(let i=0;i<2200;i++){
      const x=rnd()*w,y=rnd()*h,r=.55+rnd()*1.35;
      for(let iy=Math.floor(y-r);iy<=y+r;iy++)for(let ix=Math.floor(x-r);ix<=x+r;ix++){
        const q=((ix-x)**2+(iy-y)**2)/(r*r);if(q>=1)continue;
        const k=4*((iy&(h-1))*w+(ix&(w-1)));
        bytes[k]=Math.round(70+89*q);bytes[k+1]=Math.round(120+48*q);
      }
    }
    const t=new THREE.DataTexture(bytes,w,h);t.wrapS=THREE.RepeatWrapping;t.generateMipmaps=true;
    t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.needsUpdate=true;return t;
  })();
  const orange=new THREE.MeshStandardMaterial({color:0xe4a542,vertexColors:true,roughness:.84,
    roughnessMap:peelPores,bumpMap:peelPores,bumpScale:.00054});
  const calyx=shape('citrus calyx',()=>{
    const pos=[0,.08,0],indices=[];
    for(let i=0;i<15;i++){
      const a=i*Math.PI*2/15,r=i%3===1?1:.31;
      pos.push(Math.sin(a)*r,i%3===1?-.16:.07,Math.cos(a)*r);
      indices.push(0,i+1,(i+1)%15+1);
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
    g.setIndex(indices);g.computeVertexNormals();return g;
  });
  const timberGrain=paint(512,128,(c,w,ht)=>{
    c.fillStyle='#dbcfb6';c.fillRect(0,0,w,ht);
    let seed=1631;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let k=0;k<430;k++){
      const x=rnd()*w,y=rnd()*ht,length=9+rnd()**2*180;
      c.strokeStyle=rnd()>.52?'rgba(69,48,33,.19)':'rgba(252,234,195,.29)';c.lineWidth=.35+rnd();
      c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+length*.38,y-1.3,x+length*.62,y+.6,x+length,y-.45);c.stroke();
    }
    for(const [x,y] of [[98,95],[359,24]]){
      for(let k=1;k<5;k++){c.strokeStyle='rgba(80,55,37,.23)';c.lineWidth=.75;
        c.beginPath();c.ellipse(x,y,k*5.8,k*1.13,-.07,0,Math.PI*2);c.stroke();}
    }
  });
  const nail=shape('crate nail',()=>new THREE.SphereGeometry(1,8,4));
  const nailHead=h.mat(0x716859,{metalness:.53,roughness:.49});
  function crate(x,base,z,w,d,ht,wood){
    const board=new THREE.MeshStandardMaterial({color:wood,map:timberGrain,roughness:.76});
    box(x,base+.024,z,w,.048,d,wood);
    for(const xx of [x-w/2+.028,x+w/2-.028]){
      for(const zz of [z-d/2+.027,z+d/2-.027]){
        box(xx,base+ht/2,zz,.052,ht,.052,wood);
      }
      for(let k=0;k<3;k++)box(xx,base+.059+k*(ht-.10)/2,z,.042,.055,d*.99,board);
    }
    for(const zz of [z-d/2,z+d/2]){
      for(let k=0;k<3;k++){
        const yy=base+.059+k*(ht-.10)/2;
        box(x,yy,zz,w,.055,.034,board);
        for(const side of [-1,1])instance(nail,nailHead,x+side*(w/2-.029),yy,zz+Math.sign(zz-z)*.017,.006,.006,.002);
      }
    }
  }
  crate(-8.02,.16,3.22,.93,.53,.32,0x81634d);
  crate(-8.02,.493,3.22,.90,.51,.275,0xb68b58);
  crate(-8.91,.16,3.12,.68,.51,.29,0x578776);
  crate(-7.91,.16,3.87,.64,.40,.26,0xa47d53);
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const xx=-8.34+i*.158+(j%2)*.016,zz=3.07+j*.134,yy=.775+Math.sin(i*2+j)*.019;
    const turn=i*2.17+j*.93;
    instance(citrus,orange,xx,yy,zz,.078,.078,.076,turn);
    instance(calyx,herbs,xx,yy+.069,zz,.019,.019,.019,turn);
  }
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    stock('bottle',i%2===0?0:3,-9.15+i*.15,.205,3.04+j*.15,.41,.106);
  }
  for(let i=0;i<4;i++)stock('pouch',i%2===0?7:8,-8.13+i*.15,.276,3.89,.27,.123,(i%3-1)*.14);
  const crateCard=panel(-7.88,.82,3.49,.38,.17,h.label('ゆず　¥98',{w:384,h:128,bg:'#fcde8e',fg:'#674636',size:62}),0,.19);crateCard.rotation.z=-.055;
  box(-7.89,.74,3.47,.029,.22,.024,0x6e6d55);

  // A bent-fabric nobori flag: sewn loops, printed graphics and a hem with a
  // shallow S-curve read as fabric from the high opening camera and close up.
  function nobori(x,z,angle,style){
    const red=style===0,bg=red?'#ab483c':'#366b64';
    const bannerMap=paint(288,816,(c,w,ht)=>{
      c.fillStyle=bg;c.fillRect(0,0,w,ht);
      c.strokeStyle=red?'#e0a27c':'#709b8c';c.lineWidth=2;c.strokeRect(12,13,w-24,ht-27);
      for(let k=0;k<8;k++){
        c.beginPath();c.arc(247,ht*.83,k*18,Math.PI,Math.PI*1.93);c.stroke();
      }
      c.fillStyle='#f4d19a';c.textAlign='center';c.font='bold 31px '+jp;c.fillText(red?'数量限定':'山 の 直 送',w/2,67);
      const chars=red?'おにぎり':'山のゆず';
      c.fillStyle='#fff2cc';c.font='bold 122px '+jp;
      [...chars].forEach((ch,i)=>c.fillText(ch,w/2,211+i*128));
      c.fillStyle='#f8e5ba';c.fillRect(22,ht-97,w-44,53);c.fillStyle=bg;c.font='bold 31px '+jp;c.fillText('雨 ノ 森 商 店',w/2,ht-60);
    });
    const local=(dx,dy,dz)=>[x+Math.cos(angle)*dx+Math.sin(angle)*dz,dy,z-Math.sin(angle)*dx+Math.cos(angle)*dz];
    cyl(x,.218,z,.15,.19,.114,0x666e61,20);cyl(x,1.37,z,.026,.031,2.40,0xc8c4aa,16);
    rod(local(-.04,2.56,0),local(.7,2.56,0),.016,0xb2b3a0,10);
    const geom=new THREE.PlaneGeometry(.62,1.72,14,9),pos=geom.attributes.position;
    for(let i=0;i<pos.count;i++){
      const u=(pos.getX(i)+.31)/.62,v=(pos.getY(i)+.86)/1.72;
      pos.setXYZ(i,pos.getX(i)+.36,pos.getY(i)+1.65-u*.055,Math.sin(u*6.6+v*.9)*u*.085-.02);
    }
    pos.needsUpdate=true;geom.computeVertexNormals();
    const mat=skin(bannerMap,.13);mat.side=THREE.DoubleSide;mat.roughness=.90;
    solid(geom,mat,x,0,z,1,1,1,angle);
    for(let i=0;i<3;i++){
      const a=local(.022,.94+i*.65,-.002),b=local(.076,.94+i*.65,-.002);
      rod(a,b,.015,0xc3bb9d,6);
    }
  }
  nobori(-4.94,3.83,.21,0);nobori(-12.51,1.91,-.62,1);

  // A single normal texture across the frontage places beads at a consistent
  // physical scale. Thin runnels end in raised drops which catch passing lights.
  function rainBeadNormal(){
    const size=512,mask=size-1,height=new Float32Array(size*size);
    let seed=1459;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    function dab(x,y,rx,ry,peak){
      for(let py=Math.floor(y-ry);py<=Math.ceil(y+ry);py++){
        for(let px=Math.floor(x-rx);px<=Math.ceil(x+rx);px++){
          const radial=((px-x)/rx)**2+((py-y)/ry)**2;
          if(radial>=1)continue;
          const i=(py&mask)*size+(px&mask);
          height[i]=Math.max(height[i],peak*Math.sqrt(1-radial));
        }
      }
    }
    for(let i=0;i<1700;i++){
      const x=random()*size,y=random()*size,r=.51+2.04*random()**3;
      dab(x,y,r,r*(1.04+random()*.74),r*.86);
      if(i%51===0){
        const len=16+random()*55,phase=random()*Math.PI*2;
        for(let k=1;k<len;k++)dab(x+Math.sin(k*.075+phase)*k*.018,y+k,.9,1.55,.54*(1-k/len));
      }
    }
    const pixels=new Uint8Array(size*size*4);
    for(let y=0;y<size;y++)for(let x=0;x<size;x++){
      const gx=.95*(height[y*size+((x-1)&mask)]-height[y*size+((x+1)&mask)]);
      const gy=.95*(height[((y-1)&mask)*size+x]-height[((y+1)&mask)*size+x]);
      const inv=1/Math.hypot(gx,gy,1),i=(y*size+x)*4;
      pixels[i]=Math.round(127.5+127.5*gx*inv);pixels[i+1]=Math.round(127.5+127.5*gy*inv);
      pixels[i+2]=Math.round(127.5+127.5*inv);pixels[i+3]=255;
    }
    const texture=new THREE.DataTexture(pixels,size,size);
    texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.generateMipmaps=true;
    texture.magFilter=THREE.LinearFilter;texture.minFilter=THREE.LinearMipmapLinearFilter;
    texture.anisotropy=8;texture.needsUpdate=true;return texture;
  }
  const wetGlass=new THREE.MeshPhysicalMaterial({
    color:0x5c7576,roughness:.105,metalness:.015,ior:1.52,envMapIntensity:1.4,
    normalMap:rainBeadNormal(),normalScale:new THREE.Vector2(.88,.88),
    transparent:true,depthWrite:false,opacity:1
  });
  wetGlass.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      float glassFresnel = pow(1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), 3.5);
      float beadSlope = 1.0 - clamp(dot(nonPerturbedNormal, normal), 0.0, 1.0);
      diffuseColor.a = 0.045 + 0.50 * glassFresnel + 0.38 * beadSlope;
      #include <opaque_fragment>`);
  };
  function glazing(x,y,z,width,ht,yaw=0) {
    const geo=new THREE.PlaneGeometry(width,ht),uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*width/1.04+(x+z)*.83,uv.getY(i)*ht/1.04+y*.72);
    const pane=solid(geo,wetGlass,x,y,z,1,1,1,yaw);
    pane.renderOrder=2;
  }
  const windowPosts=[-11.94,-10.34,-8.90,-7.53,-6.50,-5.58,-4.28,-3.06];
  for(let i=1;i<windowPosts.length;i++){
    const left=windowPosts[i-1],right=windowPosts[i],door=i===4||i===5;
    const sill=door?.681:.951,head=2.781;
    glazing((left+right)/2,(sill+head)/2,2.612,right-left-.062,head-sill);
    for(const x of [left+.038,right-.038])box(x,(sill+head)/2,2.630,.014,head-sill,.023,0x333e39);
    box((left+right)/2,sill,2.622,right-left-.071,.018,.036,0x303d38);
  }
  glazing(-2.995,1.85,1.06,2.93,1.65,Math.PI/2);
  glazing(vx,1.53,vz+.43,1.033,1.27);
  for(const xx of [-11.93,-10.34,-8.9,-7.52,-5.59,-4.28,-3.07])box(xx-.017,1.84,2.672,.012,1.84,.012,0xa4b5a3);
  for(const xx of [-10.9,-8.48,-4.56]){
    box(xx,2.87,3.04,.044,.052,.65,zinc);
    rod([xx,2.54,2.65],[xx,2.86,3.23],.019,paleMetal,10);
  }
  for(const xx of [-7.22,-5.85]){
    box(xx,.283,2.73,.63,.022,.084,0x9caa99);
    for(let k=0;k<3;k++)box(xx,.301,2.703+k*.021,.60,.007,.005,0x455950);
  }

  // Right wall: weathered timber battens, electrical service meter, junction
  // boxes and external conduit, all in relief instead of a flat wall decal.
  for(let i=0;i<26;i++){
    const zz=-3.68+i*.124;
    if(zz> -2.75 && zz< -1.69)continue;
    box(-2.977,1.73,zz,.026,2.57,.022,i%4===0?0x738b7e:0x8c9c8b);
  }
  roundBox(.15,.44,.31,.018,0x647c73,-2.87,1.50,-3.10);
  const meter=cyl(-2.782,1.56,-3.10,.10,.10,.045,0xb5c1a9,20);meter.rotation.z=Math.PI/2;
  box(-2.750,1.55,-3.1,.02,.042,.12,ink);
  for(let i=0;i<2;i++){
    const yy=2.71+i*.09;
    rod([-2.92,1.68,-3.18-i*.08],[-2.92,yy,-3.18-i*.08],.019,paleMetal,10);
    rod([-2.92,yy,-3.18-i*.08],[-2.92,yy,-1.12+i*.13],.019,paleMetal,10);
  }
  // A side-mounted lamp box is visible on the approach to the shrine.
  roundBox(.13,.58,.82,.028,jade,-2.82,2.10,-1.04);
  const sideLogo=paint(384,224,(c,w,ht)=>{
    c.fillStyle='#eadcb2';c.fillRect(0,0,w,ht);c.fillStyle='#376d63';c.fillRect(0,0,99,ht);
    logo(c,50,85,36,'#eee2bc');c.fillStyle='#35695d';c.textAlign='center';
    c.font='bold 61px '+jp;c.fillText('営業中',239,110);c.font='bold 27px sans-serif';c.fillText('OPEN 24 H',237,163);
    diffuser(c,w,ht,1);
  });
  panel(-2.745,2.10,-1.04,.77,.52,sideLogo,Math.PI/2,.91);

  // Standing seams, weathered joints and raised inspection lantern on the roof.
  const seamMat=h.mat(0x7a9289,{roughness:.57,metalness:.33});
  for(let i=0;i<22;i++){
    const xx=-11.92+i*.415;
    box(xx,3.506,-.60,.033,.051,6.28,seamMat);
    for(const zz of [-3.51,-.55,2.23])instance(lidGeo,paleMetal,xx,3.538,zz,.023,.017,.023);
  }
  const hatchX=-6.34,hatchZ=.42;
  roundBox(2.20,.15,1.27,.035,0x455958,hatchX,3.57,hatchZ);
  for(const zz of [hatchZ-.325,hatchZ+.325]){
    const direction=Math.sign(zz-hatchZ);
    const glass=box(hatchX,3.725,zz,2.1,.049,.69,0x7d9e96,{metalness:.36,roughness:.22});
    glass.rotation.x=direction*.18;
    for(const dx of [-1.05,-.525,0,.525,1.05]){
      const frame=box(hatchX+dx,3.76,zz,.043,.040,.69,0xb1baaa);frame.rotation.x=direction*.18;
    }
    box(hatchX,3.692,zz+direction*.326,2.19,.062,.044,zinc);
  }
  box(hatchX,3.803,hatchZ,2.19,.057,.055,zinc);
  function acDetail(x,z,s){
    const fanY=4.074,r=.376*s;
    cyl(x,fanY,z,r*1.05,r*1.02,.035,0x425b56,30);
    for(let i=0;i<7;i++){
      const a=i*2*Math.PI/7;
      instance(sphere,h.mat(0x859987,{metalness:.40,roughness:.38}),x+Math.cos(a)*r*.45,fanY+.023,z+Math.sin(a)*r*.45,r*.47,.024,r*.16,-a-.43);
    }
    for(const fraction of [.30,.58,.83,1]){
      const ring=new THREE.Mesh(shape('ring-'+r+'-'+fraction,()=>new THREE.TorusGeometry(r*fraction,.009,6,36)),paleMetal);
      ring.rotation.x=Math.PI/2;ring.position.set(x,fanY+.065,z);add(ring);
    }
    for(let j=0;j<4;j++){
      const a=j*Math.PI/4,dx=Math.cos(a)*r,dz=Math.sin(a)*r;
      rod([x-dx,fanY+.072,z-dz],[x+dx,fanY+.072,z+dz],.007,silver,6);
    }
    for(let j=0;j<8;j++)box(x,3.64+j*.046,z+.54*s,1.15*s,.018,.036,0xa0ada0);
    for(const sign of [-1,1])box(x+sign*.46*s,3.53,z,.18,.13,1.20*s,ink);
  }
  acDetail(-9.35,-2.35,1.07);acDetail(-7.63,-2.35,.84);
  for(const zz of [-1.49,-1.32]){
    rod([-10.19,3.62,zz],[-11.46,3.62,zz],.041,paleMetal,14);
    rod([-11.46,3.62,zz],[-11.46,3.62,1.93],.041,paleMetal,14);
  }
  for(const zz of [-1.29,-.18,.93,1.85])box(-11.45,3.54,zz,.40,.063,.085,0x4b6058);

  // A calico under the warm canopy and the outdoor umbrella stand give the
  // close camera identifiable silhouettes among the price cards and packages.
  const catFur=h.mat(0xdfceb0,{roughness:.94}), catPatch=h.mat(0xaf7348), darkFur=h.mat(0x4c5149);
  const catX=-5.69,catZ=3.16;
  instance(sphere,catFur,catX,.35,catZ,.24,.17,.13,-.14);
  instance(sphere,catPatch,catX-.085,.415,catZ+.045,.13,.09,.072,-.3);
  instance(sphere,catFur,catX+.155,.504,catZ+.035,.127,.129,.117,-.08);
  for(const side of [-1,1]){
    const xx=catX+.155+side*.074;
    const ear=solid(shape('cat-ear',()=>new THREE.ConeGeometry(1,1,3)),side>0?catPatch:darkFur,xx,.647,catZ+.023,.052,.109,.045,-.17);
    ear.rotation.z=-side*.12;
    instance(sphere,darkFur,catX+.155+side*.053,.52,catZ+.136,.015,.012,.007);
    instance(sphere,catFur,catX+side*.123,.206,catZ+.069,.080,.037,.053);
  }
  instance(sphere,catPatch,catX+.155,.486,catZ+.151,.012,.008,.005);
  const tailCurve=new THREE.CatmullRomCurve3([
    new THREE.Vector3(catX-.18,.315,catZ+.018),new THREE.Vector3(catX-.28,.24,catZ+.05),
    new THREE.Vector3(catX-.206,.224,catZ+.133),new THREE.Vector3(catX-.09,.23,catZ+.144)]);
  add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve,16,.036,9,false),darkFur));
  const rackX=-11.72,rackZ=3.26;
  box(rackX,.245,rackZ,.36,.045,.30,zinc);
  for(const dx of [-.15,.15])for(const dz of [-.12,.12]){
    rod([rackX+dx,.22,rackZ+dz],[rackX+dx,.59,rackZ+dz],.013,paleMetal);
  }
  for(const dx of [-.15,0,.15])rod([rackX+dx,.58,rackZ-.12],[rackX+dx,.58,rackZ+.12],.011,paleMetal);
  for(const dz of [-.12,0,.12])rod([rackX-.15,.58,rackZ+dz],[rackX+.15,.58,rackZ+dz],.011,paleMetal);
  for(let j=0;j<3;j++){
    const ux=rackX-.09+j*.095,uz=rackZ+(j%2)*.08-.03;
    const cloth=lathe('umbrella',[[0,0],[.19,.06],[.65,.46],[1,.88],[.75,.95],[.05,1]],8);
    solid(cloth,h.mat([0xa1554d,0x587d77,0xb0915c][j]),ux,.27,uz,.041,.46,.048);
    rod([ux,.65,uz],[ux,.84,uz],.008,paleMetal,8);
    const grip=new THREE.Mesh(shape('umbrella-grip',()=>new THREE.TorusGeometry(.029,.009,8,13,Math.PI*1.35)),ink.isMaterial?ink:h.mat(ink));
    grip.position.set(ux+.029,.84,uz);add(grip);
  }

  const hours=paint(512,256,(c,w,ht)=>{
    c.fillStyle='#fcf1d4';c.fillRect(0,0,w,ht);c.fillStyle='#477569';c.fillRect(0,0,w,59);
    c.textAlign='center';c.fillStyle='#fff3d1';c.font='bold 33px '+jp;c.fillText('営業時間のご案内',w/2,43);
    c.fillStyle='#354b45';c.font='bold 70px sans-serif';c.fillText('00:00 – 24:00',w/2,145);
    c.font='bold 27px '+jp;c.fillText('年中無休　雨ノ森商店',w/2,213);
  });
  panel(-6.92,1.53,2.693,.37,.189,hours,0,.18);
  box(-6.91,1.411,2.69,.28,.023,.013,0x477569);
  for(const xx of [-11.94,-7.53,-5.58,-3.06]){
    for(const yy of [1.03,2.27,2.72])instance(sphere,paleMetal,xx,yy,2.676,.012,.012,.005);
  }
  const rearGrille=panel(-8.1,1.93,-3.815,1.68,.48,grille,Math.PI,0);
  for(let j=0;j<9;j++){
    const blade=box(-8.1,1.738+j*.051,-3.835,1.61,.025,.075,0x70877a);
    blade.rotation.x=.28;
  }
  roundBox(1.72,.048,.10,.012,0x5a726a,-8.1,2.2,-3.826);
  for(const yy of [2.56,2.65])rod([-11.61,yy,-3.83],[-4.12,yy,-3.83],.028,zinc,12);
  for(const xx of [-11.3,-9.6,-7.9,-6.2,-4.5])box(xx,2.60,-3.85,.052,.18,.05,0x8b9a89);

  for(const {geometry,material,transforms} of pooled.values()){
    const mesh=new THREE.InstancedMesh(geometry,material,transforms.length);
    transforms.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
    mesh.computeBoundingSphere();add(mesh);
  }
}
