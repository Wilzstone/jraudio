import assert from 'node:assert/strict';
import * as THREE from '../../public/assets/stage-preview/vendor/three.module.js';
import {makeStageLayout} from '../../public/assets/stage-preview/stage-layout.js';
import {createCabinet,createMonitor,createMic,buildStageBase,createDrumKit,createGuitarRig,createKeyboardRig,createAmpCabinet} from '../../public/assets/stage-preview/stage-models.js';
let n=0;
for(const type of ['sub','main','mid']){
 const cabinet=createCabinet(type);
 assert.equal(cabinet.userData.kind,type);n++;
 assert(cabinet.children.length>5,'kabinet menggunakan geometri Horeg');n++;
}
const m=createMonitor();assert.equal(m.userData.kind,'monitor');n++;
assert(Math.abs(m.rotation.y-Math.PI)<1e-10,'monitor menghadap panggung (arah -Z)');n++;
const w=createMic('wireless',1,-.3);const k=createMic('wired',1,-1.6);
assert.equal(w.userData.hasCable,false);n++;
assert.equal(k.userData.hasCable,true);n++;
assert.equal(w.userData.floorCable,undefined);n++;
assert(k.userData.floorCable,'mic kabel punya kabel floor');n++;
assert.equal(w.children.filter(c=>c.userData.isCable).length,0,'wireless tanpa mesh kabel');n++;
assert(k.children.filter(c=>c.userData.isCable).length>0,'wired dengan mesh kabel');n++;
assert(k.userData.floorCable.children.some(c=>c.userData.isCable),'kabel floor mengikuti jalur panggung');n++;
const scene=new THREE.Scene();const base=buildStageBase(scene);
assert(scene.children.some(c=>c.userData.kind==='stage'),'stage geometry constructed');n++;
assert.equal(base.userData.sceneStyle,'seminar');n++;
const concertScene=new THREE.Scene();const concertBase=buildStageBase(concertScene,{key:'concert',outdoor:true});
assert.equal(concertBase.userData.sceneStyle,'concert');n++;
assert(concertBase.userData.movingLights.length>=4,'concert has moving stage lights');n++;
assert(concertScene.children.some(c=>c.isMesh && c.geometry.type==='PlaneGeometry'),'environment floor exists');n++;
const schoolBase=buildStageBase(new THREE.Scene(),{key:'school',outdoor:false});assert.equal(schoolBase.userData.sceneStyle,'school');n++;
const weddingBase=buildStageBase(new THREE.Scene(),{key:'wedding_outdoor',outdoor:true});assert.equal(weddingBase.userData.sceneStyle,'wedding_outdoor');n++;
const drum=createDrumKit(),guitar=createGuitarRig('guitar'),keyboard=createKeyboardRig(),bass=createGuitarRig('bass');
for(const model of [drum,guitar,keyboard,bass,createAmpCabinet('keyboard')]){
 assert(model.children.length>3,'instrument/amp uses visible 3D geometry');n++;
}
assert(drum.children.some(c=>c.userData.kind==='drumAmp'),'drum has an illustrative monitor/amp');n++;
assert(guitar.children.some(c=>c.userData.kind==='guitarAmp'),'guitar has its own amp');n++;
assert(keyboard.children.some(c=>c.userData.kind==='keyboardAmp'),'keyboard has its own amp');n++;
assert(bass.children.some(c=>c.userData.kind==='bassAmp'),'bass has its own amp');n++;
for(const paket of ['paket2500','paket5000']){
 const l=makeStageLayout(paket,1,true);
 assert(l.items.filter(i=>i.kind==='monitor').every(i=>i.facing==='stage'));n++;
}
console.log(`PASS ${n} assertions on Three.js meshes: stage styles, moving lights, instruments/amplifiers, monitors, mics and speaker cabinets`);
