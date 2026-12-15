<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasTable('paket') || !Schema::hasColumn('paket', 'range_harga')) {
            return;
        }

        DB::table('paket')
            ->where('nama_paket', 'Paket 5000')
            ->update(['range_harga' => 'Rp 1.200.000 - Rp 1.500.000']);
    }

    public function down(): void
    {
        if (!Schema::hasTable('paket') || !Schema::hasColumn('paket', 'range_harga')) {
            return;
        }

        DB::table('paket')
            ->where('nama_paket', 'Paket 5000')
            ->update(['range_harga' => 'Rp 900.000 - Rp 1.200.000']);
    }
};
