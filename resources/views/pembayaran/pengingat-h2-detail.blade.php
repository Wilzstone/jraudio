@include('layouts.header')
<section class="container py-3" style="max-width: 980px;">
    <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <div>
            <h3 class="mb-1">Reminder H-2 · Transaksi #{{ $row->id_transaksi }}</h3>
            <p class="text-muted mb-0">Detail notifikasi untuk owner dan template pesan WhatsApp ke pelanggan.</p>
        </div>
        <a href="{{ route('pembayaran.pengingat.h2.index') }}" class="btn btn-outline-secondary">Kembali</a>
    </div>

    @if(session('info'))
        <div class="alert alert-success">{{ session('info') }}</div>
    @endif

    <div class="row g-3 mb-3">
        <div class="col-md-6">
            <div class="card jr-form-card h-100"><div class="card-body">
                <h5>Ringkasan</h5>
                <dl class="row mb-0">
                    <dt class="col-sm-4">Pelanggan</dt><dd class="col-sm-8">{{ $row->nama_pelanggan }}</dd>
                    <dt class="col-sm-4">Nomor HP</dt><dd class="col-sm-8">{{ $row->nomor_pelanggan ?: '-' }}</dd>
                    <dt class="col-sm-4">Tanggal acara</dt><dd class="col-sm-8">{{ $row->tanggal_acara }}</dd>
                    <dt class="col-sm-4">Total sewa</dt><dd class="col-sm-8">Rp {{ number_format((int)$row->total_sewa, 0, ',', '.') }}</dd>
                    <dt class="col-sm-4">Sudah dibayar</dt><dd class="col-sm-8">Rp {{ number_format((int)$row->total_dibayar, 0, ',', '.') }}</dd>
                    <dt class="col-sm-4">Sisa sewa</dt><dd class="col-sm-8">Rp {{ number_format((int)$row->sisa_sewa, 0, ',', '.') }}</dd>
                    <dt class="col-sm-4">Reminder</dt><dd class="col-sm-8"><span class="badge {{ $row->status_reminder === 'Baru' ? 'bg-danger' : ($row->status_reminder === 'Dilihat' ? 'bg-warning text-dark' : 'bg-success') }}">{{ $row->status_reminder }}</span></dd>
                    <dt class="col-sm-4">Status WA</dt><dd class="col-sm-8"><span class="badge {{ $row->status_wa === 'Ditandai Terkirim' ? 'bg-success' : 'bg-secondary' }}">{{ $row->status_wa }}</span></dd>
                </dl>
            </div></div>
        </div>
        <div class="col-md-6">
            <div class="card jr-form-card h-100"><div class="card-body">
                <h5>Catatan Owner</h5>
                <textarea class="form-control" rows="12" readonly id="pesan-owner-h2">{{ $row->pesan_owner }}</textarea>
                <button type="button" class="btn btn-outline-primary mt-3" onclick="navigator.clipboard.writeText(document.getElementById('pesan-owner-h2').value)">Salin Catatan Owner</button>
            </div></div>
        </div>
    </div>

    <div class="card jr-form-card"><div class="card-body">
        <h5>Pesan WhatsApp ke Pelanggan</h5>
        <textarea class="form-control" rows="13" readonly id="pesan-pelanggan-h2">{{ $row->pesan_pelanggan }}</textarea>
        @if($row->status_reminder !== 'Selesai' && $row->status_wa !== 'Ditandai Terkirim')
            <div class="d-flex gap-2 flex-wrap mt-3">
                @if($wa)
                    <a href="{{ $wa }}" target="_blank" rel="noopener noreferrer" class="btn btn-success">Buka WhatsApp Pelanggan</a>
                @else
                    <span class="text-danger align-self-center">Nomor pelanggan belum valid. Periksa data pelanggan terlebih dahulu.</span>
                @endif
                <button type="button" class="btn btn-outline-primary" onclick="navigator.clipboard.writeText(document.getElementById('pesan-pelanggan-h2').value)">Salin Pesan Pelanggan</button>
                @if($row->status_wa !== 'Ditandai Terkirim')
                    <form action="{{ route('pembayaran.pengingat.h2.tandai-wa', ['id' => $row->id_notifikasi]) }}" method="post" class="d-inline-block">
                        @csrf
                        <input type="hidden" name="konfirmasi" value="1">
                        <button type="submit" class="btn btn-outline-success">Tandai Sudah Dikirim</button>
                    </form>
                @endif
            </div>
            <small class="text-muted d-block mt-3">Tombol Buka WhatsApp hanya menyiapkan pesan. Pesan tetap harus dikirim manual oleh Owner/admin.</small>
        @elseif($row->status_reminder === 'Selesai')
            <div class="alert alert-secondary mt-3 mb-0">Reminder ini sudah selesai. Transaksi tidak lagi memenuhi kondisi pengingat H-2, sehingga pesan WhatsApp tidak ditawarkan.</div>
        @else
            <div class="alert alert-success mt-3 mb-0">Pengingat WhatsApp sudah ditandai terkirim pada {{ $row->wa_dikirim_at ?: 'waktu yang belum tercatat' }}. Tombol kirim dinonaktifkan agar tidak terkirim dua kali.</div>
        @endif
    </div></div>
</section>
@include('layouts.footer')
