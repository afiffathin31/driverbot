# Driver Ops Nationwide Chatbot — Demo & Prototype

Aplikasi prototipe interaktif siap demo untuk kebutuhan tender **Chatbot Service to Driver (Driver Ops Nationwide)** pada sektor **Logistik & Ekspedisi / Kurir Paket** di Indonesia. Seluruh alur berjalan penuh di sisi frontend (*self-contained demo*) dengan data simulasi realistis untuk 6 wilayah operasional nasional.

## Cara Menjalankan

```bash
npm install
npm run dev
```

Buka URL lokal yang ditampilkan Vite (umumnya `http://localhost:5173`).

Untuk pengujian unit dan build produksi:

```bash
npm run test
npm run build
```

## Pemetaan 4 Pilar Tender

1. **Setup Platform Chatbot & Conversation Flow (`Platform & Flow`)**
   - Konfigurasi kanal WhatsApp Agent Bot, jam operasional, *auto-assign regional*, CSAT, dan pesan fallback.
   - *Structured Conversation Flow Builder* untuk mengedit teks balasan, kata kunci pemicu, pilihan cabang, variabel `{{resi}}`, dan aksi tiket/follow-up.
2. **Automated Responses & Follow-up Terotomasi (`Auto & Follow-up`)**
   - Pengelola aturan *Automated Follow-up* terjadwal beserta antrean aktif dan tombol **Majukan Waktu +15 Menit** / **Picu Sekarang** untuk demonstrasi langsung.
   - Manajemen balasan cepat (*Canned / Automated Responses*) berbasis kata kunci dan `/shortcode`.
3. **Response Tracking & Usage Reports (`Response Inbox` & `Usage Reports`)**
   - **Response Tracking (3-Pane Omnichannel Inbox)**: Terinspirasi dari pola UX Chatwoot — daftar percakapan, ruang chat dengan tab **Balas ke Driver** vs **Catatan Internal (Private Note)** yang terisolasi dari kurir, pemilih `/shortcode`, label percakapan, serta **Agent Takeover**.
   - **Usage Reports**: Statistik 7/14/30 hari, grafik harian, tabel kepatuhan SLA 6 wilayah nasional, **Export CSV**, dan **Cetak / PDF**.
4. **Super Admin Dashboard (`Super Admin`)**
   - KPI nasional real-time, tren otomasi vs eskalasi, filter wilayah interaktif (Jabodetabek, Jabar–Jateng, Jatim–Bali, Sumatra, Kalimantan, Sulawesi & Ind. Timur), serta pemantauan kesehatan bot.

## Panduan Presentasi Live Demo (3 Menit)

1. **Buka White-Label**: Klik **White-Label** di bilah atas untuk menyesuaikan nama perusahaan calon klien dan warna tema secara *live*.
2. **Simulasi Chat Kurir**: Klik **Simulator Driver** di kanan atas, pilih persona kurir (mis. *Budi Santoso — Hub Cakung DC*), lalu klik skenario **Kendala Pembayaran COD**, ketik nomor resi (mis. `JKT-882910`), dan pilih opsi **QRIS / Link Bayar Gagal**.
3. **Uji Perubahan Flow Instan**: Buka **Platform & Flow**, edit teks balasan salah satu langkah, lalu klik **Uji Alur Ini** untuk membuktikan perubahan langsung aktif di simulator.
4. **Picu Follow-up Otomatis**: Buka **Auto & Follow-up** dan klik **Majukan Waktu +15 Menit** — pesan `[Follow-up Otomatis]` langsung muncul di HP Simulator kurir.
5. **Agent Takeover & Catatan Internal**: Buka **Response Inbox**, pilih tiket terbaru, coba kirim **Catatan Internal** (hanya terlihat admin), lalu klik **Ambil Alih (Takeover)** dan kirim balasan agen — balasan langsung tampil di WhatsApp Simulator kurir.
6. **Reset Demo**: Klik **Reset Demo** kapan saja untuk mengembalikan semua data ke kondisi awal presentasi.
