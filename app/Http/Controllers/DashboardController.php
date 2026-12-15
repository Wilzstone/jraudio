<?php

namespace App\Http\Controllers;

use App\Services\DashboardAnalyticsService;
use Illuminate\Http\Request;
use Illuminate\View\View;
use App\Services\PengingatPembayaranH2Service;

class DashboardController extends Controller
{
    public function index(Request $request, DashboardAnalyticsService $analytics, PengingatPembayaranH2Service $h2Service): View
    {
        $periode = (string) $request->query('periode', 'semua');
        if (!in_array($periode, ['semua', '30', '90', '365'], true)) {
            $periode = 'semua';
        }

        $h2Service->sinkronkan();
        return view('dashboard.index', array_merge(
            $analytics->summarize($periode),
            [
                'pengingatH2Count' => $h2Service->jumlahAktif(),
                'pengingatH2NewCount' => $h2Service->jumlahBaru(),
                'pengingatH2Items' => $h2Service->daftarAktif(5),
            ]
        ));
    }
}
