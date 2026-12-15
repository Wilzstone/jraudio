import assert from 'node:assert/strict';
import {
  VEHICLES, PARTS, CREW, autoAdd, canAdd, placeSoundColumn,
  moveItem, moveRigItem, removeItem, inspection, rigZ, rigLimits,
  rigPose, wallPose, stats,
} from '../../public/assets/horeg/rules-v080.mjs';

function build(vehicle, keys) {
  const items = [];
  for (const key of keys) {
    const result = autoAdd(items, vehicle, key);
    assert.equal(result.ok, true, `${vehicle}/${key}: ${result.error ?? 'gagal ditempatkan'}`);
    items.push(result.item);
  }
  return items;
}

// Konfigurasi kendaraan dan rakitan minimum harus konsisten pada seluruh pilihan.
for (const [vehicle, expected] of Object.entries({
  pickup: { payload: 1350, ampMax: 5000, rigCols: 4, rigRows: 4 },
  truck: { payload: 3300, ampMax: 12000, rigCols: 5, rigRows: 5 },
  towing: { payload: 6100, ampMax: 20000, rigCols: 6, rigRows: 6 },
})) {
  const v = VEHICLES[vehicle];
  assert.equal(v.payload, expected.payload);
  assert.equal(v.ampMax, expected.ampMax);
  assert.deepEqual(rigLimits(vehicle), { cols: expected.rigCols, rows: expected.rigRows });

  const items = build(vehicle, ['sub18', 'sub18', 'mid15', 'horn', 'amp', 'mixer', 'dsp', 'gen5', 'rig', 'wall']);
  const result = inspection(items, vehicle, 'Adit', 'Dika');
  assert.equal(result.ok, true, `${vehicle}: ${result.errors.join('; ')}`);
  assert.equal(result.stats.ampOutput, expected.ampMax);
  assert.equal(result.stats.supply, 5000);

  const sound = items.filter(item => ['sub18', 'mid15', 'horn'].includes(item.key));
  assert(sound.every(item => item.z < 0), 'Speaker harus berada di sisi belakang bak');
  assert(items.find(item => item.key === 'rig').z < -v.length / 2, 'Rigging harus menggantung di belakang bak');
  assert.equal(items.find(item => item.key === 'wall').z, rigZ(vehicle) - 0.055);
}

// Penempatan speaker kiri/tengah/kanan bersifat eksplisit dan tidak menggeser diam-diam.
for (const column of ['left', 'center', 'right']) {
  const result = placeSoundColumn([], 'pickup', 'sub18', column);
  assert.equal(result.ok, true, result.error);
  if (column === 'left') assert(result.item.x < 0);
  if (column === 'center') assert.equal(result.item.x, 0);
  if (column === 'right') assert(result.item.x > 0);
}
assert.equal(placeSoundColumn([], 'pickup', 'amp', 'center').ok, false);
assert.equal(placeSoundColumn([], 'pickup', 'sub18', 'middle').ok, false);
assert.equal(canAdd([], 'unknown', 'sub18').ok, false);

// Aturan posisi, rotasi, amplifier, dan genset.
const firstSub = autoAdd([], 'pickup', 'sub18').item;
assert.equal(moveItem([firstSub], 'pickup', firstSub.id, 0, 0.2).ok, false, 'Speaker tidak boleh pindah ke baris depan');
assert.equal(moveItem([firstSub], 'pickup', firstSub.id, 0, 0, true).ok, false, 'Arah speaker terkunci');
assert.equal(canAdd([autoAdd([], 'pickup', 'amp').item], 'pickup', 'amp').ok, false, 'Satu amplifier per kendaraan');
assert.equal(canAdd([], 'pickup', 'gen12').ok, false, 'Pickup tidak menerima genset 12 kVA');
assert.equal(canAdd([], 'pickup', 'gen20').ok, false, 'Genset 20 kVA hanya untuk towing');
assert.equal(canAdd([], 'towing', 'gen20').ok, true);
const generator = autoAdd([], 'pickup', 'gen5').item;
assert.equal(canAdd([generator], 'pickup', 'gen5').ok, false, 'Satu genset per kendaraan');

