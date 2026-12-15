<?php
/**
 * Smoke test logika PHP murni yang dapat dijalankan tanpa PHPUnit.
 * Tidak menggantikan unit/integration test atau pengujian database.
 */
require dirname(__DIR__).'/vendor/autoload.php';

use App\Http\Middleware\NormalizeMoneyInput;
use App\Services\PembayaranWorkflowService;
use App\Services\PelangganNomorService;
use App\Services\RecommendationRules;
use App\Services\RecommendationService;
use App\Support\KodePengajuan;
use App\Support\PengajuanLabel;

$makeBarang = static fn (int $id, string $nama, string $kategori, int $harga, int $stok) => (object) [
    'id_barang' => $id, 'nama_barang' => $nama, 'kategori' => $kategori,
    'harga_sewa' => $harga, 'stok' => $stok,
];
$catalog = collect([
    $makeBarang(1, 'Speaker Array', 'Speaker', 200000, 6),
    $makeBarang(2, 'Speaker Huper 15 inch', 'Speaker', 175000, 4),
    $makeBarang(3, 'Subwoofer 18 inch', 'Subwoofer', 250000, 4),
    $makeBarang(4, 'Mic wireless', 'Microphone', 150000, 4),
    $makeBarang(5, 'Mixer 24 Ch', 'Mixer', 250000, 1),
]);
$recommendationBase = [
    'jenis_acara'=>'acara_kampus', 'jumlah_peserta'=>100, 'lokasi'=>'indoor',
    'kegiatan'=>'umum', 'kondisi_ruangan'=>'normal', 'butuh_bass'=>'ya',
    'kondisi_listrik'=>'cukup', 'durasi_jam'=>12, 'anggaran'=>1000000,
    'luas_panjang'=>20, 'luas_lebar'=>15, 'jumlah_mic_wireless'=>0,
    'jumlah_mic_kabel'=>0, 'jumlah_monitor'=>0, 'perlu_peralatan_custom'=>false,
];
$recommendationService = new RecommendationService();
$instrumentResult = $recommendationService->dariKatalog(array_merge($recommendationBase, ['pakai_alat_musik'=>'ya']), $catalog);
$threeCableResult = $recommendationService->dariKatalog(array_merge($recommendationBase, ['jumlah_mic_kabel'=>3]), $catalog);
$fourCableResult = $recommendationService->dariKatalog(array_merge($recommendationBase, ['jumlah_mic_kabel'=>4]), $catalog);

$checks = [
    'Paket 2500 dipilih untuk kebutuhan dasar' => RecommendationRules::pilihOtomatis(['jumlah_mic_wireless'=>2,'jumlah_monitor'=>1])['kode'] === 'paket2500',
    'Paket 5000 dipilih untuk 3 mikrofon wireless' => RecommendationRules::pilihOtomatis(['jumlah_mic_wireless'=>3,'jumlah_monitor'=>1])['kode'] === 'paket5000',
    'Kebutuhan di luar paket diarahkan ke custom' => RecommendationRules::pilihOtomatis(['jumlah_mic_wireless'=>5,'jumlah_monitor'=>1])['kode'] === 'custom',
    'Tiga mikrofon kabel masih dapat memakai paket' => RecommendationRules::pilihOtomatis(['jumlah_mic_kabel'=>3])['kode'] === 'paket2500',
    'Empat mikrofon kabel diarahkan ke custom' => RecommendationRules::pilihOtomatis(['jumlah_mic_kabel'=>4])['kode'] === 'custom',
    'Penggunaan alat musik merekomendasikan Paket 5000' => RecommendationRules::pilihOtomatis(['pakai_alat_musik'=>'ya'])['kode'] === 'paket5000',
    'Makrab merekomendasikan Paket 5000' => RecommendationRules::pilihOtomatis(['jenis_acara'=>'makrab'])['kode'] === 'paket5000',
    'Rentang harga Paket 5000 baru terbaca' => RecommendationRules::bacaRentangHarga('Rp 1.200.000 - Rp 1.500.000')['minimum'] === 1200000 && RecommendationRules::bacaRentangHarga('Rp 1.200.000 - Rp 1.500.000')['maksimum'] === 1500000,
    'RecommendationService memilih Paket 5000 saat alat musik Ya' => $instrumentResult['pilihan_paket'] === 'paket5000' && str_contains(implode(' ', $instrumentResult['kebutuhan_crew']), 'set drum'),
    'RecommendationService mempertahankan paket untuk 3 mic kabel' => $threeCableResult['pilihan_paket'] === 'paket2500',
    'RecommendationService menjadikan 4 mic kabel Custom' => $fourCableResult['pilihan_paket'] === 'custom',
    'Nomor 08 dinormalisasi ke 62' => PelangganNomorService::normalisasi('081234567890') === '6281234567890',
    'Nomor +62 dinormalisasi konsisten' => PelangganNomorService::normalisasi('+62 812-3456-7890') === '6281234567890',
    'Sisa denda dihitung setelah pembayaran sewa' => PembayaranWorkflowService::ringkas(1000000,100000,1000000,30000)['sisa_denda'] === 70000,
    'Kelebihan pembayaran lama menjadi kredit denda' => PembayaranWorkflowService::ringkas(1000000,100000,1075000,0)['sisa_denda'] === 25000,
    'Kode pengajuan memiliki format ringkas' => KodePengajuan::tampil(12,'2026-11-02 13:25:00') === 'PGJ-261102-00012',
    'Label pilihan ditampilkan ramah' => PengajuanLabel::tampil('live_music') === 'Live Music',
    'Format rupiah dikelompokkan menjadi angka' => NormalizeMoneyInput::normalize('2.500.000') === '2500000',
    'Format desimal tidak diubah diam-diam' => NormalizeMoneyInput::normalize('10.50') === '10.50',
];

$failed = [];
foreach ($checks as $label => $passed) {
    echo ($passed ? '[PASS] ' : '[FAIL] ').$label.PHP_EOL;
    if (!$passed) $failed[] = $label;
}
echo PHP_EOL.count($checks).' pemeriksaan; '.(count($checks)-count($failed)).' lulus; '.count($failed).' gagal.'.PHP_EOL;
exit($failed ? 1 : 0);
