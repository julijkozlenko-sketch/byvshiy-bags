import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';


const host = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'default' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
host.appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#e9e6df');
scene.fog = new THREE.Fog('#e9e6df', 14, 35);
const camera = new THREE.PerspectiveCamera(36, 1, .1, 60);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 2.05, 0);
controls.enableDamping = true;
controls.enablePan = false;
controls.minDistance = 4.4;
controls.maxDistance = 12;
controls.maxPolarAngle = Math.PI * .49;
controls.minPolarAngle = .35;
controls.autoRotateSpeed = .65;
controls.autoRotate = true;   // мягкая автоповорот, пока пользователь не взялся за сцену
const asset = new THREE.Group(); asset.name = 'BYVSHIY — Minsk heritage'; scene.add(asset);
scene.add(new THREE.HemisphereLight(0xf7f5ef, 0x797a6b, 2.1));
function light(color, power, x, y, z, shadow = false) {
  const l = new THREE.DirectionalLight(color, power); l.position.set(x,y,z); l.castShadow=shadow;
  if(shadow){l.shadow.mapSize.set(2048,2048); Object.assign(l.shadow.camera,{left:-5,right:5,top:6,bottom:-5});l.shadow.bias=-.0002;l.shadow.normalBias=.02;}
  scene.add(l);
}
light(0xfff4dc,3.5,-3,7,5,true);light(0xddeaff,1.4,4,4,-3);
let seed=174;
function rand(){seed=(seed*16807)%2147483647;return(seed-1)/2147483646;}
function noiseTexture(base, grain, size=512){
 const c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,size,size);
 for(let i=0;i<45000;i++){const a=rand()*grain;ctx.fillStyle=`rgba(${rand()>.5?'255,255,255':'0,0,0'},${a})`;ctx.fillRect(rand()*size,rand()*size,rand()*2+1,rand()*2+1);}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t;
}
const concrete=noiseTexture('#babbb3',.22);
const weave=noiseTexture('#34332d',.32); weave.repeat.set(4,16);
function mesh(g,m,parent=asset){const o=new THREE.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
const platform=mesh(new THREE.BoxGeometry(3.3,.75,2.4),new THREE.MeshStandardMaterial({map:concrete,roughness:1,bumpMap:concrete,bumpScale:.025}));platform.position.y=.375;platform.name='Concrete plinth';
const floor=mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color:'#dedbd3',roughness:1}),scene);floor.rotation.x=-Math.PI/2;floor.position.y=-.004;floor.castShadow=false;
const bag=new THREE.Group();bag.name='Upcycled tote bag';asset.add(bag);
const fabric=new THREE.MeshStandardMaterial({color:'#242621',map:weave,roughness:.95,side:THREE.DoubleSide});
const frontTexture=await new THREE.TextureLoader().loadAsync('./front.jpg');frontTexture.colorSpace=THREE.SRGBColorSpace;frontTexture.anisotropy=renderer.capabilities.getMaxAnisotropy();
const frontMaterial=new THREE.MeshStandardMaterial({map:frontTexture,roughness:.83,side:THREE.DoubleSide});
function backTexture(){
 const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');
 x.fillStyle='#d8c041';x.fillRect(0,0,1024,1024);x.fillStyle='#234b65';x.fillRect(0,0,1024,310);x.fillStyle='#bd3f32';x.fillRect(0,580,1024,300);
 x.font='bold 185px Arial';x.fillStyle='#e7e2d2';x.fillText('CITY',32,233);x.fillStyle='#242822';x.fillText('MINSK',35,520);x.fillStyle='#e9d166';x.fillText('REUSED',25,802);x.font='bold 70px Arial';x.fillStyle='#242822';x.fillText('BYVSHIY / 01',40,975);
 for(let i=0;i<22000;i++){x.fillStyle=rand()>.5?'rgba(255,255,240,.13)':'rgba(0,0,0,.10)';x.fillRect(rand()*1024,rand()*1024,rand()*12,1);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const backMaterial=new THREE.MeshStandardMaterial({map:backTexture(),roughness:.87,side:THREE.DoubleSide});
function surfacePoint(u,v,sign){
 const width=.86+.16*v;
 const x=(u*2-1)*width;
 const y=.79+1.95*v+.022*Math.sin(u*13)*v;
 const bulge=Math.pow(Math.sin(u*Math.PI),.65);
 const z=sign*(.14+bulge*(.13+.06*Math.sin(v*Math.PI))+.012*Math.sin(u*36+v*18)*Math.sin(v*Math.PI));
 return new THREE.Vector3(x,y,z);
}
function panel(sign,material){
 const pos=[],uv=[],idx=[],nx=64,ny=48;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny,p=surfacePoint(u,v,sign);pos.push(p.x,p.y,p.z);uv.push(sign===1?u:1-u,v);}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;idx.push(a,b,d,a,d,c);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=mesh(g,material,bag);m.name=sign===1?'Photographic front panel':'Interpreted rear panel';
}
panel(1,frontMaterial);panel(-1,backMaterial);
// Side gussets close the volume while leaving the mouth genuinely open.
for(const u of [0,1]){
 const p=[],idx=[];
 for(let j=0;j<=48;j++){let v=j/48;for(const s of [-1,1]){const a=surfacePoint(u,v,s);p.push(a.x,a.y,a.z);}}
 for(let j=0;j<48;j++){let a=j*2;idx.push(a,a+1,a+3,a,a+3,a+2);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();mesh(g,fabric,bag);
}
const bottom=mesh(new THREE.BoxGeometry(1.72,.035,.32),fabric,bag);bottom.position.y=.8;
function seam(points,r=.006,color='#d4c6a0'){
 const curve=new THREE.CatmullRomCurve3(points);return mesh(new THREE.TubeGeometry(curve,100,r,5,false),new THREE.MeshStandardMaterial({color,roughness:1}),bag);
}
for(const sign of [-1,1]){
 for(const u of [0,.5,1]){const points=[];for(let j=0;j<=48;j++){let p=surfacePoint(u,j/48,sign);p.z+=sign*.006;points.push(p);}seam(points,.0035);}
 const lip=[];for(let i=0;i<=64;i++)lip.push(surfacePoint(i/64,1,sign));seam(lip,.012,'#4a5146');
 // Wide flat webbing, not cylindrical tubes: each strap rises in a soft arch.
 const pos=[],uv=[],idx=[],steps=100;
 for(let i=0;i<=steps;i++){
  const t=i/steps;const x=-.55+1.1*t,y=2.53+1.58*Math.pow(Math.sin(Math.PI*t),.8),z=sign*(.29+.035*Math.sin(Math.PI*t));
  const dt=.001;const tt=Math.min(.9999,Math.max(.0001,t));const dy=1.58*.8*Math.pow(Math.sin(Math.PI*tt),-.2)*Math.cos(Math.PI*tt)*Math.PI;
  const normal=new THREE.Vector2(-dy,1.1).normalize().multiplyScalar(.073);
  for(const side of [-1,1]){pos.push(x+side*normal.x,y+side*normal.y,z);uv.push((side+1)/2,t*5);}
  if(i<steps){let a=i*2;idx.push(a,a+1,a+3,a,a+3,a+2);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();mesh(g,fabric,bag).name='Black woven handle';
}
// A small stitched label sits above the original photographed lettering.
const labelCanvas=document.createElement('canvas');labelCanvas.width=256;labelCanvas.height=100;const lc=labelCanvas.getContext('2d');lc.fillStyle='#c0a778';lc.fillRect(0,0,256,100);lc.strokeStyle='#695c43';lc.setLineDash([4,4]);lc.strokeRect(7,7,242,86);lc.fillStyle='#24251f';lc.font='bold 46px Arial';lc.textAlign='center';lc.fillText('BYVSHIY',128,66);
const labelTexture=new THREE.CanvasTexture(labelCanvas);labelTexture.colorSpace=THREE.SRGBColorSpace;
const label=mesh(new THREE.PlaneGeometry(.29,.11),new THREE.MeshStandardMaterial({map:labelTexture,roughness:1}),bag);label.position.set(0,2.53,.3);
// Fit the complete object in portrait and landscape without resetting the orbit on resize.
let fittedDistance = 0;
function resize() {
 const w=host.clientWidth,h=host.clientHeight;
 renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();
 const vertical=THREE.MathUtils.degToRad(camera.fov/2);
 const horizontal=Math.atan(Math.tan(vertical)*camera.aspect);
 const distance=Math.max(2.45/Math.tan(vertical),2.05/Math.tan(horizontal));
 const direction=camera.position.clone().sub(controls.target);
 const zoom=fittedDistance?direction.length()/fittedDistance:1;
 if(!fittedDistance) direction.set(.22,.14,1);
 fittedDistance=distance;controls.maxDistance=distance*1.8;
 camera.position.copy(controls.target).add(direction.normalize().multiplyScalar(distance*zoom));
 controls.update();
}
controls.target.set(0,2.05,0);
controls.touches.ONE=THREE.TOUCH.ROTATE;
controls.touches.TWO=THREE.TOUCH.DOLLY_PAN;
renderer.domElement.setAttribute('aria-label','3D tote bag. Drag to rotate and pinch to zoom. Use arrow keys to rotate.');
renderer.domElement.setAttribute('role','img');
renderer.domElement.tabIndex=0;
renderer.domElement.addEventListener('keydown',event=>{
 const angles={ArrowLeft:-.12,ArrowRight:.12,ArrowUp:-.12,ArrowDown:.12};
 if(!(event.key in angles))return;
 event.preventDefault();
 const offset=camera.position.clone().sub(controls.target);
 const spherical=new THREE.Spherical().setFromVector3(offset);
 if(event.key==='ArrowLeft'||event.key==='ArrowRight')spherical.theta+=angles[event.key];
 else spherical.phi=THREE.MathUtils.clamp(spherical.phi+angles[event.key],controls.minPolarAngle,controls.maxPolarAngle);
 camera.position.copy(controls.target).add(offset.setFromSpherical(spherical));controls.update();
});
resize();window.addEventListener('resize',resize);
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();document.querySelector('#status').textContent='3D-режим прервался. Обнови страницу.';});
renderer.domElement.addEventListener('webglcontextrestored',()=>{document.querySelector('#status').textContent='Потяни, чтобы повернуть · щипок — масштаб';});
renderer.render(scene,camera);
document.querySelector('#loading').remove();
let previous=0;renderer.setAnimationLoop(time=>{const delta=Math.min((time-previous)/1000,.1);previous=time;controls.update(delta);renderer.render(scene,camera);});