// Rigging dan aksesori: harus punya rig, memilih slot, dan tidak bertabrakan.
assert.equal(canAdd([], 'pickup', 'moving', 0, 0, 0, undefined, { col: 0, row: 0 }).ok, false);
const rig = canAdd([], 'pickup', 'rig');
assert.equal(rig.ok, true);
assert.equal(rig.item.z, rigZ('pickup'));
assert.equal(canAdd([rig.item], 'pickup', 'moving').ok, false, 'Lampu wajib memilih slot grid');
const lampLeft = canAdd([rig.item], 'pickup', 'moving', 0, 0, 0, undefined, { col: 0, row: 0 });
assert.equal(lampLeft.ok, true, lampLeft.error);
const lampRight = canAdd([rig.item, lampLeft.item], 'pickup', 'spot', 0, 0, 0, undefined, { col: 3, row: 0 });
assert.equal(lampRight.ok, true, lampRight.error);
assert.equal(canAdd([rig.item, lampLeft.item], 'pickup', 'spot', 0, 0, 0, undefined, { col: 0, row: 0 }).ok, false);
const movedLamp = moveRigItem([rig.item, lampLeft.item, lampRight.item], 'pickup', lampLeft.item.id, 1, 0);
assert.equal(movedLamp.ok, true, movedLamp.error);
assert.equal(movedLamp.items.find(item => item.id === lampLeft.item.id).col, 1);
assert.equal(wallPose('pickup').z < rig.item.z, true, 'Video wall berada di belakang rangka rigging');
const lampPose = rigPose('pickup', 0, 0, 'moving');
assert.equal(lampPose.col, 0);
assert.equal(lampPose.row, 0);
assert(lampPose.x < 0, 'Slot pertama dimulai dari sisi kiri rigging');
const withoutRig = removeItem([rig.item, lampLeft.item, lampRight.item], rig.item.id);
assert.equal(withoutRig.length, 0, 'Menghapus rigging juga menghapus perangkat yang bergantung padanya');

// Penghapusan penopang tidak boleh meninggalkan speaker bertumpuk tanpa dasar.
const stack = [];
for (const key of ['sub18', 'sub18', 'mid15', 'horn']) {
  const result = autoAdd(stack, 'pickup', key);
  assert.equal(result.ok, true, result.error);
  stack.push(result.item);
}
assert(stack.some(item => item.y > 0), 'Pengujian harus benar-benar membentuk tumpukan');
const remaining = removeItem(stack, stack[0].id);
assert.equal(remaining.length, 1, 'Subwoofer di sisi lain harus tetap ada');
assert.equal(remaining[0].key, 'sub18', 'Tingkat di atas subwoofer yang dihapus harus ikut terhapus');

// Pemeriksaan harus memberi alasan ketika rakitan belum lengkap.
const incomplete = inspection([], 'pickup', '', '');
assert.equal(incomplete.ok, false);
assert(incomplete.errors.some(message => message.includes('speaker')));
assert(incomplete.errors.some(message => message.includes('amplifier')));
assert.deepEqual(CREW, ['Adit', 'Dika', 'Kepin', 'Galen', 'Andra', 'Nio']);
assert.equal(PARTS.hornmini.maxTop, 65);
// Sample towing build: two sub levels + one mid level + at most seven Horn Mini levels.
const towing = VEHICLES.towing;
const hornTower = [];
function addSymmetricLayer(key) {
  const draft = [];
  for (const x of [-0.79, 0, 0.79]) {
    const z = -towing.length / 2 + PARTS[key].d / 2 + 0.12;
    const result = canAdd([...hornTower, ...draft], 'towing', key, x, z);
    assert.equal(result.ok, true, `${key} layer: ${result.error ?? ''}`);
    draft.push(result.item);
  }
  hornTower.push(...draft);
  return draft;
}
addSymmetricLayer('sub18');
addSymmetricLayer('sub18');
addSymmetricLayer('mid15');
for (let layer = 1; layer <= 7; layer++) {
  const added = addSymmetricLayer('hornmini');
  assert(added.every(item => item.level === layer + 3));
}
for (const x of [-0.79, 0, 0.79]) {
  const z = -towing.length / 2 + PARTS.hornmini.d / 2 + 0.12;
  assert.equal(canAdd(hornTower, 'towing', 'hornmini', x, z).ok, false, 'Lapisan Horn Mini ke-8 harus ditolak');
}
assert.equal(stats([], 'pickup').supply, 0);

console.log('PASS — Horeg v0.8.0: kendaraan, kapasitas, penempatan speaker, amplifier, genset, rigging, grid lampu, penghapusan tumpukan, dan inspeksi.');
