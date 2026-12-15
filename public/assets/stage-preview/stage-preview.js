/** JR Audio Stage Preview — reusable Horeg-style models, deterministic layout.
 * Loaded on the saved public-submission confirmation page for paket2500 and paket5000.
 * NO GET/POST requests, NO database writes, NO WhatsApp messages sent.
 */
import * as THREE from './vendor/three.module.js';
import {OrbitControls} from './vendor/addons/controls/OrbitControls.js';
import {makeStageLayout} from './stage-layout.js';
import {buildStageBase,createCabinet,createSupportShelf,createMonitor,createMic,createGenset,createDrumKit,createGuitarRig,createKeyboardRig} from './stage-models.js';
import {playStageBuild,stopStageAnimation} from './stage-animation.js';

// SVG fallback is rendered server-side by Blade, even when this module cannot load.
const root=document.getElementById('jr-stage-preview');
if(root){
 const q=(s)=>root.querySelector(s);
 const viewport=q('[data-stage-canvas]');
 const status=q('[data-stage-status]');
 const selected=q('[data-stage-selected]');
 const replay=q('[data-stage-replay]');
 const front=q('[data-stage-front]');
 const angled=q('[data-stage-angled]');
 const pakket=root.dataset.paket;
 const wired=Number(root.dataset.micKabel||'0');
 const genset=root.dataset.genset==='1';
 const jenisAcara=root.dataset.event||'lainnya';
 const lokasi=root.dataset.location||'indoor';
 const kegiatan=root.dataset.activity||'umum';
 const pakaiAlatMusik=root.dataset.instruments==='1';
 const layout=makeStageLayout(pakket,wired,genset,{jenisAcara,lokasi,kegiatan,pakaiAlatMusik});
 if(!layout){
  // Safety belt: even if this JS is accidentally loaded, custom gets no preview.
  root.remove();
 } else {
  try {
   initialize(layout);
  } catch(e){
   console.error('[JR Stage Preview] Tidak dapat memuat visualisasi 3D',e);
   viewport.classList.add('stage-preview-error');
   const fallback=q('[data-stage-fallback]');
   if(fallback){fallback.hidden=false;}
   if(typeof window.JRStageFallback==='function')window.JRStageFallback(e);
   const controlsBar=q('.jr-stage-preview__bar');
   if(controlsBar)controlsBar.hidden=true; // 3D buttons must not look operable in fallback mode
   const pill=q('.jr-stage-preview__pill');
   if(pill)pill.textContent='ILUSTRASI 2D';
   if(status)status.textContent='Perangkat ini belum mendukung tampilan 3D. Ilustrasi penataan tetap tersedia, dan konsultasi WhatsApp bisa dilanjutkan.';
  }
 }
 function initialize(layout){
  if(!viewport)throw new Error('Elemen canvas Stage Preview tidak ditemukan.');
  const scene=new THREE.Scene();
  const sceneBackground=layout.event.outdoor?'#a9c9dc':(layout.event.key==='seminar'?'#c9ccce':(layout.event.key.startsWith('wedding')?'#d8cdbf':'#101b29'));
  scene.background=new THREE.Color(sceneBackground);
  const camera=new THREE.PerspectiveCamera(38,1,.1,110);
  camera.position.set(0,6.1,19.5);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'default'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.35;
  renderer.domElement.setAttribute('aria-label','Ilustrasi 3D '+layout.event.label+' dengan '+layout.label);
  renderer.domElement.style.cssText='display:block;width:100%;height:100%;touch-action:pan-y';
  viewport.appendChild(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.target.set(0,2.55,-.35);controls.enableDamping=true;controls.dampingFactor=.065;
  controls.enablePan=false;controls.enableRotate=true;
  controls.minDistance=11;controls.maxDistance=27;
  controls.minPolarAngle=.72;controls.maxPolarAngle=1.58;
  controls.minAzimuthAngle=-.68;controls.maxAzimuthAngle=.68;
  controls.update();
  const stageBase=buildStageBase(scene,layout.event);
  const pieces=[], raycaster=new THREE.Raycaster(), mouse=new THREE.Vector2();
  const names={sub:'Subwoofer (biru)',main:'Speaker utama / line array (hijau)',mid:'Mid (kuning)',monitor:'Monitor panggung — menghadap pemain',wired:'Standing mic kabel — kabel menuju belakang',wireless:'Standing mic wireless — tanpa kabel',genset:'Genset tambahan',shelf:'Dudukan penopang ilustratif',drumKit:'Set drum + ampli/monitor drum',guitarRig:'Gitar + ampli gitar',keyboardRig:'Keyboard + stand + ampli keyboard',bassRig:'Bass + ampli bass'};
  for(const item of layout.items){
   let group;
   if(['sub','main','mid'].includes(item.kind))group=createCabinet(item.kind);
   else if(item.kind==='shelf')group=createSupportShelf(item.width);
   else if(item.kind==='monitor')group=createMonitor();
   else if(item.kind==='wireless'||item.kind==='wired')group=createMic(item.kind,item.x,item.z);
   else if(item.kind==='genset')group=createGenset();
   else if(item.kind==='drumKit')group=createDrumKit();
   else if(item.kind==='guitarRig')group=createGuitarRig('guitar');
   else if(item.kind==='keyboardRig')group=createKeyboardRig();
   else if(item.kind==='bassRig')group=createGuitarRig('bass');
   else continue;
   group.userData.label=labelFor(item);
   group.traverse(obj=>{if(obj.isMesh){obj.userData.stageOwner=group;}});
   scene.add(group);
   const target=new THREE.Vector3(item.x,item.y,item.z);
   group.position.copy(target);
   pieces.push({kind:item.kind,group,target,level:item.level||0});
   if(item.kind==='wired'&&group.userData.floorCable){
    const cable=group.userData.floorCable;
    cable.userData.label='Kabel mikrofon — menuju belakang panggung';
    cable.traverse(obj=>{if(obj.isMesh)obj.userData.stageOwner=cable;});
    scene.add(cable);
    pieces.push({kind:'cable-floor',group:cable,target:new THREE.Vector3(0,0,0)});
   }
  }
  // Geometry counters to make wireless vs wired behavior verifiable in QA.
  root.dataset.visibleWireless=String(pieces.filter(x=>x.kind==='wireless').length);
  root.dataset.visibleWired=String(pieces.filter(x=>x.kind==='wired').length);
  root.dataset.floorCables=String(pieces.filter(x=>x.kind==='cable-floor').length);
  root.dataset.midLeft=String(layout.items.filter(x=>x.kind==='mid'&&x.side<0).length);
  root.dataset.midRight=String(layout.items.filter(x=>x.kind==='mid'&&x.side>0).length);
  root.dataset.visibleInstruments=String(pieces.filter(x=>['drumKit','guitarRig','keyboardRig','bassRig'].includes(x.kind)).length);
  root.dataset.scenePreset=layout.event.key;

  let playing=false;
  function play(){
   if(playing){stopStageAnimation();}
   playing=true;
   replay?.setAttribute('aria-disabled','true');
   status.textContent='Menyusun perlengkapan…';
   playStageBuild(pieces,(usedAnime)=>{
    playing=false;
    replay?.removeAttribute('aria-disabled');
    status.textContent=usedAnime?'Susunan selesai. Geser kamera untuk melihat dari sisi lain.':'Susunan siap. Animasi tidak tersedia, tetapi visualisasi tetap bisa digunakan.';
   });
  }
  replay?.addEventListener('click',play);
  function pose(x,y,z){
   // Camera tween via anime.js when available; static fallback otherwise.
   const anime=window.anime;
   if(typeof anime==='function') anime({targets:camera.position,x,y,z,duration:820,easing:'easeInOutSine',update:()=>controls.update()});
   else camera.position.set(x,y,z);
  }
  front?.addEventListener('click',()=>pose(0,6.1,19.5));
  angled?.addEventListener('click',()=>pose(6.0,6.0,18.5));

  function labelFor(item){return (names[item.kind]||item.kind) + (item.level?' — tingkat '+item.level:'');}
  function showSelected(e){
   const rect=renderer.domElement.getBoundingClientRect();
   mouse.x=((e.clientX-rect.left)/rect.width)*2-1;
   mouse.y=-((e.clientY-rect.top)/rect.height)*2+1;
   raycaster.setFromCamera(mouse,camera);
   const hits=raycaster.intersectObjects(pieces.map(p=>p.group),true);
   let owner;
   for(const h of hits){owner=h.object.userData.stageOwner;if(owner)break;}
   if(owner && selected) selected.textContent=owner.userData.label||'Perlengkapan JR Audio';
  }
  renderer.domElement.addEventListener('click',showSelected);
  function resize(){
   const w=Math.max(240,viewport.clientWidth),h=Math.max(220,viewport.clientHeight);
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;
  observer?.observe(viewport);window.addEventListener('resize',resize);resize();
  let alive=true, frameReady=false;
  function frame(){
   if(!alive)return;
   try {
    const time=performance.now()/1000;
    for(const rig of (stageBase.userData.movingLights||[])) {
     const sweep=Math.sin(time*.72+rig.phase);
     rig.spot.position.x=rig.baseX+sweep*1.65;
     rig.spot.target.position.x=Math.sin(time*.88+rig.phase)*2.35;
     rig.beam.position.x=rig.spot.position.x;
     rig.beam.rotation.z=sweep*.20;
    }
    controls.update();renderer.render(scene,camera);
    if(!frameReady){
     frameReady=true;
     root.dataset.stageReady='1';
     const fallback=q('[data-stage-fallback]');
     if(fallback)fallback.hidden=true;
     const pill=q('.jr-stage-preview__pill');
     if(pill)pill.textContent='3D INTERAKTIF';
    }
   } catch(error){
    console.error('[JR Stage Preview] Kesalahan render frame:',error);
    alive=false;
    if(typeof window.JRStageFallback==='function')window.JRStageFallback(error);
    else {const f=q('[data-stage-fallback]');if(f)f.hidden=false;}
    return;
   }
   requestAnimationFrame(frame);
  }
  frame();play();
  // Guard against animation loop surviving browser page teardown.
  window.addEventListener('pagehide',()=>{alive=false;stopStageAnimation();observer?.disconnect();controls.dispose();renderer.dispose();},{once:true});
 }
}
