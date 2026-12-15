<?php

namespace App\Services;

/**
 * Basis pengetahuan hasil wawancara Owner JR Audio (Oktober 2026).
 * Bukan standar akustik, bukan tarif final, dan tidak menggantikan penilaian crew.
 *
 * Jika Owner meralat jumlah unit, ubah nilai di sini. Setiap perubahan
 * harus diuji bersama daftar inventaris dan contoh kasus nyata.
 */
final class RecommendationRules
{
    public const VERSION = 'rule-based-v4-instrumen-mic-kabel-owner';

    public const PAKET = [
        'paket2500' => [
            'nama' => 'Paket 2500',
            'subwoofer' => 2,
            'speaker_utama' => 2,
            'monitor' => 1,
            'mic_wireless' => 2,
            'speaker_opsi' => ['line_array', 'huper'],
            'catatan' => 'Dua line array ATAU dua speaker aktif Huper 15 inci; pilihannya harus disesuaikan dengan lokasi.',
        ],
        'paket5000' => [
            'nama' => 'Paket 5000',
            'subwoofer' => 4,
            'speaker_utama' => 4,
            'monitor' => 2,
            'mic_wireless' => 4,
            'speaker_opsi' => ['line_array'],
            'catatan' => 'Empat line array. Mikrofon kabel tambahan sesuai kebutuhan penyewa.',
        ],
    ];
    /**
     * Memilih paket berdasarkan kebutuhan UNIT yang secara eksplisit diketahui pelanggan.
     * Tidak menebak kapasitas teknis dari jumlah peserta/luas lokasi (belum ada patokan Owner).
     * Nilai 0 = belum tahu, bukan kebutuhan nol.
     *
     * @return array{kode:string, alasan:string, keyakinan:string}
     */
    public static function pilihOtomatis(array $input): array
    {
        $wireless = max(0, (int) ($input['jumlah_mic_wireless'] ?? 0));
        $micKabel = max(0, (int) ($input['jumlah_mic_kabel'] ?? 0));
        $monitor = max(0, (int) ($input['jumlah_monitor'] ?? 0));
        $khusus = !empty($input['perlu_peralatan_custom']);
        $pakaiAlatMusik = ($input['pakai_alat_musik'] ?? 'belum_tahu') === 'ya';
        $jenisAcara = (string) ($input['jenis_acara'] ?? 'lainnya');
        $kegiatan = (string) ($input['kegiatan'] ?? 'umum');
        $acaraPanggungMusik = in_array($jenisAcara, ['live_music', 'konser', 'makrab'], true)
            || $kegiatan === 'musik_live';

        // Kebutuhan di luar ambang Paket 5000 selalu mengalahkan rekomendasi paket.
        if ($micKabel > 3) {
            return [
                'kode' => 'custom',
                'alasan' => 'Kebutuhan mikrofon kabel lebih dari 3 unit, sehingga pengajuan masuk kategori Custom dan perlu dikonfirmasi bersama crew.',
                'keyakinan' => 'konsultasi',
            ];
        }

        if ($khusus || $wireless > 4 || $monitor > 2) {
            return [
                'kode' => 'custom',
                'alasan' => 'Acaramu membutuhkan perlengkapan di luar pilihan paket yang tersedia. Tim kami akan membantu menyusun penawaran khusus.',
                'keyakinan' => 'konsultasi',
            ];
        }

        if ($pakaiAlatMusik) {
            return [
                'kode' => 'paket5000',
                'alasan' => 'Kamu memilih menggunakan alat musik. Paket 5000 menjadi rekomendasi awal untuk kebutuhan panggung musik; detail instrumen dan perlengkapannya tetap dikonfirmasi crew.',
                'keyakinan' => 'berdasarkan-kebutuhan-alat-musik',
            ];
        }

        if ($acaraPanggungMusik) {
            return [
                'kode' => 'paket5000',
                'alasan' => 'Jenis acara ini membutuhkan konfigurasi panggung hiburan. Paket 5000 menjadi rekomendasi awal, dengan penyesuaian akhir oleh crew.',
                'keyakinan' => 'berdasarkan-jenis-acara',
            ];
        }

        if ($wireless > 2 || $monitor > 1) {
            return [
                'kode' => 'paket5000',
                'alasan' => 'Paket 5000 lebih sesuai dengan jumlah mikrofon atau monitor yang kamu butuhkan.',
                'keyakinan' => 'berdasarkan-kebutuhan-alat',
            ];
        }

        return [
            'kode' => 'paket2500',
            'alasan' => 'Paket 2500 bisa menjadi pilihan awal untuk kebutuhan yang kamu isi, tetapi bukan jaminan kecocokan sebelum kondisi lokasi diperiksa.',
            'keyakinan' => 'kandidat-awal',
        ];
    }

    /**
     * Menafsirkan rentang harga dari tabel paket, mis. "Rp 600.000 - Rp 800.000".
     * Tidak memakai harga proyek contoh sebagai tarif standar.
     * @return array{minimum:int, maksimum:int, teks:string}|null
     */
    public static function bacaRentangHarga(?string $teks): ?array
    {
        if (!$teks || !preg_match_all('/(?:Rp\s*)?([0-9][0-9.]*)/i', $teks, $matches)) {
            return null;
        }
        $angka = array_map(static fn (string $v): int => (int) str_replace('.', '', $v), $matches[1]);
        if (count($angka) < 2 || $angka[0] <= 0 || $angka[1] < $angka[0]) {
            return null;
        }
        return ['minimum' => $angka[0], 'maksimum' => $angka[1], 'teks' => $teks];
    }

}
