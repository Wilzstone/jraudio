@php
    // Partial yang sama dipakai pada hasil rekomendasi (draft session) dan kode pengajuan (data tersimpan).
    // Tidak ada query database atau perubahan transaksi dari komponen visual ini.
    $stageInput = is_array($stageInput ?? null)
        ? $stageInput
        : (isset($pengajuan) ? (json_decode((string) $pengajuan->kebutuhan_json, true) ?: []) : []);
    $stagePaket = (string) ($stagePaket ?? ($pengajuan->rekomendasi_paket ?? ''));
    $stageWired = max(0, min(100, (int) ($stageInput['jumlah_mic_kabel'] ?? 0)));
    $stageWireless = $stagePaket === 'paket5000' ? 4 : 2;
    $stageMonitors = $stagePaket === 'paket5000' ? 2 : 1;
    $stageMid = $stagePaket === 'paket5000' ? 4 : 2;
    $stageGenset = isset($stageGenset)
        ? (bool) $stageGenset
        : (isset($pengajuan) && (int) ($pengajuan->biaya_genset ?? 0) > 0);
    $stageHidden = (bool) ($stageHidden ?? false);
    $stageWiredShown = min($stageWired, 6);
    $stageEventType = (string) ($stageInput['jenis_acara'] ?? $pengajuan->jenis_acara ?? 'lainnya');
    $stageLocation = (string) ($stageInput['lokasi'] ?? 'indoor');
    $stageActivity = (string) ($stageInput['kegiatan'] ?? 'umum');
    $stageInstruments = ($stageInput['pakai_alat_musik'] ?? 'belum_tahu') === 'ya';
    $stageEventLabel = match ($stageEventType) {
        'live_music' => 'Live Music',
        'konser' => 'Konser / Pertunjukan',
        'makrab' => 'Makrab',
        'seminar' => 'Seminar / Meeting',
        'sekolah' => 'Acara Sekolah',
        'acara_kampus' => 'Acara Kampus',
        'pernikahan' => 'Pernikahan ' . ($stageLocation === 'outdoor' ? 'Outdoor' : 'Indoor'),
        default => 'Acara Umum',
    };
@endphp

