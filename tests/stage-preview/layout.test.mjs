import {makeStageLayout, DIM, FLOOR_TOP, resolveScenePreset} from '../../public/assets/stage-preview/stage-layout.js';
import assert from 'node:assert/strict';
let n=0;
for(const [paket,expected] of [['paket2500',{sub:2,main:2,mid:4,midPerSide:2,monitor:1,wireless:2}],['paket5000',{sub:4,main:4,mid:8,midPerSide:4,monitor:2,wireless:4}]]){
 const l=makeStageLayout(paket,3,true);assert(l);
 for(const [key,val] of Object.entries(expected)){assert.equal(l.counts[key],val,`${paket} ${key}`);n++;}
 const mids=l.items.filter(p=>p.kind==='mid');
 assert.equal(mids.length,expected.mid);n++;
 for(const side of [-1,1]){
  const perSide=mids.filter(p=>p.side===side);
  assert.equal(perSide.length,expected.midPerSide);n++;
  assert(perSide.every(p=>p.x===perSide[0].x && p.z===perSide[0].z),'Stack mid miring');n++;
  assert(perSide.every(p=>p.level>=1));n++;
  for(let i=1;i<perSide.length;i++){assert(Math.abs(perSide[i].y-perSide[i-1].y-DIM.mid.height)<1e-9,'Tumpukan mid tidak berjarak tepat');n++;}
 }
 assert.equal(l.items.filter(p=>p.kind==='wired').length,3);n++;
 assert(l.items.filter(p=>p.kind==='wired').every(p=>p.cable===true));n++;
 assert(l.items.filter(p=>p.kind==='wireless').every(p=>p.cable===false));n++;
 assert(l.items.filter(p=>p.kind==='monitor').every(p=>p.facing==='stage'));n++;
 // left and right piece counts mirror one another
 for(const kind of ['sub','main','mid']){
  const left=l.items.filter(p=>p.kind===kind&&p.x<0).map(p=>[Math.abs(p.x),p.y,p.z].join(',')).sort();
  const right=l.items.filter(p=>p.kind===kind&&p.x>0).map(p=>[Math.abs(p.x),p.y,p.z].join(',')).sort();
  assert.deepEqual(left,right,`Simetri ${kind} ${paket}`);n++;
 }
}
assert.equal(makeStageLayout('custom',2,false),null);n++;
assert.equal(makeStageLayout('paket5000',100,false).counts.wiredShown,6);n++;
assert.equal(makeStageLayout('paket2500',0,false).items.filter(p=>p.kind==='wired').length,0);n++;
const concert=makeStageLayout('paket5000',2,false,{jenisAcara:'konser',lokasi:'outdoor',kegiatan:'umum',pakaiAlatMusik:true});
assert.equal(concert.event.key,'concert');n++;
assert.equal(concert.event.outdoor,true);n++;
assert.equal(concert.pakaiAlatMusik,true);n++;
for(const kind of ['drumKit','guitarRig','keyboardRig','bassRig']){assert.equal(concert.items.filter(x=>x.kind===kind).length,1,`${kind} muncul saat pakai alat musik`);n++;}
assert.equal(concert.items.filter(x=>x.kind==='main').every(x=>x.hanging===true),true,'main speaker konser tergantung di truss');n++;
assert.equal(makeStageLayout('paket2500',0,false,{jenisAcara:'seminar'}).event.key,'seminar');n++;
assert.equal(makeStageLayout('paket2500',0,false,{jenisAcara:'sekolah'}).event.key,'school');n++;
assert.equal(makeStageLayout('paket2500',0,false,{jenisAcara:'sekolah',kegiatan:'musik_live'}).event.key,'school','acara sekolah mempertahankan desain sekolah saat memakai band');n++;
assert.equal(makeStageLayout('paket2500',0,false,{jenisAcara:'pernikahan',lokasi:'indoor'}).event.key,'wedding_indoor');n++;
assert.equal(makeStageLayout('paket2500',0,false,{jenisAcara:'pernikahan',lokasi:'outdoor'}).event.key,'wedding_outdoor');n++;
assert.equal(makeStageLayout('paket2500',0,false,{jenisAcara:'pernikahan',lokasi:'indoor',kegiatan:'musik_live'}).event.key,'wedding_indoor','wedding tetap memakai desain wedding saat band dipilih');n++;
assert.equal(resolveScenePreset('makrab','indoor').key,'concert');n++;
assert.equal(makeStageLayout('paket2500',0,false,{jenisAcara:'live_music',kegiatan:'umum'}).event.key,'concert');n++;
assert.equal(makeStageLayout('paket2500',0,false,{jenisAcara:'sekolah',pakaiAlatMusik:false}).counts.instruments,0);n++;
console.log(`PASS ${n} assertions: package counts, event scenes, concert hangs, instrument visibility, symmetry, mic cabling, custom hidden`);
