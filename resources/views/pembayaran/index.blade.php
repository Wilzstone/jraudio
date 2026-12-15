@include('layouts.header')

<div class="d-flex justify-content-between align-items-center mb-3">
    <h3>Data Pembayaran</h3>
    <div class="d-flex gap-2 flex-wrap"><a href="{{ route('pembayaran.pengingat.index') }}" class="btn btn-outline-warning">Pengingat DP</a><a href="{{ route('pembayaran.pengingat.h2.index') }}" class="btn btn-outline-danger">Pengingat H-2</a><a href="/admin/pembayaran/tambah" class="btn btn-primary">Tambah Pembayaran</a></div>
</div>

<div class="card jr-form-card">
    <div class="card-body table-responsive">
        <table class="table table-bordered table-hover align-middle">
            <thead class="table-light">
                <tr>
                    <th>No</th>
                    <th>ID Transaksi</th>
                    <th>Pelanggan</th>
                    <th>Tanggal Bayar</th>
                    <th>Jenis</th>
                    <th>Jumlah</th>
                    <th>Status</th>
                    <th>Aksi</th>
                </tr>
            </thead>
            <tbody>
                <?php if (empty($pembayaran)): ?>
                    <tr><td colspan="8" class="text-center">Belum ada data pembayaran.</td></tr>
                <?php endif; ?>
                <?php foreach ($pembayaran as $i => $row): ?>
                    <tr>
                        <td><?= $i + 1 ?></td>
                        <td>#<?= htmlspecialchars($row['id_transaksi']) ?></td>
                        <td><?= htmlspecialchars($row['nama_pelanggan']) ?></td>
                        <td><?= htmlspecialchars($row['tanggal_bayar']) ?></td>
                        <td><?= htmlspecialchars($row['jenis_pembayaran']) ?></td>
                        <td>Rp <?= number_format((int) $row['jumlah_bayar'], 0, ',', '.') ?></td>
                        <td><span class="badge bg-secondary"><?= htmlspecialchars($row['status_konfirmasi']) ?></span></td>
                        <td>
                            <a href="/admin/transaksi/detail?id=<?= $row['id_transaksi'] ?>" class="btn btn-sm btn-info">Detail</a>
                            @if(!empty($notifikasiIds[(int)$row['id_pembayaran']]))<a class="btn btn-sm btn-outline-success" href="{{ route('pembayaran.notifikasi.show',['id'=>$row['id_pembayaran']]) }}">Info WhatsApp</a>@endif
                        </td>
                    </tr>
                <?php endforeach; ?>
            </tbody>
        </table>
    </div>
</div>

@include('layouts.footer')