<section class="jr-stage-preview" id="jr-stage-preview"
         data-stage-module="{{ asset('assets/stage-preview/stage-preview.js') }}?v=2.3.0"
         data-paket="{{ $stagePaket }}"
         data-mic-kabel="{{ $stageWired }}"
         data-genset="{{ $stageGenset ? '1' : '0' }}"
         data-event="{{ $stageEventType }}"
         data-location="{{ $stageLocation }}"
         data-activity="{{ $stageActivity }}"
         data-instruments="{{ $stageInstruments ? '1' : '0' }}"
         @if($stageHidden) hidden aria-hidden="true" @else aria-hidden="false" @endif
         aria-labelledby="jr-stage-preview-title">
  <div class="jr-stage-preview__heading">
    <div>
      <span class="jr-stage-preview__eyebrow">GAMBARAN PENATAAN ACARA</span>
      <h3 id="jr-stage-preview-title">Stage Preview — {{ $stageEventLabel }}</h3>
      <p>Simulasi {{ $stagePaket === 'paket5000' ? 'Paket 5000' : 'Paket 2500' }} untuk lokasi {{ $stageLocation === 'outdoor' ? 'outdoor' : 'indoor' }}. Tata panggung, dekorasi, pencahayaan, dan penempatan sound system menyesuaikan jenis acara.</p>
      @if($stageInstruments)
        <p style="margin-top:7px;color:#536779"><strong>Contoh instrumen:</strong> set drum, gitar + ampli gitar, keyboard + ampli keyboard, dan bass + ampli bass.</p>
      @endif
    </div>
    <span class="jr-stage-preview__pill">MEMUAT 3D</span>
  </div>

  <div class="jr-stage-preview__canvas" data-stage-canvas>
    <div class="jr-stage-preview__canvas-caption">{{ strtoupper($stageEventLabel) }} · {{ strtoupper($stageLocation) }} · ILUSTRASI 3D</div>
    <div class="jr-stage-preview__fallback jr-stage-preview__fallback--plot" data-stage-fallback role="img"
         aria-label="Ilustrasi tata letak panggung {{ $stagePaket === 'paket5000' ? 'Paket 5000' : 'Paket 2500' }}, mid {{ $stageMid }} tingkat kiri dan kanan">
      <svg class="jr-stage-preview__plot-svg" viewBox="0 0 760 410" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="jr-stage-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#263c50"/><stop offset="1" stop-color="#142332"/></linearGradient>
          <linearGradient id="jr-stage-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#41566c"/><stop offset="1" stop-color="#263747"/></linearGradient>
        </defs>
        <path d="M32 72 L110 100 H650 L728 72 V354 L650 324 H110 L32 354 Z" fill="url(#jr-stage-wall)" stroke="#6d879d" stroke-width="3" />
        <path d="M110 324 H650 L728 354 H32 Z" fill="url(#jr-stage-floor)" stroke="#8198a9" stroke-width="2"/>
        <path d="M110 100 V324 M650 100 V324 M110 100 H650" fill="none" stroke="#8ca4b7" stroke-width="3" opacity=".9"/>
        <text x="380" y="54" fill="#e9f3fb" font-size="21" text-anchor="middle" font-weight="700">{{ strtoupper($stageEventLabel) }} · {{ $stagePaket === 'paket5000' ? 'PAKET 5000' : 'PAKET 2500' }}</text>
        @foreach([186,574] as $center)
          @if($stagePaket === 'paket5000')
            @foreach([-29,29] as $offset)
              <rect x="{{ $center + $offset - 29 }}" y="277" width="58" height="47" rx="4" fill="#2563eb" stroke="#92b8ff" stroke-width="2"/>
              <circle cx="{{ $center + $offset }}" cy="301" r="13" fill="#17283f" stroke="#60a5fa" stroke-width="3"/>
              <rect x="{{ $center + $offset - 24 }}" y="240" width="48" height="35" rx="3" fill="#16a34a" stroke="#86efac" stroke-width="2"/>
            @endforeach
          @else
            <rect x="{{ $center - 36 }}" y="277" width="72" height="47" rx="4" fill="#2563eb" stroke="#92b8ff" stroke-width="2"/>
            <circle cx="{{ $center }}" cy="301" r="15" fill="#17283f" stroke="#60a5fa" stroke-width="3"/>
            <rect x="{{ $center - 31 }}" y="240" width="62" height="35" rx="3" fill="#16a34a" stroke="#86efac" stroke-width="2"/>
          @endif
          @for($i=0;$i<$stageMid;$i++)
            <rect x="{{ $center - 32 }}" y="{{ 203 - ($i * 40) }}" width="64" height="37" rx="4" fill="#eab308" stroke="#fef08a" stroke-width="2"/>
            <rect x="{{ $center - 21 }}" y="{{ 210 - ($i * 40) }}" width="42" height="21" rx="2" fill="#4a3a10" opacity=".72" />
          @endfor
        @endforeach
        @foreach(($stageMonitors === 1 ? [380] : [335,425]) as $mx)
          <path d="M{{ $mx - 22 }} 316 L{{ $mx + 22 }} 316 L{{ $mx + 15 }} 330 L{{ $mx - 15 }} 330 Z" fill="#a3adba" stroke="#f0f4f8" stroke-width="2" />
        @endforeach
        @foreach(($stageWireless === 2 ? [327,433] : [306,357,403,454]) as $micX)
          <path d="M{{ $micX }} 298 V257" stroke="#dae5f2" stroke-width="3"/>
          <circle cx="{{ $micX }}" cy="252" r="7" fill="#6ee7f9"/>
        @endforeach
        @if($stageWired > 0)
          @foreach(range(0,$stageWiredShown-1) as $i)
            @php $wx=355 + ($i-($stageWiredShown-1)/2)*35; @endphp
            <path d="M{{ $wx }} 290 V244" stroke="#ffbe82" stroke-width="3"/>
            <circle cx="{{ $wx }}" cy="240" r="6" fill="#fb923c"/>
            <path d="M{{ $wx }} 291 Q{{ $wx + 15 }} 311 {{ $wx + 40 }} 280" fill="none" stroke="#fb923c" stroke-width="2"/>
          @endforeach
        @endif
        @if($stageInstruments)
          <g fill="#dce8f3" stroke="#f4d38a" stroke-width="2">
            <circle cx="265" cy="344" r="12" fill="#b77a32"/><circle cx="265" cy="344" r="6" fill="#26313b"/>
            <ellipse cx="355" cy="344" rx="10" ry="15" fill="#a95d36"/><path d="M355 330 L375 305" stroke="#d7b18a" stroke-width="4"/>
            <rect x="420" y="335" width="55" height="13" rx="2" fill="#202a35"/><path d="M425 339 H470 M425 344 H470" stroke="#f3f0e8" stroke-width="1"/>
            <ellipse cx="520" cy="344" rx="9" ry="14" fill="#60412f"/><path d="M520 330 L540 303" stroke="#d7b18a" stroke-width="4"/>
          </g>
          <text x="380" y="370" fill="#fff0cc" font-size="12" text-anchor="middle">DRUM · GITAR + AMPLI · KEYBOARD + AMPLI · BASS + AMPLI</text>
        @endif
        <text x="380" y="397" fill="#dce8f3" font-size="13" text-anchor="middle">MONITOR MENGHADAP PANGGUNG · MID {{ $stageMid }} TINGKAT / SISI</text>
      </svg>
      <p class="jr-stage-preview__fallback-note" data-stage-fallback-note>Ilustrasi 2D {{ $stageEventLabel }} · {{ $stageLocation }}. Model 3D interaktif sedang disiapkan.</p>
    </div>
  </div>

  <div class="jr-stage-preview__bar">
    <button type="button" data-stage-replay>↻ Ulangi Animasi</button>
    <button type="button" data-stage-front>Tampak Depan</button>
    <button type="button" data-stage-angled>Tampak Miring</button>
  </div>
  <p class="jr-stage-preview__status" data-stage-status role="status" aria-live="polite">Menyiapkan susunan 3D…</p>
  <p class="jr-stage-preview__selection" data-stage-selected>Tip: klik speaker atau mikrofon untuk melihat keterangannya.</p>

  <div class="jr-stage-preview__legend" aria-label="Komponen visualisasi">
    <span><i class="jr-stage-preview__dot jr-stage-preview__dot--blue"></i> Subwoofer {{ $stagePaket === 'paket5000' ? 4 : 2 }}</span>
    <span><i class="jr-stage-preview__dot jr-stage-preview__dot--green"></i> Speaker utama {{ $stagePaket === 'paket5000' ? 4 : 2 }}</span>
    <span><i class="jr-stage-preview__dot jr-stage-preview__dot--yellow"></i> Mid {{ $stageMid }} / sisi</span>
    <span><i class="jr-stage-preview__dot jr-stage-preview__dot--grey"></i> Monitor {{ $stageMonitors }} (menghadap panggung)</span>
    <span>🎤 Standing mic wireless {{ $stageWireless }} — tanpa kabel</span>
    @if($stageWired > 0)
      <span>🎙️ Standing mic kabel {{ $stageWired }} — berkabel{{ $stageWired > 6 ? ' (maks. 6 ditampilkan)' : '' }}</span>
    @endif
    @if($stageGenset)
      <span>⚡ Genset tambahan</span>
    @endif
    @if($stageInstruments)
      <span>🥁 Set drum</span>
      <span>🎸 Gitar + ampli gitar</span>
      <span>🎹 Keyboard + ampli keyboard</span>
      <span>🎸 Bass + ampli bass</span>
      <span style="font-weight:500">Instrumen merupakan contoh visual; ketersediaan dikonfirmasi crew.</span>
    @endif
  </div>
  <p class="jr-stage-preview__disclaimer">Simulasi ini ilustrasi susunan awal, bukan gambar teknis atau instruksi penumpukan nyata. Crew JR Audio menentukan penempatan dan pengamanan akhir sesuai kondisi panggung.</p>
</section>

@once
  <link rel="stylesheet" href="{{ asset('assets/stage-preview/stage-preview.css') }}?v=2.3.0">
  {{-- Menggunakan library Three.js lokal yang berasal dari dependency Horeg Simulator. --}}
  {{-- Tidak memakai importmap agar tidak bertabrakan dengan script modul layout Laravel. --}}
  {{-- Anime.js tetap dipakai jika terhubung; tanpa CDN, panggung tetap muncul. --}}
  <script src="https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.2/anime.min.js" defer></script>
  <script src="{{ asset('assets/stage-preview/stage-boot.js') }}?v=2.3.0" defer></script>
@endonce
