(() => {
  const canvas = document.querySelector('#world'), notice = document.querySelector('#notice');
  try { start(); } catch (error) {
    console.error(error);
    notice.hidden=false;
    notice.textContent= /WebGL|context/i.test(error.message)
      ? '此浏览器未能启动 WebGL。请启用硬件加速，或用 Chrome、Edge 打开。'
      : '场景未能完整载入，请确认所有场景文件位于同一目录，再刷新。';
  }

  function start() {
    const renderer = new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
    renderer.setClearColor(0x162933,0);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    const scene=new THREE.Scene(),model=new THREE.Group(); scene.add(model);
    const camera=new THREE.PerspectiveCamera(34,1,.075,220);
    const mobile=window.matchMedia('(max-width:780px)');
    const reduced=window.matchMedia('(prefers-reduced-motion:reduce)');
    const sky=new THREE.HemisphereLight(0xb3cbef,0x425057,.67);
    scene.add(sky);
    const key=new THREE.DirectionalLight(0xb3cafa,.78);
    key.position.set(-13,26,17);scene.add(key);key.castShadow=true;
    Object.assign(key.shadow.camera,{left:-23,right:23,top:21,bottom:-21,near:1,far:83});
    const shadowSize=Math.min(4096,renderer.capabilities.maxTextureSize);
    key.shadow.mapSize.set(shadowSize,shadowSize);key.shadow.normalBias=.010;key.shadow.bias=-.00016;
    addEnvironment(renderer,scene);
    const rim=new THREE.DirectionalLight(0x8ab7ed,1.18);rim.position.set(12,17,-16);scene.add(rim);
    THREE.RectAreaLightUniformsLib.init();
    function area(color,intensity,width,height,position,aim) {
      const light=new THREE.RectAreaLight(color,intensity,width,height);
      light.position.set(...position);light.lookAt(...aim);scene.add(light);
    }
    area(0xffce94,8.4,3.8,1.60,[-9.59,1.78,2.69],[-9.59,.42,6.4]);
    area(0xffdeab,6.5,3.30,1.58,[-5.57,1.77,2.69],[-5.57,.42,6.4]);
    area(0xffbd78,16.5,8.48,.24,[-7.52,2.80,3.34],[-7.52,.11,5.9]);
    area(0xc4ecff,11.7,.79,1.19,[-3.56,1.53,3.53],[-3.56,.37,6.4]);
    const stoneLights=[[3.05,2.33,.16,5.4],[5.99,2.44,1.31,3.2],[1.57,1.39,2.83,2.6],[5.28,1.50,4.27,3.0]];
    for(const [x,y,z,power] of stoneLights){
      const lantern=new THREE.PointLight(0xffb46c,power,5.5,2);
      lantern.position.set(x,y,z);scene.add(lantern);
    }
    const hallLight=new THREE.PointLight(0xffb777,17,10,2);hallLight.position.set(6.0,4.9,-2.75);scene.add(hallLight);
    const kit=createModelKit(model);
    buildStreet(kit);buildDeliveryVan(kit);buildStore(kit);buildShrine(kit);
    buildMountainForest(kit);hangPaperLanterns(kit);
    batchStaticMeshes(model);
    model.traverse(o=>{if(o.isMesh && !Array.isArray(o.material) && !o.material.transparent && o.material.isMeshStandardMaterial){
      o.castShadow=true;o.receiveShadow=true;
    }});
    key.shadow.autoUpdate=false;key.shadow.needsUpdate=true;

    // A soft contact shadow anchors the cutaway island in the gallery background.
    const shadowCanvas=document.createElement('canvas'); shadowCanvas.width=shadowCanvas.height=128;
    const g=shadowCanvas.getContext('2d'),grad=g.createRadialGradient(64,64,6,64,64,64);
    grad.addColorStop(0,'rgba(3,10,17,.84)');grad.addColorStop(.48,'rgba(4,12,19,.67)');grad.addColorStop(1,'rgba(4,12,19,0)');
    g.fillStyle=grad;g.fillRect(0,0,128,128);
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(44,30),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));
    shadow.rotation.x=-Math.PI/2;shadow.position.set(0,-1.65,.4);scene.add(shadow);
    const water=createWetStreetReflection(kit.wetAsphalt,renderer.capabilities.maxTextureSize);scene.add(water.mirror);

    const weather=makeWeather(scene), rainButton=document.querySelector('#rain'), orbitButton=document.querySelector('#orbit');
    let rainy=!reduced.matches, auto=false,lightingChanged=true;
    function setRain(value){rainy=value;weather.group.visible=value;water.state.stormStrength.value=value?1:0;water.mirror.userData.refresh=true;lightingChanged=true;rainButton.setAttribute('aria-pressed',String(value));}
    function setAuto(value){auto=value;orbitButton.setAttribute('aria-pressed',String(value));}
    setRain(rainy);
    rainButton.addEventListener('click',()=>setRain(!rainy));
    orbitButton.addEventListener('click',()=>{transition=null;setAuto(!auto);});

    const target=new THREE.Vector3(0,2.3,0);
    const presets={
      all:{target:[0,2.4,0],yaw:.34,pitch:.45,radius:46,span:35.5},
      shop:{target:[-7.1,2.15,1.0],yaw:.30,pitch:.26,radius:18.8,span:14.3},
      shrine:{target:[6.0,3.7,-2.1],yaw:.35,pitch:.39,radius:24.4,span:17.2},
      road:{target:[-7.32,.52,3.47],yaw:.31,pitch:.375,radius:12.6,span:11.35,
        portrait:{target:[-5.25,.59,3.7],yaw:.26,pitch:.30,radius:13.5,detail:true}},
      iron:{target:[-7.49,.057,7.81],yaw:.80,pitch:.51,radius:1.30,detail:true},
      goods:{target:[-3.56,1.49,3.48],yaw:.16,pitch:.085,radius:2.84,detail:true},
      steps:{target:[4.06,.96,1.85],yaw:-.965,pitch:.62,radius:2.48,detail:true},
      leaves:{target:[2.28,6.46,.91],yaw:.25,pitch:.416,radius:1.66,detail:true}
    };
    let yaw=.32,pitch=.47,radius=44,selected='all',transition=null;
    function presetRadius(p){
      if(p.detail)return p.radius;
      const tanFov=Math.tan(THREE.MathUtils.degToRad(camera.fov)/2);
      return Math.max(p.radius,p.span/(2*tanFov*camera.aspect));
    }
    function linkedView(){const name=location.hash.slice(1);return Object.hasOwn(presets,name)?name:'all';}
    selected=linkedView();
    function view(name,immediate=false) {
      const saved=presets[name],p=camera.aspect<.82 && saved.portrait?saved.portrait:saved;
      selected=name;setAuto(false);
      document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===name)));
      const newTarget=new THREE.Vector3(...p.target),newRadius=presetRadius(p);
      if(immediate || reduced.matches){target.copy(newTarget);yaw=p.yaw;pitch=p.pitch;radius=newRadius;transition=null;return;}
      const dy=Math.atan2(Math.sin(p.yaw-yaw),Math.cos(p.yaw-yaw));
      transition={t:0,from:target.clone(),to:newTarget,angle:yaw,dy,p0:pitch,p1:p.pitch,r0:radius,r1:newRadius};
    }
    const detailViews=document.querySelector('#detail-views');
    document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{
      const name=b.dataset.view;detailViews.open=false;view(name);
      try{history.replaceState(null,'','#'+name);}catch(e){location.hash=name;}
    }));
    document.addEventListener('pointerdown',e=>{if(!detailViews.contains(e.target))detailViews.open=false;});
    document.addEventListener('keydown',e=>{if(e.key==='Escape' && detailViews.open){detailViews.open=false;detailViews.querySelector('summary').focus();}});
    window.addEventListener('hashchange',()=>view(linkedView()));
    function resize(){
      const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
      const pixelRatio=Math.min(Math.max(devicePixelRatio||1,1.55),2.5,Math.sqrt(7200000/(w*h)));
      renderer.setDrawingBufferSize(w,h,pixelRatio);water.resize(canvas.width,canvas.height);camera.aspect=w/h;
      camera.fov=mobile.matches?38:34;camera.updateProjectionMatrix();
      if(selected)view(selected,true);
    }
    window.addEventListener('resize',resize);resize();
    function moveCamera() {
      const horizontal=radius*Math.cos(pitch);
      camera.position.set(target.x+horizontal*Math.sin(yaw),target.y+radius*Math.sin(pitch),target.z+horizontal*Math.cos(yaw));
      camera.lookAt(target);
    }
    function manual(){transition=null;setAuto(false);}
    function zoom(factor){radius=THREE.MathUtils.clamp(radius*factor,.38,Math.max(85,presetRadius(presets.all)*1.75));}
    const ray=new THREE.Raycaster();
    canvas.addEventListener('dblclick',e=>{
      if(e.button!==0)return;
      const rect=canvas.getBoundingClientRect();
      ray.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera);
      const hit=ray.intersectObject(model,true).find(x=>x.object.isMesh && !x.object.isSprite);
      if(!hit)return;
      manual();selected=null;
      document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed','false'));
      const newRadius=Math.max(.45,Math.min(radius*.52,10.0));
      if(reduced.matches){target.copy(hit.point);radius=newRadius;return;}
      transition={t:0,from:target.clone(),to:hit.point,angle:yaw,dy:0,p0:pitch,p1:pitch,r0:radius,r1:newRadius};
    });
    function pan(dx,dy){
      const k=radius*2*Math.tan(THREE.MathUtils.degToRad(camera.fov)/2)/canvas.clientHeight;
      target.x+=(-Math.cos(yaw)*dx-Math.sin(yaw)*Math.sin(pitch)*dy)*k;
      target.z+=(Math.sin(yaw)*dx-Math.cos(yaw)*Math.sin(pitch)*dy)*k;
      target.y+=Math.cos(pitch)*dy*k;
      target.clamp(new THREE.Vector3(-18,-1,-12),new THREE.Vector3(18,14,13));
    }
    function rotate(dx,dy){yaw-=dx*.006;pitch=THREE.MathUtils.clamp(pitch+dy*.005,.035,1.36);}
    const touches=new Map();
    canvas.addEventListener('contextmenu',e=>e.preventDefault());
    canvas.addEventListener('pointerdown',e=>{manual();canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});});
    canvas.addEventListener('pointermove',e=>{
      const p=touches.get(e.pointerId);if(!p) return;
      const dx=e.clientX-p.x,dy=e.clientY-p.y;
      if(touches.size===2){
        const other=[...touches.entries()].find(([id])=>id!==e.pointerId)[1];
        const oldDistance=Math.hypot(p.x-other.x,p.y-other.y),newDistance=Math.hypot(e.clientX-other.x,e.clientY-other.y);
        if(newDistance>4 && oldDistance>4)zoom(oldDistance/newDistance);
        pan(dx/2,dy/2);
      }else if(touches.size===1){if(e.buttons===2 || e.buttons===4 || e.shiftKey)pan(dx,dy);else rotate(dx,dy);}
      p.x=e.clientX;p.y=e.clientY;
    });
    const release=e=>touches.delete(e.pointerId);
    canvas.addEventListener('lostpointercapture',release);canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
    canvas.addEventListener('wheel',e=>{e.preventDefault();manual();zoom(Math.exp(THREE.MathUtils.clamp(e.deltaY*(e.deltaMode===1?14:1),-180,180)*.0014));},{passive:false});
    canvas.addEventListener('keydown',e=>{
      const controls={ArrowLeft:()=>rotate(-12,0),ArrowRight:()=>rotate(12,0),ArrowUp:()=>rotate(0,10),ArrowDown:()=>rotate(0,-10),'+':()=>zoom(.9),'=':()=>zoom(.9),'-':()=>zoom(1.1),Home:()=>view('all')};
      if(controls[e.key]){e.preventDefault();manual();controls[e.key]();}
    });
    reduced.addEventListener('change',()=>{if(reduced.matches){setRain(false);setAuto(false);}});
    canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();notice.hidden=false;notice.textContent='图形渲染已中断，刷新页面可重新打开场景。';});
    const renderClose=createInspectionLens(renderer);
    let last=performance.now(),first=true;
    const lastPosition=new THREE.Vector3(),lastOrientation=new THREE.Quaternion(),lastProjection=new THREE.Matrix4();
    function draw(now){
      const elapsed=Math.max(0,(now-last)/1000),dt=Math.min(elapsed,.09);last=now;
      if(transition){const a=transition;a.t=Math.min(a.t+elapsed/.85,1);const s=a.t*a.t*(3-2*a.t);
        target.lerpVectors(a.from,a.to,s);yaw=a.angle+a.dy*s;pitch=THREE.MathUtils.lerp(a.p0,a.p1,s);radius=THREE.MathUtils.lerp(a.r0,a.r1,s);if(a.t>=1)transition=null;
      }else if(auto){yaw+=dt*.115;}
      if(rainy){weather.update(dt);water.state.stormTime.value+=dt;}
      moveCamera();
      if(first || lightingChanged || rainy || !lastPosition.equals(camera.position) || !lastOrientation.equals(camera.quaternion) || !lastProjection.equals(camera.projectionMatrix)){
        if(renderClose && radius<6.)renderClose(scene,camera,radius);
        else renderer.render(scene,camera);
        lightingChanged=false;
        lastPosition.copy(camera.position);lastOrientation.copy(camera.quaternion);lastProjection.copy(camera.projectionMatrix);
      }
      if(first){first=false;notice.hidden=true;document.documentElement.dataset.ready='true';}
    }
    moveCamera();draw(last);renderer.setAnimationLoop(draw);
  }

  // A small floating-point light probe gives galvanized metal, glazing and enamel
  // distinct reflections when the work is examined from the back or the side.
  function addEnvironment(renderer,scene){
    const w=256,h=128,pixels=new Uint16Array(w*h*4);
    const sources=[
      {u:.56,v:.56,w:.13,h:.016,c:[1.46,.83,.38]},
      {u:.20,v:.62,w:.026,h:.14,c:[.45,.67,.81]},
      {u:.79,v:.72,w:.068,h:.032,c:[.22,.40,.71]}
    ];
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const v=y/h,u=x/w,sky=Math.max(0,(v-.38)*1.35);
      const col=[.032+.14*sky,.047+.24*sky,.07+.38*sky];
      for(const s of sources){
        const du=Math.min(Math.abs(u-s.u),1-Math.abs(u-s.u))/s.w,dv=(v-s.v)/s.h;
        const e=Math.exp(-du*du-dv*dv);for(let k=0;k<3;k++)col[k]+=s.c[k]*e;
      }
      const idx=4*(y*w+x);for(let k=0;k<3;k++)pixels[idx+k]=THREE.DataUtils.toHalfFloat(col[k]);
      pixels[idx+3]=THREE.DataUtils.toHalfFloat(1);
    }
    const texture=new THREE.DataTexture(pixels,w,h,THREE.RGBAFormat,THREE.HalfFloatType);
    texture.mapping=THREE.EquirectangularReflectionMapping;texture.needsUpdate=true;
    const pmrem=new THREE.PMREMGenerator(renderer);
    scene.environment=pmrem.fromEquirectangular(texture).texture;texture.dispose();pmrem.dispose();
  }

  function hangPaperLanterns(kit) {
    const A=new THREE.Vector3(1.35,3.8,3.48),B=new THREE.Vector3(4.7,6.5,-4.5);
    kit.rod([A.x,.35,A.z],A.toArray(),.045,0x473b32);
    kit.rod([B.x,2.7,B.z],B.toArray(),.045,0x473b32);
    const position=t=>A.clone().lerp(B,t).add(new THREE.Vector3(0,-.65*Math.sin(Math.PI*t),0));
    let prior=A;
    for(let k=1;k<=16;k++){
      const p=position(k/16);kit.rod(prior.toArray(),p.toArray(),.012,0x403b36,5);prior=p;
    }
    const silhouette=[];
    for(let i=0;i<=48;i++){
      const u=i/48,y=-1+2*u;
      silhouette.push(new THREE.Vector2((.40+.60*Math.pow(Math.max(0,Math.sin(Math.PI*u)),.62))*(1-.035*Math.cos(u*26*Math.PI)),y));
    }
    const globe=new THREE.LatheGeometry(silhouette,42);
    const colors=[0xf07952,0xffcb87,0xf99870];
    for(let k=0;k<7;k++){
      const p=position((k+.58)/7.2);const y=p.y-.37;
      kit.rod(p.toArray(),[p.x,p.y-.16,p.z],.012,0x463d36,5);
      const bulb=new THREE.Mesh(globe,kit.mat(colors[k%3],{emissive:colors[k%3],emissiveIntensity:.65}));
      bulb.scale.set(.19,.252,.19);bulb.position.set(p.x,y,p.z);kit.add(bulb);
      kit.cyl(p.x,y+.218,p.z,.11,.13,.055,0x493d36);
      kit.cyl(p.x,y-.218,p.z,.13,.11,.05,0x493d36);
      kit.rod([p.x,y-.35,p.z],[p.x,y-.23,p.z],.010,0xc19151,10);
      kit.cyl(p.x,y-.361,p.z,.012,.026,.062,0xba6146,14);
      kit.glow(p.x,y,p.z,1.03,colors[k%3],.38);
    }
  }

  function makeWeather(scene){
    const group=new THREE.Group();scene.add(group);
    const count=390,data=new Float32Array(count*6);
    let seed=48271;function rand(){seed=seed*16807%2147483647;return seed/2147483647;}
    for(let i=0;i<count;i++){const j=i*6;data[j]=(rand()-.5)*29;
      data[j+1]=rand()*12;data[j+2]=(rand()-.5)*18;data[j+3]=data[j]-.034;data[j+4]=data[j+1]+.11+rand()*.12;data[j+5]=data[j+2]+.028;}
    const geom=new THREE.BufferGeometry(),pos=new THREE.BufferAttribute(data,3).setUsage(THREE.DynamicDrawUsage);geom.setAttribute('position',pos);
    const lines=new THREE.LineSegments(geom,new THREE.LineBasicMaterial({color:0xbed9de,blending:THREE.AdditiveBlending,transparent:true,opacity:.13,depthWrite:false}));lines.frustumCulled=false;group.add(lines);
    function update(dt){
      for(let i=0;i<count;i++){const j=i*6;const dy=dt*7.1;
        data[j+1]-=dy;data[j+4]-=dy;if(data[j+1]<0){data[j+1]+=12;data[j+4]+=12;}}
      pos.needsUpdate=true;

    }
    return {group,update};
  }
})();
