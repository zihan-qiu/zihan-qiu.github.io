// Black Box 03 — fixed origin, rotation only; camera travel exists ONLY during viewing transitions.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {softTurn} from './rotation.js';
const C=window.BLACK_BOX_CONFIG;
const mount=document.getElementById('space'), info=document.getElementById('view-info');
const bank=document.getElementById('media-bank'), notice=document.getElementById('notice');
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const rad=d=>d*Math.PI/180;
const ease=t=>t*t*t*(t*(t*6-15)+10);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
try {renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});}
catch(error){notice.hidden=false;notice.textContent='This space requires a browser with WebGL support.';throw error;}
renderer.setPixelRatio(Math.min(devicePixelRatio,C.pixelRatioCap));
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;
renderer.setClearColor(0x000000);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
mount.append(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0);scene.fog=new THREE.FogExp2(0,.055);
const camera=new THREE.PerspectiveCamera(C.camera.fov,1,.04,100);
camera.rotation.order='YXZ';
const origin=new THREE.Vector3(0,C.camera.eyeHeight,0);
const initialYaw=rad(C.camera.initialYaw);
let minYaw=initialYaw,maxYaw=initialYaw;
let yaw=initialYaw,targetYaw=yaw,pitch=rad(C.camera.initialPitch),mode='encounter',selected=null,transition=null;
function turn(delta){targetYaw=softTurn(targetYaw,delta,minYaw,maxYaw,rad(C.camera.yawSoftZone));}
let dragging=false,dragLength=0,lastPointer={x:0,y:0},lastTime=performance.now();
let pointer={x:innerWidth/2,y:innerHeight/2};
let savedQuaternion=new THREE.Quaternion();
camera.position.copy(origin);camera.rotation.set(pitch,yaw,0,'YXZ');
const raycaster=new THREE.Raycaster();
const floor=new THREE.Mesh(new THREE.PlaneGeometry(180,180),new THREE.MeshStandardMaterial({color:0x17171a,roughness:1,metalness:0}));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
const loader=new THREE.TextureLoader();
const works=['work1','work2'].map(key=>{
  const data=C[key],width=C.screenWidth*data.scale,height=width*9/16,bezel=C.bezel*data.scale,depth=C.bodyDepth*data.scale;
  const video=document.createElement('video');video.muted=true;video.defaultMuted=true;video.playsInline=true;
  video.crossOrigin='anonymous';video.setAttribute('playsinline','');video.setAttribute('muted','');
  video.loop=C.loop;video.preload='auto';video.controls=false;video.dataset.work=key;bank.append(video);
  const group=new THREE.Group();group.position.set(data.x,0,data.z);group.rotation.y=rad(data.yaw);scene.add(group);
  // A quiet solid volume, not a retro TV prop: front rim, complete back, sides and bottom.
  const bodyHeight=height+bezel*2;
  const bodyMaterial=new THREE.MeshStandardMaterial({color:0x1c1c20,roughness:.85,metalness:0,emissive:0x151519,emissiveIntensity:C.bodyBrightness});
  const body=new THREE.Mesh(new THREE.BoxGeometry(width+bezel*2,bodyHeight,depth),bodyMaterial);
  body.position.y=bodyHeight/2;body.castShadow=true;body.receiveShadow=true;body.userData.key=key;group.add(body);
  const poster=loader.load(data.poster);poster.colorSpace=THREE.SRGBColorSpace;
  const videoTexture=new THREE.VideoTexture(video);videoTexture.colorSpace=THREE.SRGBColorSpace;
  const material=new THREE.MeshBasicMaterial({map:poster,color:new THREE.Color().setScalar(C.encounterBrightness**2.2),toneMapped:false});
  const screen=new THREE.Mesh(new THREE.PlaneGeometry(width,height),material);
  screen.position.set(0,bodyHeight/2,depth/2+.002);screen.userData.key=key;group.add(screen);
  // A small emission pool from each object; there is no global/ambient/cursor light.
  const light=new THREE.PointLight(0xd5d6df,C.floorLightIntensity,C.floorLightRadius,2);
  light.position.set(0,.25,depth/2+.18);light.castShadow=true;light.shadow.mapSize.set(512,512);
  light.shadow.bias=-.001;light.shadow.normalBias=.012;light.shadow.radius=3;
  group.add(light);
  // Soft contact darkening, exactly on the floor beneath the volume.
  const contactMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{opacity:{value:.5}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec2 vUv;uniform float opacity;void main(){vec2 p=abs(vUv-.5)*2.;float a=(1.-smoothstep(.25,1.,p.x))*(1.-smoothstep(.1,1.,p.y));gl_FragColor=vec4(0.,0.,0.,a*opacity);}'
  });
  const contact=new THREE.Mesh(new THREE.PlaneGeometry(width+.4,depth+.5),contactMaterial);
  contact.rotation.x=-Math.PI/2;contact.position.y=.003;group.add(contact);
  const state={key,data,group,body,screen,material,poster,videoTexture,video,light,width,height,brightness:C.encounterBrightness,hls:null,playingRequest:false,failed:false};
  video.addEventListener('loadedmetadata',()=>{
    if(C.randomStart&&Number.isFinite(video.duration)){
      const [a,b]=C.randomStartRange;video.currentTime=video.duration*(a+Math.random()*(b-a));
      video.dataset.initialTime=video.currentTime.toFixed(2);
    }
    play(state);
  },{once:true});
  video.addEventListener('error',()=>failure(state));
  if(video.canPlayType('application/vnd.apple.mpegurl'))video.src=data.source;
  else if(window.Hls?.isSupported()){
    state.hls=new Hls({maxBufferLength:12,maxMaxBufferLength:24,backBufferLength:8,startLevel:1});
    state.hls.on(Hls.Events.ERROR,(_e,d)=>{if(d.fatal)failure(state);});
    state.hls.loadSource(data.source);state.hls.attachMedia(video);
  } else failure(state);
  return state;
});
function failure(work){work.failed=true;if(selected===work)showFailure(work);}
function showFailure(work){notice.replaceChildren(document.createTextNode('The film could not be loaded. '));const a=document.createElement('a');a.href=work.data.watchUrl;a.target='_blank';a.rel='noopener';a.textContent='Watch on Bunny';notice.append(a);notice.hidden=false;}
function play(work){
  if(document.hidden||work.playingRequest||!work.video.paused||work.failed)return;
  work.playingRequest=true;work.video.play().catch(()=>{}).finally(()=>{work.playingRequest=false;});
}
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;
  camera.fov=Math.min(C.camera.fov,2*Math.atan(Math.tan(rad(C.camera.maxHorizontalFov)/2)/camera.aspect)*180/Math.PI);
  camera.updateProjectionMatrix();
  // Include the outermost viewport corner, even at the permitted pitch extremes.
  const tilt=rad(Math.max(Math.abs(C.camera.minPitch),Math.abs(C.camera.maxPitch)));
  const tangent=Math.tan(rad(camera.fov)/2);
  const halfEnvelope=Math.atan2(tangent*camera.aspect,Math.cos(tilt)-tangent*Math.sin(tilt));
  const allowance=Math.max(0,rad(C.camera.totalViewingAngle)/2-halfEnvelope);
  minYaw=initialYaw-allowance;maxYaw=initialYaw+allowance;
  yaw=clamp(yaw,minYaw,maxYaw);targetYaw=clamp(targetYaw,minYaw,maxYaw);
  savedQuaternion.setFromEuler(new THREE.Euler(pitch,yaw,0,'YXZ'));
  if(mode==='returning'&&transition)transition.quaternion=savedQuaternion.clone();
  mount.dataset.totalViewingAngle=C.camera.totalViewingAngle;
  mount.dataset.yawLimitDegrees=(allowance*180/Math.PI).toFixed(2);
  mount.dataset.halfViewportEnvelopeDegrees=(halfEnvelope*180/Math.PI).toFixed(2);
  if(mode==='viewing'&&selected){const pose=viewPose(selected);camera.position.copy(pose.position);camera.quaternion.copy(pose.quaternion);}
  if(mode==='approaching'&&selected&&transition){const pose=viewPose(selected);transition.position=pose.position;transition.quaternion=pose.quaternion;}
}
function viewPose(work){
  work.group.updateMatrixWorld(true);
  const center=work.screen.getWorldPosition(new THREE.Vector3());
  const normal=new THREE.Vector3(0,0,1).applyQuaternion(work.group.quaternion);
  const vertical=Math.tan(rad(camera.fov)/2),horizontal=vertical*camera.aspect;
  const distance=Math.max(work.width/(2*horizontal*C.viewFill),work.height/(2*vertical*C.viewFill));
  const position=center.clone().addScaledVector(normal,distance);
  const helper=new THREE.PerspectiveCamera();helper.position.copy(position);helper.lookAt(center);
  return {position,quaternion:helper.quaternion.clone()};
}
function startViewing(work){
  if(mode!=='encounter')return;
  targetYaw=yaw;savedQuaternion.copy(camera.quaternion);selected=work;mode='approaching';
  transition={from:camera.position.clone(),rotation:camera.quaternion.clone(),...viewPose(work),elapsed:0,duration:reduced.matches?.65:C.approachSeconds};
  works.forEach(w=>{w.video.muted=true;play(w);});
  if(work.failed)showFailure(work);
}
function returnToCenter(){
  if(mode==='encounter'||mode==='returning')return;
  mode='returning';info.hidden=true;notice.hidden=true;works.forEach(w=>{w.video.muted=true;});
  transition={from:camera.position.clone(),rotation:camera.quaternion.clone(),position:origin.clone(),quaternion:savedQuaternion.clone(),elapsed:0,duration:reduced.matches?.65:C.returnSeconds};
}
function pick(x,y){
  camera.updateMatrixWorld();raycaster.setFromCamera(new THREE.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera);
  const hit=raycaster.intersectObjects(works.flatMap(w=>[w.body,w.screen]),false)[0];
  return hit?works.find(w=>w.key===hit.object.userData.key):null;
}
mount.addEventListener('pointerdown',e=>{
  if(mode!=='encounter'||e.button!==0)return;
  dragging=true;dragLength=0;lastPointer={x:e.clientX,y:e.clientY};mount.setPointerCapture(e.pointerId);
  // A gesture also retries autoplay if the browser required a gesture.
  works.forEach(play);
});
mount.addEventListener('pointermove',e=>{
  pointer={x:e.clientX,y:e.clientY};
  if(!dragging||mode!=='encounter')return;
  const dx=e.clientX-lastPointer.x,dy=e.clientY-lastPointer.y;dragLength+=Math.hypot(dx,dy);
  turn(-dx*C.dragSensitivity);pitch=clamp(pitch-dy*C.dragSensitivity,rad(C.camera.minPitch),rad(C.camera.maxPitch));
  lastPointer=pointer;
});
mount.addEventListener('pointerup',e=>{
  if(!dragging)return;dragging=false;
  if(dragLength<6&&mode==='encounter'){const work=pick(e.clientX,e.clientY);if(work)startViewing(work);}
});
mount.addEventListener('pointercancel',()=>{dragging=false;});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){returnToCenter();return;}
  if(mode!=='encounter'||e.target.closest?.('a,button'))return;
  if(e.key==='ArrowLeft')turn(.09);
  else if(e.key==='ArrowRight')turn(-.09);
  else if(e.key==='ArrowUp')pitch=clamp(pitch+.035,rad(C.camera.minPitch),rad(C.camera.maxPitch));
  else if(e.key==='ArrowDown')pitch=clamp(pitch-.035,rad(C.camera.minPitch),rad(C.camera.maxPitch));
  else if(e.key==='Enter'){const w=pick(innerWidth/2,innerHeight/2);if(w)startViewing(w);}
  else return;
  e.preventDefault();
});
document.getElementById('return').addEventListener('click',returnToCenter);
document.getElementById('sound').addEventListener('click',()=>{
  if(mode!=='viewing'||!selected)return;
  selected.video.muted=!selected.video.muted;
  document.getElementById('sound').textContent=selected.video.muted?'Unmute':'Mute';
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)works.forEach(w=>w.video.pause());else works.forEach(play);
});
window.addEventListener('blur',()=>{dragging=false;});
window.addEventListener('resize',resize);
function animate(now){
  const dt=Math.min((now-lastTime)/1000,.06);lastTime=now;
  if(mode==='encounter'){
    // Strict invariant: no mouse, wheel, keyboard or timer can translate encounter camera.
    yaw+=(targetYaw-yaw)*(1-Math.exp(-dt/C.camera.rotationSmoothing));
    camera.position.copy(origin);camera.rotation.set(pitch,yaw,0,'YXZ');
  }else if(transition){
    transition.elapsed+=dt;const t=clamp(transition.elapsed/transition.duration,0,1),u=ease(t);
    camera.position.lerpVectors(transition.from,transition.position,u);
    camera.quaternion.slerpQuaternions(transition.rotation,transition.quaternion,u);
    if(t===1){
      transition=null;
      if(mode==='approaching'){
        mode='viewing';const label=document.getElementById('work-label');label.replaceChildren(document.createTextNode(selected.data.title));
        const year=document.createElement('span');year.textContent=selected.data.year;label.append(year);
        document.getElementById('sound').textContent='Unmute';info.hidden=false;
      }else{mode='encounter';selected=null;mount.focus({preventScroll:true});}
    }
  }
  for(const w of works){
    const target=selected===w&&(mode==='approaching'||mode==='viewing')?C.viewingBrightness:C.encounterBrightness;
    w.brightness+=(target-w.brightness)*(1-Math.exp(-dt/1.1));
    w.material.color.setScalar(w.brightness**2.2);
    if(w.video.readyState>=2&&w.material.map!==w.videoTexture){w.material.map=w.videoTexture;w.material.needsUpdate=true;}
    const p=w.screen.getWorldPosition(new THREE.Vector3()).project(camera);
    w.video.dataset.projectedX=((p.x+1)*innerWidth/2).toFixed(1);w.video.dataset.projectedY=((1-p.y)*innerHeight/2).toFixed(1);
    w.video.dataset.brightness=w.brightness.toFixed(3);
  }
  mount.dataset.mode=mode;mount.dataset.cameraX=camera.position.x.toFixed(4);mount.dataset.cameraY=camera.position.y.toFixed(4);mount.dataset.cameraZ=camera.position.z.toFixed(4);
  mount.dataset.yaw=yaw.toFixed(4);mount.dataset.pitch=pitch.toFixed(4);mount.dataset.selected=selected?.key||'';
  renderer.render(scene,camera);requestAnimationFrame(animate);
}
resize();requestAnimationFrame(animate);
