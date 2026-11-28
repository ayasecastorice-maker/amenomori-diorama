/* Metres and the street's local UV frame are shared by the puddles, roughness and ripples. */
function createRoadFilm(width,depth,rear){
  const w=2048,h=384,pixels=new Uint8Array(w*h*4);
  const clamp=x=>Math.min(1,Math.max(0,x));
  const smooth=x=>x*x*(3-2*x);
  function hash(x,y){
    let n=Math.imul(x,1597334677)^Math.imul(y,3812015801);
    n=Math.imul(n^(n>>>16),2246822519);
    return ((n^(n>>>13))>>>0)/4294967296;
  }
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);
    return THREE.MathUtils.lerp(THREE.MathUtils.lerp(hash(i,j),hash(i+1,j),u),
      THREE.MathUtils.lerp(hash(i,j+1),hash(i+1,j+1),u),v);
  }
  const basins=[[-7.1,7.5,4.9,1.26],[-11.8,6.25,2.6,.78],[-3.5,6.4,1.8,.87],
    [3.85,7.38,2.6,.95],[9.8,6.83,3.25,.97],[.1,8.45,1.9,.52]];
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=((i+.5)/w-.5)*width,z=rear+(1-(j+.5)/h)*depth;
    const micro=hash(i,j),med=noise(x*2.65+7.5,z*4.1);
    const relief=(noise(x*.58,z*1.57)-.5)*.61+(med-.5)*.21+(noise(x*9,z*13)-.5)*.066;
    let hollow=.56-Math.abs(z-5.14)*1.77;
    for(const [cx,cz,a,b] of basins){
      const xx=(x-cx)/a,zz=(z-cz)/b;
      hollow=Math.max(hollow,.70-.51*(xx*xx+zz*zz));
    }
    const fill=smooth(clamp((hollow+relief-.13)*2.28));
    const aggregate=clamp(.45+med*.23+micro*.11);
    const rough=THREE.MathUtils.lerp(aggregate,.046+med*.068,fill);
    const n=4*(j*w+i);
    pixels[n]=Math.round(fill*255);pixels[n+1]=Math.round(rough*255);
    pixels[n+2]=Math.round(med*255);pixels[n+3]=255;
  }
  const texture=new THREE.DataTexture(pixels,w,h);
  texture.generateMipmaps=true;texture.magFilter=THREE.LinearFilter;
  texture.minFilter=THREE.LinearMipmapLinearFilter;texture.anisotropy=8;texture.needsUpdate=true;
  return texture;
}

