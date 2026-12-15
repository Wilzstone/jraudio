# Sistem Informasi Manajemen Penyewaan Sound System — JR Audio

Aplikasi web terintegrasi berbasis **Laravel 12** untuk mendigitalisasi operasional penyewaan peralatan sound system **JR Audio** (Yogyakarta), menggabungkan **Website Publik interaktif** dan **Sistem Manajemen Internal multi-peran (Owner & Karyawan)**.

Dikembangkan sebagai **Proyek Informatika — Program Studi Informatika, Fakultas Sains dan Teknologi, Universitas Sanata Dharma (2026)**.

---

## Tim Pengembang & Pembagian Tanggung Jawab

| Anggota | NIM | Penanggung Jawab Utama |
|---|---|---|
| **Wilston Laurentius Dai Keraf** | 245314082 | Website Publik (Smart Recommendation, Pengajuan Publik, Stage Preview 3D, Horeg 3D) & Dashboard Analisis |
| **Thomas Paskal Eka Hari Murti** | 245314085 | Kelola Data Barang (CRUD, Stok, Maintenance) & Autentikasi (Login / Logout) |
| **Rafael Dogma Salvastore Sinaga** | 245314087 | Kelola Data Pelanggan & Kelola Data Karyawan |
| **Verrell Wongkar** | 245314101 | Kelola Transaksi, Kelola Pengembalian (Denda & Stok), Pembayaran / Reminder H-2 & Mitra |

---

## Fitur Utama

### 1. Website Publik (Tanpa Login)
- **Profil & Katalog Layanan**: Beranda (`/`), Tentang (`/tentang`), Katalog Barang dengan pencarian real-time (`/barang`), Daftar Paket (`/paket`), Galeri (`/galeri`), Partner (`/partner`), Lokasi Google Maps (`/lokasi`), dan Kontak WhatsApp (`/kontak`).
- **Smart Recommendation (`/rekomendasi`)**: Rekomendasi paket otomatis (**Paket 2500**, **Paket 5000**, atau **Custom**) berdasarkan jenis acara, jumlah peserta, lokasi indoor/outdoor, kondisi listrik/genset, alat musik, jumlah mikrofon/monitor, serta anggaran.
- **Pengajuan Sewa Publik & Stage Preview 3D (`/pengajuan/{kode}`)**: Penyimpanan pengajuan berkode unik (`JR-YYMMDD-XXXXXXXXXXXX`), visualisasi tata panggung interaktif **3D Three.js** (dengan fallback otomatis **SVG 2D**), dan tautan draft konsultasi WhatsApp (`wa.me`).
- **Horeg Simulator 3D (`/game/horeg`)**: Simulasi perakitan sound system 3D v0.8.0 (Pickup, Truk, Towing; katalog sound/audio/genset/rig/lampu; kru & 7 gaya gerak; mode Auto Parade) tanpa menyentuh basis data operasional.

### 2. Sistem Manajemen Internal (Berbasis Peran: Owner & Karyawan)
- **Autentikasi & RBAC (`/login`)**: Enkripsi kata sandi `bcrypt`, rate limiting `throttle:5,1`, dan middleware `role:Owner`.
- **Dashboard Analisis & Smart Insight (`/dashboard`)** *(Owner)*: Filter periode (Semua / 30 / 90 / 365 hari), KPI penerimaan terkonfirmasi, grafik tren 6 bulan, 5 barang terlaris, status stok, ringkasan mitra, dan kartu Smart Insight.
- **Kelola Pengajuan Sewa Publik (`/admin/pengajuan`)** *(Owner & Karyawan)*: Filter, tinjau, revisi paket & item internal/mitra, pembatalan, hingga konversi langsung ke form transaksi.
- **Data Master & Mitra** *(Owner CRUD; Karyawan Lihat Stok)*:
  - Barang (`/admin/barang` & `/cek-ketersediaan`) dengan perhitungan status otomatis (`Tersedia`, `Disewa`, `Maintenance`).
  - Pelanggan (`/admin/pelanggan`), Karyawan & akun login (`/admin/karyawan`), serta Mitra/Vendor & Katalog Barang Mitra (`/admin/mitra`).
- **Transaksi & Pengembalian** *(Owner & Karyawan)*:
  - Transaksi Satuan, Paketan, dan gabungan item Mitra (`/admin/transaksi`), validasi tanggal (maks. H+7), pemotongan stok atomik (`DB::transaction` + `FOR UPDATE`), update status, dan penandaan pengembalian barang ke mitra.
  - Pengembalian (`/admin/pengembalian`) untuk transaksi lunas, perhitungan denda keterlambatan otomatis (**Rp50.000/hari**) + denda kerusakan manual, serta mutasi otomatis ke `stok` dan `stok_maintenance`.
