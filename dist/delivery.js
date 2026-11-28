/* A local grocer's delivery van. Shape coordinates are a side elevation;
   the wheels sit inside cut-out arches on both sides of the coachwork. */
function buildDeliveryVan(kit) {
  const T=THREE, group=new T.Group(); group.name='山麓青果・配達車';
  group.position.set(-10.39,.039,6.46);group.rotation.y=-.108;kit.add(group);
  const h=createModelKit(group), {box,rod,cyl}=h;
  const paint=h.mat(0x418e85,{roughness:.26,metalness:.26});
  const ivory=h.mat(0xe9d4a1,{roughness:.32,metalness:.18});
  const chrome=h.mat(0xb3bbb1,{roughness:.21,metalness:.8}), iron=h.mat(0x28373b,{roughness:.42,metalness:.48});
  const rubber=h.mat(0x20282a,{roughness:.84}), seat=h.mat(0x654638,{roughness:.89});
  const glass=h.mat(0x7daaa8,{transparent:true,opacity:.28,roughness:.11,metalness:.18,depthWrite:false,side:T.DoubleSide});
  function mesh(geom,mat,x=0,y=0,z=0){
    const o=new T.Mesh(geom,mat);o.position.set(x,y,z);return h.add(o);
  }
  function shell(shape,z,depth,bevel,material) {
    return mesh(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,
      bevelSegments:5,curveSegments:24,steps:1}),material,0,0,z);
  }
  const lower=new T.Shape();
  lower.moveTo(-1.82,.36);lower.quadraticCurveTo(-1.94,.36,-1.94,.53);
  lower.lineTo(-1.94,1.04);lower.quadraticCurveTo(-1.92,1.12,-1.80,1.12);
  lower.lineTo(1.77,1.12);lower.quadraticCurveTo(1.91,1.08,1.94,.92);
  lower.lineTo(1.94,.52);lower.quadraticCurveTo(1.91,.37,1.80,.37);
  lower.lineTo(1.51,.37);lower.absarc(1.125,.37,.385,0,Math.PI,false);
  lower.lineTo(-.808,.37);lower.absarc(-1.19,.37,.382,0,Math.PI,false);lower.closePath();
  shell(lower,-.70,1.40,.047,paint);
  box(0,.355,0,3.5,.18,1.15,iron);
  box(.94,1.145,0,1.54,.046,1.305,h.mat(0x3f4442,{roughness:.92}));
  const rear=new T.Shape();rear.moveTo(-1.92,1.09);rear.lineTo(-1.92,1.61);
  rear.quadraticCurveTo(-1.89,1.88,-1.66,1.94);rear.quadraticCurveTo(-1.0,2.00,.12,1.965);
  rear.lineTo(.12,1.09);rear.closePath();
  shell(rear,-.70,1.40,.035,ivory);
  const side=new T.Shape();side.moveTo(.22,1.15);side.lineTo(1.72,1.15);side.lineTo(1.40,1.76);
  side.quadraticCurveTo(1.36,1.85,1.21,1.86);side.lineTo(.22,1.86);side.closePath();
  const outline=[[.16,1.12],[1.76,1.12],[1.46,1.78],[1.36,1.89],[.16,1.90],[.16,1.12]];
  for(const s of [-1,1]){
    mesh(new T.ShapeGeometry(side),glass,0,0,.701*s);
    for(let i=1;i<outline.length;i++){
      const a=outline[i-1],b=outline[i];rod([a[0],a[1],.70*s],[b[0],b[1],.70*s],i===2?.042:.031,ivory,10);
    }
    rod([.96,1.14,.705*s],[.96,1.88,.705*s],.018,iron);
    for(const y of [.93,.977])box(-.08,y,.749*s,3.45,.014,.012,ivory);
    box(-.39,1.16,.744*s,2.16,.024,.024,chrome);
    for(const x of [.14,1.75])rod([x,.57,.747*s],[x,1.11,.747*s],.007,iron);
    box(.33,1.03,.765*s,.175,.039,.048,chrome);
    const mirror=[1.42,1.36,.94*s];
    rod([1.48,1.20,.72*s],mirror,.027,iron);
    const head=mesh(new T.SphereGeometry(1,24,14),paint,...mirror);head.scale.set(.075,.119,.10);
    const mirrorGlass=mesh(new T.CircleGeometry(1,24),chrome,mirror[0]-.057,mirror[1],mirror[2]);
    mirrorGlass.rotation.y=-Math.PI/2;mirrorGlass.scale.set(.083,.090,1);
  }
  const wind=new T.BufferGeometry();
  wind.setAttribute('position',new T.Float32BufferAttribute([1.785,1.125,-.676,1.785,1.125,.676,1.435,1.852,.676,1.435,1.852,-.676],3));
  wind.setIndex([0,2,1,0,3,2]);wind.computeVertexNormals();mesh(wind,glass);
  for(const s of [-1,1]){
    const mount=[1.73,1.17,s*.39],joint=[1.63,1.39,s*.21];
    rod(mount,joint,.012,iron,8);rod([1.605,1.44,s*.03],[1.645,1.36,s*.37],.014,rubber,8);
    const cushion=box(.59,1.18,.36*s,.46,.088,.43,seat);cushion.rotation.z=.06;
    const back=box(.38,1.37,.36*s,.115,.40,.43,seat);back.rotation.z=.12;
    for(const dz of [-.13,-.065,0,.065,.13])rod([.431,1.25,.36*s+dz],[.396,1.54,.36*s+dz],.007,0x95755a,6);
    box(.34,1.61,.36*s,.105,.12,.26,seat);
  }
  box(1.49,1.203,0,.31,.11,1.31,iron);
  box(1.42,1.292,.32,.20,.098,.29,rubber);
  rod([1.437,1.23,.37],[1.16,1.28,.37],.031,iron);
  rod([1.45,1.79,0],[1.40,1.70,0],.012,iron);
  box(1.39,1.69,0,.046,.071,.225,rubber);
  const steering=mesh(new T.TorusGeometry(.128,.016,12,32),rubber,1.16,1.28,.37);
  steering.rotation.y=Math.PI/2;steering.rotation.x=.34;
  for(const [y,z] of [[1.35,.46],[1.35,.28],[1.16,.37]])rod([1.16,1.28,.37],[1.16,y,z],.009,chrome);
  const roofLine=new T.Shape();roofLine.moveTo(-1.84,1.87);roofLine.quadraticCurveTo(-1.70,2.05,-1.42,2.02);
  roofLine.lineTo(1.26,2.02);roofLine.quadraticCurveTo(1.46,2.00,1.49,1.87);
  roofLine.lineTo(1.38,1.86);roofLine.lineTo(-1.84,1.87);
  shell(roofLine,-.70,1.40,.041,ivory);
  for(const s of [-1,1])rod([-1.77,1.89,.742*s],[1.41,1.89,.742*s],.023,chrome,12);
  // Revolved tyre shoulders and pressed-steel wheels, with open accent slots.
  const profile=[[.17,-.095],[.238,-.118],[.305,-.116],[.345,-.087],[.355,-.043],[.355,.045],[.344,.085],[.305,.114],[.242,.119],[.17,.092],[.17,-.095]];
  const tyreGeometry=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),80);
  // Model the water channels between chevron blocks, including their sloping shoulders.
  function tyreTread(){
    const positions=[],indices=[],repeats=46,period=2*Math.PI/repeats;
    const outline=[[-.46,-.31],[-.35,-.50],[.34,-.50],[.47,-.28],[.45,.31],[.33,.50],[-.34,.50],[-.46,.31]];
    for(let i=0;i<repeats;i++)for(let row=0;row<4;row++){
      const side=row<2?-1:1,centerZ=(row-1.5)*.044;
      const ring=(inset,depth)=>{
        const base=positions.length/3;
        for(const [along,across] of outline){
          const z=centerZ+.039*inset*across;
          const a=(i+.35*(row%2)+inset*(along*.83+across*side*.37))*period;
          const shoulder=Math.max(0,(Math.abs(z)-.04)/.048);
          const r=.355-.011*shoulder*shoulder+depth;
          positions.push(r*Math.cos(a),r*Math.sin(a),z);
        }
        return base;
      };
      const bottom=ring(1,-.001),shoulderRow=row===0 || row===3;
      const bevel=shoulderRow?ring(.94,.0033):bottom,top=ring(.78,.0052);
      const layers=shoulderRow?[[bottom,bevel],[bevel,top]]:[[bottom,top]];
      for(let j=0;j<8;j++){
        const k=(j+1)%8;
        for(const [a,b] of layers)indices.push(a+j,a+k,b+j,b+j,a+k,b+k);
      }
      for(let j=1;j<7;j++)indices.push(top,top+j,top+j+1);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setIndex(indices);g.computeVertexNormals();return g;
  }
  const tread=tyreTread(),treadRubber=h.mat(0x2b3030,{roughness:.70});
  const rimFace=new T.Shape();rimFace.absarc(0,0,.232,0,Math.PI*2,false);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,hole=new T.Path();
    hole.absellipse(.177*Math.cos(a),.177*Math.sin(a),.033,.015,0,Math.PI*2,true,a+Math.PI/2);
    rimFace.holes.push(hole);
  }
  const pressedSteel=new T.ExtrudeGeometry(rimFace,{depth:.006,bevelEnabled:true,bevelSize:.0023,bevelThickness:.0022,bevelSegments:2,curveSegments:9});
  const bead=new T.TorusGeometry(.235,.008,8,72);
  const lugs=new T.CylinderGeometry(.016,.019,.019,6);
  const hubProfile=[[.001,.009],[.047,.014],[.091,.007],[.108,-.003],[.12,-.012],[.125,-.016]];
  const stamp=new T.LatheGeometry(hubProfile.reverse().map(([a,b])=>new T.Vector2(a,b)),64);
  for(const x of [-1.19,1.125])for(const s of [-1,1]){
    const w=mesh(tyreGeometry,rubber,x,.355,.65*s);w.rotation.x=Math.PI/2;
    mesh(tread,treadRubber,x,.355,.65*s);
    const drum=cyl(x,.355,.731*s,.218,.218,.013,iron,48);drum.rotation.x=Math.PI/2;
    const rim=mesh(pressedSteel,ivory,x,.355,.760*s);rim.rotation.y=s>0?0:Math.PI;
    mesh(bead,chrome,x,.355,.766*s);
    const hub=mesh(stamp,chrome,x,.355,.793*s);hub.rotation.x=s*Math.PI/2;
    for(let j=0;j<4;j++){
      const a=Math.PI*(.25+j*.5);
      const lug=mesh(lugs,chrome,x+.14*Math.cos(a),.355+.14*Math.sin(a),.779*s);
      lug.rotation.x=s*Math.PI/2;
    }
  }
  // Radiator louvers, fluted headlamps and enamel license plate.
  function headlampCrystal(){
    const pos=[.019,0,0],index=[],rings=22,segments=88;
    for(let ring=1;ring<=rings;ring++){
      const t=ring/rings,r=.144*t;
      for(let j=0;j<segments;j++){
        const a=j*2*Math.PI/segments,y=r*Math.cos(a),z=r*Math.sin(a);
        const fluting=.0035*(.5+.5*Math.cos(z*610))*(1-t*t)*(1-Math.exp(-t*9));
        pos.push(.019*(1-t*t)+fluting,y,z);
      }
    }
    for(let j=0;j<segments;j++)index.push(0,1+j,1+(j+1)%segments);
    for(let i=1;i<rings;i++)for(let j=0;j<segments;j++){
      const k=(j+1)%segments,a=1+(i-1)*segments,b=a+segments;
      index.push(a+j,b+j,b+k,a+j,b+k,a+k);
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();return g;
  }
  const lampCrystal=headlampCrystal(),lampGlass=h.mat(0xe1debe,{emissive:0xf9cd85,emissiveIntensity:.78,roughness:.13,metalness:.14});
  const lampSeal=new T.TorusGeometry(.149,.0047,8,80);
  for(const s of [-1,1]){
    const z=.48*s;
    const bezel=cyl(1.934,.81,z,.171,.167,.073,chrome,36);bezel.rotation.z=-Math.PI/2;
    mesh(lampCrystal,lampGlass,1.974,.81,z);
    const seal=mesh(lampSeal,chrome,1.975,.81,z);seal.rotation.y=Math.PI/2;
    box(1.933,.58,z,.052,.066,.115,h.mat(0xcd7133,{emissive:0xbe5722,emissiveIntensity:.35}));
    box(-1.951,.77,z*1.2,.04,.19,.081,h.mat(0x9d3431,{emissive:0xc63d30,emissiveIntensity:.31}));
  }
  box(1.990,.79,0,.030,.245,.59,iron);for(let i=0;i<5;i++)box(2.009,.695+i*.041,0,.019,.014,.54,chrome);
  for(const x of [-1.965,1.963])box(x,.437,0,.112,.100,1.4,chrome);
  function faceMap(draw,w=768,ht=256){
    const c=document.createElement('canvas');c.width=w;c.height=ht;draw(c.getContext('2d'),w,ht);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
    return new T.MeshStandardMaterial({map:t,transparent:true,alphaTest:.17,roughness:.44,depthWrite:false,side:T.DoubleSide});
  }
  const letters=faceMap((c,w,ht)=>{
    c.fillStyle='#306963';c.textAlign='center';c.beginPath();c.arc(97,125,75,0,Math.PI*2);c.fill();
    c.strokeStyle='#efd7a1';c.lineWidth=10;c.lineJoin='round';c.beginPath();c.moveTo(42,152);c.lineTo(87,82);c.lineTo(115,129);c.lineTo(134,102);c.lineTo(153,150);c.stroke();
    c.font='bold 93px "Yu Mincho","SimSun",serif';c.fillText('山 麓 青 果',459,140,510);
    c.font='500 29px Georgia';c.fillText('Y A M A R O K U     D E L I V E R Y',459,193);
  });
  for(const s of [-1,1]){
    const l=mesh(new T.PlaneGeometry(1.61,.55),letters,-.89,1.51,.740*s);if(s<0)l.rotation.y=Math.PI;
  }
  const reg=faceMap((c,w,ht)=>{c.fillStyle='#ecbd66';c.fillRect(0,0,w,ht);c.fillStyle='#263c36';c.textAlign='center';c.font='bold 22px sans-serif';c.fillText('雨 森  480',w/2,27);c.font='bold 52px sans-serif';c.fillText('12-07',w/2,80);},180,90);
  for(const s of [-1,1]){
    const plate=mesh(new T.PlaneGeometry(.39,.20),reg,1.999*s,.53,0);plate.rotation.y=s*Math.PI/2;
  }
  // Recessed roof rack carries two strapped slatted produce crates.
  for(const s of [-1,1]){
    for(const x of [-1.24,-.23])rod([x,2.01,.52*s],[x,2.13,.52*s],.027,chrome);
    rod([-1.51,2.18,.55*s],[.05,2.18,.55*s],.025,chrome);
  }
  for(let x=-1.45;x<.05;x+=.27)rod([x,2.10,-.55],[x,2.10,.55],.028,chrome);
  for(const [x,z] of [[-1.04,.16],[-.40,-.14]]){
    const wood=h.mat(0x9f8053);
    for(const dz of [-.30,.30])for(let i=0;i<3;i++)box(x,2.15+i*.061,z+dz,.56,.046,.026,wood);
    for(const dx of [-.27,.27])for(let i=0;i<3;i++)box(x+dx,2.15+i*.061,z,.022,.046,.60,wood);
    for(let ix=0;ix<3;ix++)for(let iz=0;iz<3;iz++){
      const fruit=mesh(new T.SphereGeometry(.089,12,8),h.mat((ix+iz)%2?0xc78b38:0xc5803e),x+(ix-1)*.15,2.23,z+(iz-1)*.16);fruit.scale.y=.88;
    }
    for(const dx of [-.16,.16])rod([x+dx,2.31,z-.32],[x+dx,2.31,z+.32],.013,iron,8);
  }
}
