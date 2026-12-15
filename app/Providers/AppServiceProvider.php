<?php

namespace App\Providers;

use App\Services\PengingatPembayaranH2Service;
use Illuminate\Support\Facades\View;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        View::composer(['layouts.admin-sidebar', 'layouts.admin-topbar'], function ($view) {
            $count = 0;

            if (auth()->check() && (auth()->user()?->role === 'Owner')) {
                try {
                    $count = app(PengingatPembayaranH2Service::class)->jumlahAktif();
                } catch (\Throwable $e) {
                    $count = 0;
                }
            }

            $view->with('ownerH2ReminderCount', $count);
        });
    }
}
