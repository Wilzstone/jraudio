@include('layouts.header')
<section class="container py-3">
    <div class="d-flex justify-content-between align-items-center gap-2 flex-wrap mb-3">
        <div>
            <h3 class="mb-1">Pengingat Pembayaran H-2</h3>
            <p class="text-muted mb-0">Owner menerima notifikasi internal ketika H-2 acara pelanggan masih belum lunas, lalu dapat menyiapkan pesan WhatsApp ke pelanggan.</p>
        </div>
        <div class="d-flex gap-2 flex-wrap">
            <a href="{{ url('/admin/pembayaran') }}" class="btn btn-outline-secondary">Kembali ke Pembayaran</a>
            <a href="{{ route('pembayaran.pengingat.h2.index') }}" class="btn btn-primary">Sinkronkan Ulang</a>
        </div>
    </div>

    <div class="alert alert-info">
        <strong>Sinkron terakhir halaman ini:</strong>
        target acara <strong>{{ $ringkasan['tanggal_target'] }}</strong> ·
        total reminder <strong>{{ $ringkasan['total'] }}</strong> ·
        baru/diaktifkan ulang <strong>{{ $ringkasan['baru'] }}</strong> ·
        ditutup <strong>{{ $ringkasan['ditutup'] }}</strong>.
    </div>

    <div class="card jr-form-card">
        <div class="card-body table-responsive">
            <table class="table table-bordered table-hover align-middle">
                <thead class="table-light">
                    <tr>
                        <th>No</th>
                        <th>Transaksi</th>
                        <th>Pelanggan</th>
                        <th>Tanggal Acara</th>
                        <th>Total Sewa</th>
                        <th>Sudah Dibayar</th>
                        <th>Sisa</th>
                        <th>Status Reminder</th>
                        <th>Status WA</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
                @forelse($rows as $i => $row)
                    <tr>
                        <td>{{ $i + 1 }}</td>
                        <td>#{{ $row->id_transaksi }}</td>
                        <td>
                            <strong>{{ $row->nama_pelanggan }}</strong>
                            <div class="small text-muted">{{ $row->nomor_pelanggan ?: 'Nomor belum tersedia' }}</div>
                        </td>
                        <td>{{ $row->tanggal_acara }}</td>
                        <td>Rp {{ number_format((int)$row->total_sewa, 0, ',', '.') }}</td>
                        <td>Rp {{ number_format((int)$row->total_dibayar, 0, ',', '.') }}</td>
                        <td>Rp {{ number_format((int)$row->sisa_sewa, 0, ',', '.') }}</td>
                        <td><span class="badge {{ $row->status_reminder === 'Baru' ? 'bg-danger' : 'bg-warning text-dark' }}">{{ $row->status_reminder }}</span></td>
                        <td><span class="badge {{ $row->status_wa === 'Ditandai Terkirim' ? 'bg-success' : 'bg-secondary' }}">{{ $row->status_wa }}</span></td>
                        <td><a class="btn btn-sm btn-outline-primary" href="{{ route('pembayaran.pengingat.h2.show', ['id' => $row->id_notifikasi]) }}">Lihat Detail</a></td>
                    </tr>
                @empty
                    <tr><td colspan="10" class="text-center">Belum ada reminder H-2 yang perlu ditindaklanjuti.</td></tr>
                @endforelse
                </tbody>
            </table>
        </div>
    </div>
</section>
@include('layouts.footer')