- **Pembayaran, Notifikasi & Pengingat H-2 (`/admin/pembayaran`)**:
  - Pencatatan DP, Pelunasan, dan Denda dengan proteksi anti *double-payment* & validasi sisa tagihan; konfirmasi pembayaran Karyawan oleh Owner.
  - **Reminder Pembayaran H-2 (`/admin/pembayaran/pengingat-h2`)**: Menandai transaksi H-2 yang belum lunas, menyiapkan pesan catatan Owner & draft WhatsApp manual ke pelanggan (`wa.me`), serta mencatat status terkirim.
- **Laporan Periodik & Cetak Invoice** *(Owner)*: Laporan per rentang tanggal (`/admin/laporan`) dan cetak Invoice resmi siap simpan PDF (`/admin/invoice?id=...`).

---

## Teknologi yang Digunakan

- **Backend**: Laravel 12, PHP 8.2+, MySQL 8.0 / MariaDB (InnoDB, 17 tabel domain + 8 Laravel Migrations)
- **Frontend**: Blade Template Engine, HTML5, CSS3, Bootstrap 5, JavaScript ES Modules, SweetAlert2
- **Visualisasi 3D**: Three.js + OrbitControls (Stage Preview 3D dibundel lokal + fallback SVG 2D; Horeg 3D memakai CDN dengan skrip opsional lokal)

---

## Panduan Instalasi & Menjalankan Lokal (Windows / Laragon)

### Prasyarat
- **PHP >= 8.2** dengan ekstensi aktif: `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `curl`, `dom`, `xml`, `xmlwriter`, `tokenizer`, `ctype`, `json`.
- **Composer** (untuk instalasi dependensi `vendor/`) & **MySQL 8 / MariaDB** (Laragon atau XAMPP).
- **Node.js** *(opsional, hanya untuk menjalankan `npm test` atau memasang Three.js Horeg lokal)*.

### Langkah Pemasangan
1. **Clone repositori** ke folder web server (mis. `C:\laragon\www\jraudio`):
   ```bash
   git clone https://github.com/Wilzstone/jraudio.git
   cd jraudio
   composer install
   ```
2. **Siapkan konfigurasi lingkungan (`.env`)**:
   ```bat
   copy .env.example .env
   ```
   Sesuaikan `DB_DATABASE=jr_audio_dev`, `DB_USERNAME=root`, dan `DB_PASSWORD=` sesuai MySQL lokal Anda. Opsional: `JR_AUDIO_PAYMENT_REMINDER_DAYS=2` (default 2 hari).
   > **Keamanan**: Jangan pernah mengunggah file `.env` ke GitHub.

3. **Siapkan basis data MySQL**:
   - Buat database baru bernama `jr_audio_dev` (collation `utf8mb4_unicode_ci`).
   - Import **hanya** file `database/jr_audio_dev_import.sql` ke `jr_audio_dev`.
   - *(Jangan mengimpor file `SQL_TAMBAHAN_*.sql` sekaligus bila menggunakan Laravel Migration, dan jangan menjalankan `php artisan migrate:fresh` pada database yang sudah berisi data).*

4. **Jalankan penyiapan Laravel**:
   ```bat
   php artisan key:generate
   php artisan optimize:clear
   php artisan migrate
   php artisan jr-audio:sync-pengingat-pembayaran-h2
   ```

5. **Jalankan server lokal** (atau klik dua kali `MULAI_JR_AUDIO.bat`):
   ```bat
   php artisan serve --host=127.0.0.1 --port=8000
   ```
   - Website Publik: `http://127.0.0.1:8000`
   - Panel Internal: `http://127.0.0.1:8000/login`

6. *(Opsional)* **Library Three.js Horeg lokal (tanpa CDN)**:
   Jalankan `install-three-local.cmd` (memerlukan Node.js & koneksi internet). Tanpa ini, `/game/horeg` tetap berjalan memakai CDN jsDelivr / `?cdn=unpkg`.

---

## Pengujian Otomatis

```bash
# 1. Smoke test logika PHP murni
php qa/php_smoke.php

# 2. Pengujian JavaScript (Horeg v0.8.0 & Stage Preview 3D)
npm test

# 3. Pengujian Unit & Feature Laravel (PHPUnit)
php artisan test
```

---

## Catatan

- Pengiriman pesan WhatsApp pada alur pengajuan, konfirmasi pembayaran, maupun Reminder H-2 menggunakan tautan `wa.me` secara manual (tidak menggunakan WhatsApp Business API berbayar).
- Visualisasi **Stage Preview 3D** dan **Horeg Simulator 3D** merupakan ilustrasi interaktif, bukan gambar teknik atau perhitungan beban struktur lapangan.
