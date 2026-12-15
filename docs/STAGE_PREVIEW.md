# JR Audio Stage Preview — v2.3.0

Stage Preview tetap mengikuti alur **simpan dahulu**. Komponen 3D hanya dimuat pada halaman Kode Pengajuan setelah pengajuan tersimpan dan hanya untuk Paket 2500 atau Paket 5000. Pengajuan Custom tidak diberi layout standar karena komposisi akhirnya perlu ditentukan crew.

## Alur pelanggan

1. Pelanggan mengisi detail acara pada formulir rekomendasi.
2. Formulir menanyakan **“Apakah acara akan memakai alat musik?”** dengan pilihan Ya, Tidak, atau Belum tahu.
3. Pelanggan melihat hasil rekomendasi dan mengisi nama serta nomor WhatsApp.
4. Pelanggan menekan **Simpan & Lanjut ke WhatsApp**.
5. Backend menyimpan input acara ke `pengajuan_sewa.kebutuhan_json` yang sudah tersedia.
6. Halaman Kode Pengajuan menampilkan Stage Preview sesuai paket, jenis acara, lokasi indoor/outdoor, dan pilihan alat musik.
7. Tombol WhatsApp berada setelah Stage Preview. Pesan hanya dibuka sebagai draft; pelanggan tetap menekan Kirim sendiri.

## Rules rekomendasi

- Memilih penggunaan alat musik = rekomendasi Paket 5000.
- Live music, konser/pertunjukan, dan makrab = rekomendasi Paket 5000.
- Mikrofon kabel 1–3 unit masih dapat memakai Paket 2500/5000 sesuai kebutuhan lain.
- Mikrofon kabel lebih dari 3 unit = Custom.
- Wireless lebih dari 4, monitor lebih dari 2, atau kebutuhan custom eksplisit = Custom.
- Ambang Custom mengalahkan rekomendasi Paket 5000.

## Preset visual

| Jenis acara | Preset 3D |
|---|---|
| Live music / konser / pertunjukan | Panggung konser, truss, line array gantung, lighting bergerak |
| Makrab | Panggung konser / hiburan |
| Seminar / meeting | Layar presentasi, podium, tanaman dekoratif, speaker samping |
| Acara sekolah | Backdrop biru, ornamen bintang, draperi kuning |
| Pernikahan indoor | Backdrop ivory, arch dan dekor bunga |
| Pernikahan outdoor | Dekor wedding, canopy/tenda, tanaman luar |
| Acara kampus | Preset kampus; kegiatan musik live memakai panggung hiburan |

Preset mempertahankan jenis acara. Contohnya, pernikahan yang memakai band tetap memakai dekor wedding, tetapi instrumen band ikut ditampilkan.

## Contoh instrumen ketika pelanggan memilih “Ya”

Stage Preview menampilkan contoh visual:

- Set drum + ampli/monitor drum.
- Gitar + ampli gitar.
- Keyboard + stand + ampli keyboard.
- Bass + ampli bass.

Objek instrumen merupakan **contoh visual**, bukan item inventaris yang otomatis dipesan atau dijamin tersedia. Ketersediaan dan konfigurasi aktual tetap dikonfirmasi crew.

## Implementasi

- Input form: `resources/views/rekomendasi/form.blade.php`.
- Rules paket: `app/Services/RecommendationRules.php`.
- Perhitungan perlengkapan/catatan crew: `app/Services/RecommendationService.php`.
- Penyimpanan dan pesan WhatsApp: `app/Http/Controllers/PengajuanPublikController.php`.
- Visualisasi 3D: `public/assets/stage-preview/`.
- Partial halaman Kode Pengajuan: `resources/views/pengajuan/partials/stage-preview.blade.php`.
- Harga Paket 5000: migration `2026_11_30_000001_update_paket_5000_price_range.php`.

Scene 3D dan instrumen dibuat secara prosedural dengan Three.js lokal. Anime.js dipakai untuk animasi perakitan jika CDN tersedia; tanpa Anime.js, susunan tetap tampil. Lampu panggung konser bergerak melalui animasi render loop lokal.

## Batasan

- Geometri merupakan ilustrasi, bukan gambar kerja rigging, perhitungan cakupan suara, atau panduan keselamatan penumpukan.
- Simulasi tidak memesan stok, tidak menambahkan item inventaris, dan tidak mengubah transaksi.
- Stage Preview memerlukan WebGL. Jika gagal, fallback SVG 2D tetap tersedia.
