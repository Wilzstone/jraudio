/** Procedural cabinets adapted from JR Audio's Horeg Simulator mkSpeaker().
 * Used in a DIFFERENT scene; the original Horeg modules are not modified.
 */
import * as THREE from './vendor/three.module.js';
import {DIM, FLOOR_TOP} from './stage-layout.js';

const C = {sub:'#2563eb', main:'#16a34a', mid:'#eab308', monitor:'#98a3b6', wired:'#f59e0b', wireless:'#73dcf1'};
const m = (color,metal=.22,rough=.58)=>new THREE.MeshStandardMaterial({color,metalness:metal,roughness:rough});
function box(g, w,h,d, x,y,z, mat) {
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
 mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;
}
function cylinder(g,r,t,x,y,z,mat,angle=Math.PI/2){
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,t,32),mat);
 mesh.rotation.x=angle; mesh.position.set(x,y,z);mesh.castShadow=true;g.add(mesh);return mesh;
}
function roundedCable(group, points, color='#f29b65') {
 const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
 const line=new THREE.Mesh(new THREE.TubeGeometry(curve,52,.017,7,false),m(color,.06,.8));
 line.userData.isCable=true;group.add(line);
 return line;
}
export function createCabinet(kind){
 const p=DIM[kind];if(!p)throw new Error('Jenis speaker tidak dikenal: '+kind);
 const g=new THREE.Group();g.userData.kind=kind;
 const accent=m(C[kind],.2,.4), body=m('#131a23',.16,.83), grille=m('#0a111a',.22,.75);
 box(g,p.width,p.height,p.depth,0,0,0,body);
 // Accent follows the color-coded speaker categories from the user's stage sketch.
 box(g,p.width-.05,.045,p.depth+.015,0,p.height/2-.05,0,accent);
 box(g,p.width-.05,.04,p.depth+.015,0,-p.height/2+.045,0,accent);
 const front=p.depth/2+.018;
 box(g,p.width-.11,p.height-.13,.035,0,0,front,grille);
 const cone=m('#17212c',.10,.73),ring=m(C[kind],.58,.42),inner=m('#080b10',.22,.78);
 const drivers=(kind==='sub'?1:kind==='main'?2:1);
 for(let k=0;k<drivers;k++){
  const r=Math.min(p.width*.31,p.height/(drivers*2.32));
  const y=(k-(drivers-1)/2)*p.height*.41;
  cylinder(g,r,.025,0,y,front+.028,ring);
  cylinder(g,r*.77,.037,0,y,front+.049,cone);
  cylinder(g,r*.31,.045,0,y,front+.077,inner);
 }
 for(const sx of [-1,1])for(const sy of [-1,1])box(g,.025,.038,.018,sx*(p.width/2-.06),sy*(p.height/2-.06),front+.025,m('#9dabbb',.56,.3));
 // side handle and visible corner bracing
 for(const side of [-1,1]){
  box(g,.019,.14,.19,side*(p.width/2+.013),.03,0,m('#607084',.4,.4));
 }
 return g;
}
export function createSupportShelf(width){
 const g=new THREE.Group();g.userData.kind='shelf';
 box(g,width,.055,.82,0,0,0,m('#93a3b8',.58,.35));
 box(g,width-.11,.013,.82,0,.036,0,m('#25354b',.3,.5));
 return g;
}
export function createMonitor(){
 const p=DIM.monitor,g=new THREE.Group();g.userData.kind='monitor';
 const body=m('#232b35',.14,.82), side=m('#2f3b47',.18,.7), grille=m('#0d141c',.25,.64), accent=m(C.monitor,.30,.40), logo=m('#f2d15d',.35,.46), cut=m('#131a23',.12,.82);
 // Floor wedge inspired by the uploaded reference: wider grille, deeper cabinet,
 // side handle, subtle front curvature impression, and the speaker faces the stage.
 const pts=[
   new THREE.Vector2(-0.56,-0.24),
   new THREE.Vector2(0.56,-0.24),
   new THREE.Vector2(0.50,0.22),
   new THREE.Vector2(-0.50,0.22),
 ];
 const shellGeo=new THREE.ExtrudeGeometry(new THREE.Shape(pts),{depth:0.82,bevelEnabled:false});
 shellGeo.center();
 const shell=new THREE.Mesh(shellGeo,body); shell.castShadow=true; shell.receiveShadow=true; g.add(shell);
 // front baffle / grille (slightly tilted like stage monitor)
 const frontFrame=box(g,1.02,.52,.05,0,.03,.39,accent); frontFrame.rotation.x=-0.17;
 const front=box(g,.98,.48,.035,0,.03,.415,grille); front.rotation.x=-0.17;
 // speaker cones behind grille
 for(const x of [-.23,.23]){
   cylinder(g,.145,.018,x,.03,.435,m('#7e8a97',.38,.46));
   cylinder(g,.115,.03,x,.03,.447,m('#19232f',.12,.76));
   cylinder(g,.042,.04,x,.03,.464,m('#05070b',.18,.85));
 }
 // top and bottom trims
 box(g,1.03,.03,.84,0,.23,0,m('#4b5968',.24,.62));
 box(g,1.03,.025,.84,0,-.235,0,m('#161d26',.16,.82));
 // side handle recess (left side, like the product photo)
 const handleOuter=box(g,.03,.17,.37,-.525,-.02,-.06,side);
 const handleInner=box(g,.02,.11,.27,-.535,-.02,-.06,cut);
 handleOuter.rotation.z=-0.18; handleInner.rotation.z=-0.18;
 // corner screw dots on grille
 for(const sx of [-1,1]) for(const sy of [-1,1]){
   const dot=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.015,12),m('#97a5b3',.5,.35));
   dot.rotation.x=Math.PI/2; dot.position.set(sx*.43, sy*.18, .44); g.add(dot);
 }
 // small yellow brand plate, generic (not an official copied logo)
 const badge=box(g,.12,.08,.012,.27,-.12,.443,logo); badge.rotation.x=-0.17;
 box(g,.075,.045,.013,.27,-.12,.449,m('#1b2530',.22,.68)).rotation.x=-0.17;
 // front faces negative Z toward the stage once rotated 180 degrees.
 g.rotation.y=Math.PI;
 return g;
}

