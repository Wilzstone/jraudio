<?php

use App\Services\PengingatPembayaranH2Service;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment('JR Audio Laravel siap!');
});

Artisan::command('jr-audio:sync-pengingat-pembayaran-h2', function (PengingatPembayaranH2Service $service) {
    $hasil = $service->sinkronkan();
    $this->info('Sinkron pengingat H-2 selesai.');
    $this->line('Tanggal target : '.$hasil['tanggal_target']);
    $this->line('Total reminder : '.$hasil['total']);
    $this->line('Baru dibuat    : '.$hasil['baru']);
    $this->line('Ditutup        : '.$hasil['ditutup']);
})->purpose('Sinkronkan reminder pelanggan H-2 yang belum lunas.');

Schedule::command('jr-audio:sync-pengingat-pembayaran-h2')->hourly();
