<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('notifikasi_pengingat_pembayaran', function (Blueprint $table) {
            $table->bigIncrements('id_notifikasi');
            $table->integer('id_transaksi')->unique();
            $table->date('tanggal_acara');
            $table->date('tanggal_pengingat');
            $table->string('nama_pelanggan', 120);
            $table->string('nomor_pelanggan', 40)->nullable();
            $table->integer('total_sewa')->default(0);
            $table->integer('total_dibayar')->default(0);
            $table->integer('sisa_sewa')->default(0);
            $table->text('pesan_owner');
            $table->text('pesan_pelanggan');
            $table->enum('status_reminder', ['Baru', 'Dilihat', 'Selesai'])->default('Baru');
            $table->enum('status_wa', ['Belum Dikirim', 'Ditandai Terkirim'])->default('Belum Dikirim');
            $table->integer('owner_dilihat_oleh')->nullable();
            $table->timestamp('owner_dilihat_at')->nullable();
            $table->integer('wa_dikirim_oleh')->nullable();
            $table->timestamp('wa_dikirim_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notifikasi_pengingat_pembayaran');
    }
};