function createWetStreetReflection(asphalt,maxTextureSize){
  const mirror=new THREE.Reflector(asphalt.geometry,{textureWidth:1024,textureHeight:640,clipBias:.001,multisample:0});
  mirror.position.copy(asphalt.position);mirror.rotation.copy(asphalt.rotation);
  mirror.renderOrder=-100;mirror.material.colorWrite=false;mirror.material.depthWrite=false;
  const rt=mirror.getRenderTarget();
  rt.texture.generateMipmaps=true;rt.texture.minFilter=THREE.LinearMipmapLinearFilter;
  const state={
    stormTime:{value:0},stormStrength:{value:0},
    streetReflection:{value:rt.texture},streetMatrix:mirror.material.uniforms.textureMatrix,
    reflectionTexel:{value:new THREE.Vector2(1/1024,1/640)}
  };
  const material=asphalt.material;
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,state);
    shader.vertexShader=shader.vertexShader.replace('#include <common>',`
      #include <common>
      uniform mat4 streetMatrix;
      varying vec4 vStreetMirror;
      varying vec3 vRoadPosition;
    `).replace('#include <project_vertex>',`
      #include <project_vertex>
      vStreetMirror=streetMatrix*vec4(position,1.);
      vRoadPosition=(modelMatrix*vec4(transformed,1.)).xyz;
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
      #include <common>
      uniform sampler2D streetReflection;
      uniform float stormTime,stormStrength;
      uniform vec2 reflectionTexel;
      varying vec4 vStreetMirror;
      varying vec3 vRoadPosition;
      float cellRand(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec2 dropSlope(vec2 p,float clock){
        vec2 cell=floor(p);
        float seed=cellRand(cell);
        vec2 center=.35+.30*vec2(seed,cellRand(cell+17.2));
        vec2 delta=fract(p)-center;
        float r=length(delta),age=fract(clock*(.64+.33*seed)+cellRand(cell+4.1));
        float offset=r-age*.35;
        float train=exp(-offset*offset*730.)*cos(offset*111.);
        float fade=smoothstep(.015,.09,age)*(1.-smoothstep(.64,1.,age))*(1.-smoothstep(.27,.36,r));
        return delta/max(.023,r)*train*fade;
      }
      vec3 reflectionSample(vec2 uv,float lod){
        vec4 sampleColor=texture2D(streetReflection,clamp(uv,vec2(.002),vec2(.998)),lod);
        return sampleColor.rgb+(1.-sampleColor.a)*vec3(.065,.094,.129);
      }
    `).replace('#include <map_fragment>',`
      #include <map_fragment>
      vec4 waterTexture=texture2D(roughnessMap,vRoughnessMapUv);
      float film=waterTexture.r;
      diffuseColor.rgb*=mix(.88,.47,film);
    `).replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      // Light sources already appear in the water layer through the mirrored camera.
      reflectedLight.directSpecular*=mix(.58,.045,film);
    `).replace('#include <opaque_fragment>',`
      vec2 p=vRoadPosition.xz;
      // A centimetre-scale aggregate normal breaks reflections around each puddle.
      vec2 slope=vec2(sin(p.x*53.+sin(p.y*81.))*cos(p.y*29.),
                      sin(p.y*73.+p.x*21.)*cos(p.x*41.))*(.0025+.008*(1.-film));
      slope+=film*vec2(.004*sin(p.x*14.+p.y*32.)+.003*sin(p.x*51.-p.y*8.),
                         .010*cos(p.y*47.+p.x*6.+sin(p.x*5.1))+.006*sin(p.y*21.-p.x*10.));
      float fine=1.-smoothstep(.02,.15,length(fwidth(p)));
      vec2 rainWave=dropSlope(p*2.75,stormTime)+.65*dropSlope(p*3.8+3.51,stormTime*1.19);
      slope=(slope+rainWave*.032*stormStrength*film)*fine;
      vec3 eye=normalize(cameraPosition-vRoadPosition);
      float nv=clamp(eye.y,0.,1.);
      vec3 outgoing=reflect(-eye,vec3(0.,1.,0.));
      vec3 tilted=reflect(-eye,normalize(vec3(slope.x,1.,slope.y)));
      vec3 deltaView=mat3(viewMatrix)*(tilted-outgoing);
      vec2 uv=vStreetMirror.xy/vStreetMirror.w + vec2(deltaView.x,-deltaView.y)*.25;
      float blur=1.3+18.*pow(roughnessFactor,1.35);
      float lod=.2+roughnessFactor*2.0;
      vec2 dx=vec2(blur*reflectionTexel.x,0.);
      vec2 dy=vec2(0.,blur*(1.6+1.2*(1.-nv))*reflectionTexel.y);
      vec3 puddleRadiance=reflectionSample(uv,lod)*.20;
      puddleRadiance+=.12*(reflectionSample(uv+dy,lod)+reflectionSample(uv-dy,lod));
      puddleRadiance+=.08*(reflectionSample(uv+2.*dy+.35*dx,lod)+reflectionSample(uv-2.*dy-.35*dx,lod));
      puddleRadiance+=.10*(reflectionSample(uv+.8*dx+.45*dy,lod)+reflectionSample(uv-.8*dx-.45*dy,lod));
      puddleRadiance+=.10*(reflectionSample(uv+dx-.52*dy,lod)+reflectionSample(uv-dx+.52*dy,lod));
      float fresnel=.026+.974*pow(1.-nv,5.);
      float coat=(.16+.84*film)*fresnel;
      outgoingLight=outgoingLight*(1.-coat)+puddleRadiance*coat;
      #include <opaque_fragment>
    `);
  };
  material.needsUpdate=true;
  const capture=mirror.onBeforeRender,previousView=new THREE.Matrix4(),previousProjection=new THREE.Matrix4();
  mirror.userData.refresh=true;
  mirror.onBeforeRender=function(renderer,scene,camera,...rest){
    if(!this.userData.refresh && previousView.equals(camera.matrixWorld) && previousProjection.equals(camera.projectionMatrix))return;
    asphalt.visible=false;
    try{capture.call(this,renderer,scene,camera,...rest);}finally{asphalt.visible=true;}
    previousView.copy(camera.matrixWorld);previousProjection.copy(camera.projectionMatrix);this.userData.refresh=false;
  };
  const resize=(w,h)=>{
    const scale=Math.min(1.2,Math.min(3072,maxTextureSize)/Math.max(w,h));
    const x=Math.max(16,Math.round(w*scale)),y=Math.max(16,Math.round(h*scale));
    rt.setSize(x,y);state.reflectionTexel.value.set(1/x,1/y);mirror.userData.refresh=true;
  };
  return {mirror,state,resize};
}
