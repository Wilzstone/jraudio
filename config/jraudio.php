<?php

return [
    // Nomor WhatsApp JR Audio dalam format internasional tanpa awalan +, spasi, atau tanda hubung.
    // Fallback menggunakan nomor yang sudah dipakai di halaman hasil Rule-Based v2.
    // Pastikan nomor tersebut benar milik crew JR Audio sebelum dipublikasikan.
    'whatsapp_number' => env('JR_AUDIO_WHATSAPP', '6282331745445'),

    'payment_reminder_days_before' => env('JR_AUDIO_PAYMENT_REMINDER_DAYS', 2),
];