export function createMic(type, x, z){
 const g=new THREE.Group();g.userData.kind=type;g.userData.hasCable=type==='wired';
 const stand=m('#8f9bab',.58,.35),rubber=m('#151e28',.15,.78), head=m('#202830',.38,.54);
 // Ground plane is at local y=0. Both wireless and wired are standing microphones.
 const base=new THREE.Mesh(new THREE.CylinderGeometry(.16,.185,.045,24),rubber);
 base.position.y=.024;g.add(base);
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.016,.022,1.50,12),stand);
 pole.position.y=.76;g.add(pole);
 cylinder(g,.028,.045,0,1.32,0,head,0);
 const boom=box(g,.44,.026,.026,.17,1.50,0,stand);
 const mic=box(g,.24,.09,.077,.47,1.50,0,head);
 const ring=box(g,.026,.095,.087,.40,1.50,0,m(C[type],.35,.41));
 g.userData.microphoneLabel=type==='wired'?'Mic Kabel + Stand':'Mic Wireless + Stand';
 if(type==='wired'){
  // Visible wire runs from the wired mic head down the stand and along the
  // stage deck to the back side. Wireless microphone has ZERO cable meshes.
  roundedCable(g, [[.56,1.49,0],[.59,1.33,.01],[.22,.78,-.04],[.13,.06,.10],[.30,.026,.36],[.56,.026,.63]],'#ffb06a');
  // Floor cable extension goes to rear/stage side, not toward the audience.
  const extension=new THREE.Group();
  roundedCable(extension,[[x+.56,FLOOR_TOP+.031,z+.63],[x+.65,FLOOR_TOP+.03,z+.20],[x+1.05,FLOOR_TOP+.03,z-.58],[Math.sign(x||1)*4.4,FLOOR_TOP+.03,-2.6]],'#ffb06a');
  extension.userData.kind='cable-floor';
  g.userData.floorCable=extension;
 }
 return g;
}
export function createGenset(){
 const g=new THREE.Group();g.userData.kind='genset';
 box(g,.78,.49,.58,0,0,0,m('#ceb45d',.3,.53));
 box(g,.57,.19,.45,0,.15,0,m('#313b47',.3,.4));
 for(const sx of [-1,1])for(const z of [-1,1]){
  const r=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.06,16),m('#161c23'));
  r.rotation.z=Math.PI/2;r.position.set(sx*.31,-.22,z*.21);g.add(r);
 }
 return g;
}
function sphere(g, sx, sy, sz, x, y, z, mat) {
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,24,18),mat);
 mesh.scale.set(sx,sy,sz);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);return mesh;
}
function addStar(stage,x,y,z,size,color){
 const shape=new THREE.Shape();
 for(let i=0;i<10;i++){
  const r=i%2===0?size:size*.43, a=-Math.PI/2+i*Math.PI/5;
  const px=Math.cos(a)*r,py=Math.sin(a)*r;
  if(i===0)shape.moveTo(px,py);else shape.lineTo(px,py);
 }
 shape.closePath();
 const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshStandardMaterial({color,roughness:.58,metalness:.12,side:THREE.DoubleSide}));
 mesh.position.set(x,y,z);mesh.castShadow=true;stage.add(mesh);return mesh;
}
function addPlant(stage,x,z){
 const pot=m('#d6d0c5',.08,.85),soil=m('#44362a',.02,.95),leaf=m('#3f7753',.03,.85);
 cylinder(stage,.23,.42,x,.23,z,pot,0);
 cylinder(stage,.19,.025,x,.45,z,soil,0);
 for(let i=0;i<7;i++){
  const a=i*Math.PI*2/7;
  const leafMesh=sphere(stage,.16,.48,.11,x+Math.cos(a)*.22,.88,z+Math.sin(a)*.12,leaf);
  leafMesh.rotation.z=-Math.cos(a)*.42;
 }
 sphere(stage,.22,.46,.16,x,1.02,z,leaf);
}
function addFlowerCluster(stage,x,y,z,scale=1){
 const petals=['#fff8e8','#f3d7d4','#e8e0ca','#f6e9d8'];
 const green=m('#4c7957',.02,.9),center=m('#d7a74a',.18,.55);
 for(let i=0;i<7;i++){
  const a=i*Math.PI*2/7;
  sphere(stage,.12*scale,.13*scale,.11*scale,x+Math.cos(a)*.16*scale,y,z+Math.sin(a)*.10*scale,m(petals[i%petals.length],.02,.8));
 }
 sphere(stage,.075*scale,.075*scale,.075*scale,x,y+.015*scale,z,center);
 sphere(stage,.055*scale,.22*scale,.055*scale,x-.12*scale,y-.22*scale,z,green);
}
function addCanopy(stage){
 const fabric=new THREE.MeshStandardMaterial({color:'#f1f0e9',roughness:.92,metalness:0,side:THREE.DoubleSide});
 const left=new THREE.Mesh(new THREE.BoxGeometry(6.7,.075,7.5),fabric);
 left.position.set(-3.22,6.12,-.45);left.rotation.z=.28;left.castShadow=true;stage.add(left);
 const right=new THREE.Mesh(new THREE.BoxGeometry(6.7,.075,7.5),fabric);
 right.position.set(3.22,6.12,-.45);right.rotation.z=-.28;right.castShadow=true;stage.add(right);
 const pole=m('#d5d5cf',.42,.45),ridge=m('#7e858c',.62,.34);
 for(const x of [-6.15,6.15]){
  cylinder(stage,.055,5.5,x,2.75,2.55,pole,0);
  cylinder(stage,.055,5.5,x,2.75,-3.35,pole,0);
 }
 box(stage,.12,.12,7.4,0,7.03,-.45,ridge);
 box(stage,12.5,.11,.11,0,5.0,2.65,ridge);
 box(stage,12.5,.11,.11,0,5.0,-3.55,ridge);
}
function addMovingLight(stage,x,color,phase){
 const spot=new THREE.SpotLight(color,7.5,18,Math.PI/6,.62,1.1);
 spot.position.set(x,5.05,-1.6);
 spot.target.position.set(x*.35,.75,.55);
 stage.add(spot);stage.add(spot.target);
 const beam=new THREE.Mesh(
  new THREE.ConeGeometry(.66,4.25,24,1,true),
  new THREE.MeshBasicMaterial({color,transparent:true,opacity:.075,depthWrite:false,side:THREE.DoubleSide})
 );
 beam.position.set(x,2.9,-.52);stage.add(beam);
 stage.userData.movingLights.push({spot,beam,baseX:x,phase});
}
function addConcertRig(stage){
 const truss=m('#9ca7b3',.78,.28),dark=m('#151b23',.25,.68),lamp=m('#c7d8eb',.5,.25);
 // Overhead box truss and cross braces, modeled after the concert tent reference.
 box(stage,12.55,.16,.16,0,4.98,-2.7,truss);
 box(stage,12.55,.16,.16,0,4.98,2.05,truss);
 box(stage,.16,.16,4.9,-6.18,4.98,-.32,truss);
 box(stage,.16,.16,4.9,6.18,4.98,-.32,truss);
 for(const x of [-5.8,-3.5,-1.2,1.2,3.5,5.8]){
  const housing=box(stage,.34,.2,.3,x,4.78,-2.65,dark);
  housing.rotation.x=.08;
  sphere(stage,.10,.10,.10,x,4.66,-2.65,lamp);
 }
 for(const [x,c,p] of [[-4.6,'#55aaff',0],[-1.6,'#b28cff',1.4],[1.6,'#ffcf83',2.6],[4.6,'#55aaff',3.7]]) addMovingLight(stage,x,c,p);
 // Side hangs and cables visually connect to the overhead truss.
 for(const x of [-5.25,5.25]){
  cylinder(stage,.018,1.2,x,4.38,-.72,truss,0);
  box(stage,.08,.08,.08,x,4.98,-.72,dark);
 }
}
function addSeminarSet(stage){
 const wall=m('#777d82',.08,.92),screen=m('#34383d',.05,.78),trim=m('#d7d9d7',.2,.5),curtain=m('#e7e4df',.02,.95);
 box(stage,7.15,3.12,.10,0,2.85,-3.48,trim);
 box(stage,6.85,2.82,.08,0,2.85,-3.39,screen);
 for(const x of [-5.8,5.8]){
  box(stage,.85,4.05,.09,x,2.72,-3.39,curtain);
  for(let i=0;i<4;i++)box(stage,.06,4.0,.12,x+(i-1.5)*.18,2.72,-3.30,trim);
  addPlant(stage,x*.72,.9);
 }
 const podium=box(stage,.55,1.12,.46,-2.65,1.24,-1.6,m('#5a4c3d',.08,.72));
 box(stage,.7,.08,.56,-2.65,1.82,-1.6,m('#2e3032',.18,.6));
 box(stage,.05,.7,.05,-2.65,2.25,-1.6,wall);
}
function addSchoolSet(stage){
 const blue=m('#113d8d',.12,.82),gold=m('#e6b72d',.32,.5),cloud=m('#b9e4f5',.02,.94),white=m('#f8f5e9',.08,.8);
 box(stage,12.55,4.35,.10,0,2.78,-3.49,blue);
 // Yellow draped columns and blue stage valance.
 for(const x of [-5.0,-3.0,-1.0,1.0,3.0,5.0]){
  const drape=box(stage,.23,3.35,.14,x,2.35,-3.30,gold);
  drape.rotation.z=(x<0?-.035:.035);
  sphere(stage,.22,.22,.12,x,4.12,-3.28,gold);
 }
 for(const x of [-4.7,-2.8,-.9,.9,2.8,4.7]) addStar(stage,x,3.85,-3.22,.43,white);
 for(const x of [-3.8,-1.8,0,1.8,3.8]) sphere(stage,.65,.22,.18,x,4.62,-3.30,cloud);
 for(let i=0;i<7;i++) addStar(stage,(i-3)*1.35,.84,2.78,.25,gold);
 box(stage,12.4,.28,.16,0,.82,2.78,blue);
}
function addWeddingSet(stage,outdoor){
 const ivory=m('#eee4d5',.02,.9),gold=m('#c7a66a',.38,.5),green=m('#477451',.02,.9),curtain=m('#f5eee4',.02,.94);
 box(stage,12.55,4.35,.10,0,2.78,-3.49,ivory);
 // Soft ivory arch, paired columns and floral arrangements.
 for(const x of [-2.9,2.9]){
  cylinder(stage,.075,3.35,x,2.36,-3.25,gold,0);
  sphere(stage,.20,.20,.20,x,4.08,-3.25,gold);
  for(let j=0;j<4;j++) addFlowerCluster(stage,x+(j%2)*.25-.12,3.85-(j%3)*.18,-3.05,.9);
 }
 box(stage,5.95,.12,.12,0,4.04,-3.25,gold);
 box(stage,5.2,2.9,.06,0,2.52,-3.38,curtain);
 for(const x of [-5.25,5.25]){
  for(let j=0;j<5;j++) addFlowerCluster(stage,x+(j-2)*.16,1.0+j*.25,-2.9,.8);
  for(let j=0;j<3;j++) sphere(stage,.18,.42,.12,x+(j-1)*.18,1.1,-2.95,green);
 }
 if(outdoor){
  addCanopy(stage);
  for(const x of [-7.1,7.1]) addPlant(stage,x,2.4);
 }
}
export function createAmpCabinet(kind='guitar'){
 const g=new THREE.Group();g.userData.kind=kind+'Amp';
 const body=m('#151a20',.22,.78),grille=m('#252d36',.24,.72),edge=m('#858d96',.52,.42),coneMat=m('#0c1117',.12,.82);
 box(g,.72,.88,.48,0,.44,0,body);
 box(g,.67,.72,.035,0,.43,.255,grille);
 cylinder(g,.22,.025,0,.43,.285,edge,Math.PI/2);
 cylinder(g,.17,.035,0,.43,.305,coneMat,Math.PI/2);
 for(let i=0;i<5;i++)box(g,.07,.025,.02,-.24+i*.12,.78,.28,edge);
 return g;
}
function addString(g,x1,y1,z1,x2,y2,z2,mat){
 const points=[new THREE.Vector3(x1,y1,z1),new THREE.Vector3(x2,y2,z2)];
 const geo=new THREE.BufferGeometry().setFromPoints(points);
 const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:mat.color}));g.add(line);return line;
}
export function createDrumKit(){
 const g=new THREE.Group();g.userData.kind='drumKit';
 const shell=m('#a97932',.28,.46),chrome=m('#bfc7ce',.72,.28),skin=m('#e6e8e8',.08,.58),black=m('#151b22',.22,.72),gold=m('#c6a85d',.7,.25);
 // Bass drum facing the audience.
 cylinder(g,.52,.52,0,.72,.12,black,Math.PI/2);
 cylinder(g,.49,.025,0,.72,.405,chrome,Math.PI/2);
 cylinder(g,.43,.028,0,.72,.425,skin,Math.PI/2);
 // Snare and two toms.
 for(const [x,y,z,r] of [[-.65,1.02,.1,.27],[.48,1.24,-.12,.27],[-.15,1.42,-.25,.23]]){
  cylinder(g,r,.28,x,y,z,shell,0);
  cylinder(g,r+.015,.035,x,y+.15,z,chrome,0);
  cylinder(g,r-.025,.02,x,y+.17,z,skin,0);
  cylinder(g,.018,.78,x,y-.34,z,chrome,0);
 }
 // Floor tom.
 cylinder(g,.34,.48,.78,.91,-.25,shell,0);
 cylinder(g,.35,.035,.78,1.16,-.25,chrome,0);
 // Cymbal stands and discs.
 for(const [x,y,z,r] of [[-1.0,1.86,-.28,.36],[.95,1.95,-.38,.34],[-.55,1.72,.55,.25]]){
  cylinder(g,.016,y,x,y/2,z,chrome,0);
  cylinder(g,r,.035,x,y,z,gold,0);
  sphere(g,.08,.035,.08,x,y+.025,z,gold);
 }
 // Compact drum monitor/amplifier, shown as an illustrative stage monitor.
 const drumAmp=createAmpCabinet('drum');drumAmp.position.set(1.18,0,-.35);g.add(drumAmp);
 // Drum throne and pedal.
 cylinder(g,.22,.12,0,.98,-.8,black,0);
 cylinder(g,.035,.55,0,.72,-.8,chrome,0);
 box(g,.24,.06,.35,0,.05,.48,chrome);
 g.userData.label='Set drum + ampli/monitor drum';
 return g;
}
export function createGuitarRig(kind='guitar'){
 const g=new THREE.Group();g.userData.kind=kind+'Rig';
 const isBass=kind==='bass';
 const wood=m(isBass?'#5c3425':'#b65c31',.28,.42),neck=m('#5b3d2c',.28,.48),metal=m('#c8cdd2',.78,.24),black=m('#151a20',.2,.72),white=m('#e8e3d8',.18,.42);
 // Rounded instrument body, long neck, headstock and visible strings.
 sphere(g,isBass?.38:.43,isBass?.57:.50,.14,0,.83,0,wood);
 sphere(g,.22,.18,.15,-.17,1.15,.01,wood);
 box(g,.13,isBass?1.62:1.42,.105,.03,1.84,0,neck);
 box(g,.23,.34,.13,.03,isBass?2.77:2.63,0,wood);
 for(let i=0;i<4;i++){
  const x=-.045+i*.03;
  addString(g,x,.48,.145,x,isBass?2.88:2.75,.08,metal);
 }
 for(let i=0;i<8;i++)box(g,.15,.018,.11,.03,.95+i*.13,.11,metal);
 for(const x of [-.20,.20])box(g,.05,.12,.08,x,.55,.12,black);
 const amp=createAmpCabinet(isBass?'bass':'guitar');
 amp.position.set(isBass?-1.0:.92,.0,-.25);g.add(amp);
 g.userData.label=isBass?'Bass + ampli bass':'Gitar + ampli gitar';
 return g;
}
export function createKeyboardRig(){
 const g=new THREE.Group();g.userData.kind='keyboardRig';
 const body=m('#151b22',.24,.55),white=m('#f5f3eb',.12,.38),black=m('#11151a',.16,.62),metal=m('#8b959f',.68,.32);
 box(g,1.78,.16,.52,0,1.05,0,body);
 for(let i=0;i<22;i++){
  const x=-.82+i*.078;
  box(g,.071,.035,.31,x,1.145,.035,white);
  if(i%3!==2 && i<21)box(g,.043,.045,.18,x+.037,1.18,-.055,black);
 }
 const left=box(g,.055,1.02,.055,-.55,.55,-.02,metal);left.rotation.z=-.24;
 const right=box(g,.055,1.02,.055,.55,.55,-.02,metal);right.rotation.z=.24;
 box(g,1.35,.06,.06,0,.23,-.02,metal);
 const amp=createAmpCabinet('keyboard');amp.position.set(1.35,0,-.18);g.add(amp);
 g.userData.label='Keyboard + stand + ampli keyboard';
 return g;
}
export function buildStageBase(scene, sceneOptions={}){
 const style=sceneOptions.key||'seminar';
 const outdoor=!!sceneOptions.outdoor;
 const stage=new THREE.Group();stage.userData.kind='stage';stage.userData.sceneStyle=style;stage.userData.movingLights=[];scene.add(stage);
 const deckColor=style==='school'?'#234a93':style.startsWith('wedding')?'#5c5148':'#252c39';
 const deck=m(deckColor,.22,.78),edges=m('#d0d8e2',.54,.36),backdrop=m('#192332',.18,.85);
 // Environment floor and raised stage platform.
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(42,34),m(outdoor?'#9c9a7c':'#777b7e',.02,.96));
 ground.rotation.x=-Math.PI/2;ground.position.y=-.035;ground.receiveShadow=true;scene.add(ground);
 box(stage,12.2,.63,6.25,0,.315,-.48,deck);
 box(stage,12.35,.09,6.38,0,.66,-.48,m(style==='school'?'#1d4fa9':'#364e67',.18,.65));
 const wallColor=style==='seminar'?'#7b8084':style==='school'?'#123d8b':style.startsWith('wedding')?'#e9dfd0':'#10161d';
 box(stage,12.6,4.42,.11,0,2.83,-3.64,m(wallColor,.08,.9));
 for(const x of [-6.28,6.28]){
  box(stage,.10,4.16,.12,x,2.62,-3.55,edges);
  box(stage,.10,4.13,.10,x,2.62,2.22,edges);
 }
 box(stage,12.72,.14,.16,0,4.75,-3.5,edges);
 if(style==='concert'){
  addConcertRig(stage);
  // Center LED / blackout panel and side drapes.
  box(stage,4.6,2.55,.08,0,2.72,-3.48,m('#30363d',.12,.7));
  for(const x of [-5.75,5.75])box(stage,.75,4.1,.08,x,2.65,-3.42,m('#080c12',.08,.94));
  if(outdoor)addCanopy(stage);
 } else if(style==='seminar'){
  addSeminarSet(stage);
  if(outdoor)addCanopy(stage);
 } else if(style==='school'){
  addSchoolSet(stage);
  if(outdoor)addCanopy(stage);
 } else if(style==='wedding_indoor' || style==='wedding_outdoor'){
  addWeddingSet(stage,outdoor);
 } else {
  if(outdoor)addCanopy(stage);
  box(stage,6.2,2.5,.08,0,2.75,-3.48,m('#34383d',.08,.82));
 }
 // Stage front fascia.
 box(stage,12.28,.32,.16,0,.49,2.68,m(style==='school'?'#174b9b':style.startsWith('wedding')?'#4a3c34':'#171e28',.12,.78));
 if(style==='concert'){
  // Low, animated blue/amber beam sweeps make the concert preset feel live.
  stage.userData.movingLights.forEach(({beam})=>{beam.renderOrder=2;});
 }
 const ambient=new THREE.HemisphereLight('#ffffff',outdoor?'#59604b':'#3d4656',outdoor?1.8:2.0);scene.add(ambient);
 const key=new THREE.DirectionalLight(outdoor?'#fff6e6':'#fff4dc',2.35);key.position.set(-5,9,7);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-12;key.shadow.camera.right=12;key.shadow.camera.top=11;key.shadow.camera.bottom=-11;scene.add(key);
 const fill=new THREE.DirectionalLight(style.startsWith('wedding')?'#ffe2c3':'#a4d4ff',1.10);fill.position.set(7,5,-3);scene.add(fill);
 return stage;
}
