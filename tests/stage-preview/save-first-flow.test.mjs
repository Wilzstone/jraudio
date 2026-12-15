import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const patchRoot = resolve(here, '../..');
const read = (relative) => readFileSync(resolve(patchRoot, relative), 'utf8');
const resultView = read('resources/views/rekomendasi/hasil.blade.php');
const confirmationView = read('resources/views/pengajuan/konfirmasi.blade.php');
const partial = read('resources/views/pengajuan/partials/stage-preview.blade.php');

let checks = 0;
assert.match(resultView, /name="nama_pelanggan"/); checks++;
assert.match(resultView, /name="no_hp"/); checks++;
assert.match(resultView, /name="setuju"/); checks++;
assert.match(resultView, /Simpan &amp; Lanjut ke WhatsApp/); checks++;
assert.doesNotMatch(resultView, /pengajuan\.partials\.stage-preview/,
  'hasil rekomendasi must not render the 3D preview before saving'); checks++;
assert.doesNotMatch(resultView, /stage-contact-gate|data-stage-contact-form|data-stage-gate-hint/,
  'contact gate must not be used in the save-first flow'); checks++;
assert.match(confirmationView, /@if\(in_array\(\$pengajuan->rekomendasi_paket, \['paket2500', 'paket5000'\], true\)\)/); checks++;
assert.match(confirmationView, /@include\('pengajuan\.partials\.stage-preview'\)/); checks++;
assert.match(confirmationView, /Buka WhatsApp JR Audio/); checks++;
assert.ok(confirmationView.indexOf("@include('pengajuan.partials.stage-preview')") < confirmationView.indexOf('Buka WhatsApp JR Audio'),
  'Stage Preview must appear before the WhatsApp action'); checks++;
assert.match(partial, /data-stage-module=/); checks++;
assert.match(partial, /v=2\.3\.0/); checks++;
assert.match(partial, /data-event=/); checks++;
assert.match(partial, /data-location=/); checks++;
assert.match(partial, /data-instruments=/); checks++;
assert.match(confirmationView, /\$stageHidden = false/); checks++;

console.log(`PASS ${checks} assertions: Stage Preview is shown only after the public submission is saved`);
