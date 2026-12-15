<?php

namespace App\Services;

use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class PengingatPembayaranH2Service
{
    public function hariSebelum(): int
    {
        return max(1, (int) config('jraudio.payment_reminder_days_before', 2));
    }

    public function targetTanggal(?Carbon $hariIni = null): Carbon
    {
        $hariIni = $hariIni ?: Carbon::today('Asia/Jakarta');
        return $hariIni->copy()->addDays($this->hariSebelum());
    }

    /**
     * Sinkronkan reminder H-2 pelanggan yang belum lunas.
     *
     * @return array{tanggal_target:string,total:int,baru:int,ditutup:int}
     */
    public function sinkronkan(?Carbon $hariIni = null): array
    {
        $hariIni = $hariIni ?: Carbon::today('Asia/Jakarta');
        $target = $this->targetTanggal($hariIni);
        $rows = $this->queryCalon($target);

        $aktifIds = [];
        $baru = 0;

        foreach ($rows as $row) {
            $idTransaksi = (int) $row->id_transaksi;
            $aktifIds[] = $idTransaksi;
            $payload = [
                'tanggal_acara' => $row->tanggal_sewa,
                'tanggal_pengingat' => $hariIni->toDateString(),
                'nama_pelanggan' => $row->nama_pelanggan,
                'nomor_pelanggan' => $row->no_hp,
                'total_sewa' => (int) $row->total_harga,
                'total_dibayar' => (int) $row->total_dibayar,
                'sisa_sewa' => max(0, (int) $row->total_harga - (int) $row->total_dibayar),
                'pesan_owner' => $this->buatPesanOwner($row),
                'pesan_pelanggan' => $this->buatPesanPelanggan($row),
                'updated_at' => now(),
            ];

            // Insert-ignore mencegah duplikasi jika scheduler dan dashboard berjalan bersamaan.
            $inserted = DB::table('notifikasi_pengingat_pembayaran')->insertOrIgnore(array_merge($payload, [
                'id_transaksi' => $idTransaksi,
                'status_reminder' => 'Baru',
                'status_wa' => 'Belum Dikirim',
                'created_at' => now(),
            ]));

            if ($inserted > 0) {
                $baru++;
                continue;
            }

            $existing = DB::table('notifikasi_pengingat_pembayaran')
                ->where('id_transaksi', $idTransaksi)
                ->first(['tanggal_acara', 'status_reminder']);

            $update = $payload;
            // Jika tanggal acara berubah atau reminder sebelumnya sudah ditutup,
            // buat siklus reminder baru agar owner tidak kehilangan notifikasi.
            if ($existing && (
                (string) $existing->tanggal_acara !== (string) $row->tanggal_sewa
                || $existing->status_reminder === 'Selesai'
            )) {
                $update = array_merge($update, [
                    'status_reminder' => 'Baru',
                    'status_wa' => 'Belum Dikirim',
                    'owner_dilihat_oleh' => null,
                    'owner_dilihat_at' => null,
                    'wa_dikirim_oleh' => null,
                    'wa_dikirim_at' => null,
                ]);
                $baru++;
            }

            DB::table('notifikasi_pengingat_pembayaran')
                ->where('id_transaksi', $idTransaksi)
                ->update($update);
        }

        $ditutup = 0;
        $openRows = DB::table('notifikasi_pengingat_pembayaran')
            ->whereIn('status_reminder', ['Baru', 'Dilihat'])
            ->get(['id_notifikasi', 'id_transaksi']);

        foreach ($openRows as $open) {
            if (! in_array((int) $open->id_transaksi, $aktifIds, true)) {
                DB::table('notifikasi_pengingat_pembayaran')
                    ->where('id_notifikasi', (int) $open->id_notifikasi)
                    ->update([
                        'status_reminder' => 'Selesai',
                        'updated_at' => now(),
                    ]);
                $ditutup++;
            }
        }

        return [
            'tanggal_target' => $target->toDateString(),
            'total' => $rows->count(),
            'baru' => $baru,
            'ditutup' => $ditutup,
        ];
    }

    public function daftarAktif(int $limit = 0): Collection
    {
        $query = DB::table('notifikasi_pengingat_pembayaran')
            ->whereIn('status_reminder', ['Baru', 'Dilihat'])
            ->where('status_wa', 'Belum Dikirim')
            ->orderBy('tanggal_acara')
            ->orderBy('id_notifikasi');

        if ($limit > 0) {
            $query->limit($limit);
        }

        return $query->get()->map(function ($row) {
            $row->sisa_hari = Carbon::today('Asia/Jakarta')->diffInDays(Carbon::parse($row->tanggal_acara), false);
            return $row;
        });
    }

    public function jumlahAktif(): int
    {
        return DB::table('notifikasi_pengingat_pembayaran')
            ->whereIn('status_reminder', ['Baru', 'Dilihat'])
            ->where('status_wa', 'Belum Dikirim')
            ->count();
    }

    public function jumlahBaru(): int
    {
        return DB::table('notifikasi_pengingat_pembayaran')
            ->where('status_reminder', 'Baru')
            ->where('status_wa', 'Belum Dikirim')
            ->count();
    }

    public function detail(int $id): ?object
    {
        return DB::table('notifikasi_pengingat_pembayaran')->where('id_notifikasi', $id)->first();
    }

    public function tandaiDilihat(int $id, int $userId): void
    {
        DB::table('notifikasi_pengingat_pembayaran')
            ->where('id_notifikasi', $id)
            ->where('status_reminder', 'Baru')
            ->update([
                'status_reminder' => 'Dilihat',
                'owner_dilihat_at' => now(),
                'owner_dilihat_oleh' => $userId,
                'updated_at' => now(),
            ]);
    }

    public function tandaiWaDikirim(int $id, int $userId): bool
    {
        return DB::table('notifikasi_pengingat_pembayaran')
            ->where('id_notifikasi', $id)
            ->whereIn('status_reminder', ['Baru', 'Dilihat'])
            ->where('status_wa', 'Belum Dikirim')
            ->update([
                'status_wa' => 'Ditandai Terkirim',
                'wa_dikirim_at' => now(),
                'wa_dikirim_oleh' => $userId,
                'updated_at' => now(),
            ]) > 0;
    }

    protected function queryCalon(Carbon $target): Collection
    {
        return DB::table('transaksi as t')
            ->join('pelanggan as p', 'p.id_pelanggan', '=', 't.id_pelanggan')
            ->leftJoin('pembayaran as pb', function ($join) {
                $join->on('pb.id_transaksi', '=', 't.id_transaksi')
                    ->where('pb.status_konfirmasi', '=', 'Dikonfirmasi')
                    ->whereIn('pb.jenis_pembayaran', ['DP', 'Pelunasan']);
            })
            ->whereIn('t.status_transaksi', ['Booking', 'Berjalan'])
            ->whereDate('t.tanggal_sewa', '=', $target->toDateString())
            ->groupBy('t.id_transaksi', 't.tanggal_sewa', 't.total_harga', 't.status_transaksi', 'p.nama_pelanggan', 'p.no_hp')
            ->selectRaw('t.id_transaksi, t.tanggal_sewa, t.total_harga, t.status_transaksi, p.nama_pelanggan, p.no_hp, COALESCE(SUM(pb.jumlah_bayar),0) as total_dibayar')
            ->get()
            ->filter(fn ($row) => (int) $row->total_dibayar < (int) $row->total_harga)
            ->values();
    }

    protected function buatPesanOwner(object $row): string
    {
        $sisa = max(0, (int) $row->total_harga - (int) $row->total_dibayar);

        return implode("\n", [
            'Pengingat pembayaran H-' . $this->hariSebelum() . ' untuk Owner.',
            'Transaksi #' . $row->id_transaksi,
            'Pelanggan: ' . $row->nama_pelanggan,
            'Tanggal acara: ' . $row->tanggal_sewa,
            'Total sewa: Rp ' . number_format((int) $row->total_harga, 0, ',', '.'),
            'Sudah dibayar: Rp ' . number_format((int) $row->total_dibayar, 0, ',', '.'),
            'Sisa pembayaran: Rp ' . number_format($sisa, 0, ',', '.'),
            '',
            'Tindak lanjut: kirim pengingat WhatsApp ke pelanggan.',
        ]);
    }

    protected function buatPesanPelanggan(object $row): string
    {
        $sisa = max(0, (int) $row->total_harga - (int) $row->total_dibayar);

        return implode("\n", [
            'Halo Kak ' . $row->nama_pelanggan . ',',
            '',
            'Kami mengingatkan bahwa acara bersama JR Audio akan dilaksanakan pada ' . $row->tanggal_sewa . '.',
            'Saat ini pembayaran sewa masih belum lunas.',
            '',
            '*Transaksi:* #' . $row->id_transaksi,
            '*Total sewa:* Rp ' . number_format((int) $row->total_harga, 0, ',', '.'),
            '*Sudah dibayar:* Rp ' . number_format((int) $row->total_dibayar, 0, ',', '.'),
            '*Sisa pembayaran:* Rp ' . number_format($sisa, 0, ',', '.'),
            '',
            'Mohon konfirmasi rencana pelunasan kepada tim JR Audio. Terima kasih.',
        ]);
    }
}
