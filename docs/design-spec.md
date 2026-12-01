# Spesifikasi Desain: Driver Ops Nationwide Chatbot Demo

## 1. Ringkasan Eksekutif
Prototipe aplikasi web interaktif (*frontend-only reactive simulation*) untuk keperluan presentasi tender **Chatbot Service to Driver (Driver Ops Nationwide)** pada sektor **Logistik & Ekspedisi / Kurir Paket** di Indonesia.

Aplikasi ini menggabungkan keempat pilar kebutuhan tender ke dalam satu pusat kendali operasional (*Operations Control Center*) dengan pola UX omnichannel yang terinspirasi dari **Chatwoot** (*3-pane inbox*, *Private Notes*, *Canned Responses `/shortcode`*, *Labels*, *Agent Bot*, dan *SLA Tracking*), serta dilengkapi **Live Split-Screen WhatsApp Driver Simulator** dan **White-Label Branding**.

## 2. Pemetaan 4 Pilar Tender
1. **Setup Platform Chatbot & Conversation Flow (`FlowBuilderPage`)**
   - Konfigurasi kanal WhatsApp Business simulasi, status Agent Bot, jam operasional, *auto-assign*, CSAT, pratinjau *webhook*, dan pesan fallback.
   - *Structured Visual Flow Builder*: 5 alur percakapan kurir yang dapat diedit langsung (teks balasan bot, kata kunci pemicu, cabang pilihan cepat, variabel input, dan aksi tiket/eskalasi/follow-up) serta pembuatan alur baru.
2. **Automated Responses & Follow-up Terotomasi (`AutomationPage`)**
   - Pengelola *Canned / Automated Responses* berbasis kata kunci dan `/shortcode` (digunakan oleh bot untuk balasan instan sekaligus oleh Ops Agent di Inbox).
   - Mesin *Automated Follow-up* dengan aturan kondisi & jeda waktu (`rule-cod-15m`, `rule-pod-30m`, `rule-insentif-60m`, `rule-sos-5m`), antrean aktif, tombol **"Picu Sekarang"**, serta kontrol waktu simulasi (**+15 Menit**, **+30 Menit**).
3. **Response Tracking & Usage Reports (`TrackingPage` & `ReportsPage`)**
   - **Response Tracking (3-Pane Chatwoot-style Inbox)**: Daftar percakapan dengan filter wilayah/status/prioritas, ruang percakapan dengan tab **Balas ke Driver** vs **Catatan Internal (Private Note)**, pemilih `/shortcode`, kontrol **Ambil Alih / Kembalikan ke Bot**, penugasan agen, label percakapan, serta panel inspektor profil & saldo COD kurir.
   - **Usage Reports**: Laporan 7/14/30 hari dengan grafik harian, distribusi kategori kendala, tabel SLA 6 wilayah nasional, performa hub, ekspor **CSV (UTF-8 BOM)**, dan tata letak siap cetak (**Print / PDF**).
4. **Super Admin Dashboard (`DashboardPage`)**
   - KPI nasional real-time (Total Percakapan, Auto-Resolution Rate, Rata-rata FRT, Eskalasi Aktif & CSAT Driver), tren harian, distribusi interaktif 6 wilayah Indonesia, umpan eskalasi prioritas, serta kontrol kesehatan bot & antrean follow-up terdekat.

## 3. Arsitektur Teknis
- **Stack**: React 19, Vite, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`), Zustand (`localStorage` persisten + tombol Reset Demo), Recharts, Lucide Icons.
- **Pemisahan Engine Murni (`src/engine/`)**:
  - `flowEngine.ts`: pencocokan intent/keyword, interpolasi variabel `{{key}}`, transisi step, guard eskalasi agen, dan eksekusi aksi alur.
  - `followUpScheduler.ts`: penjadwalan ulang waktu simulasi, pengiriman pengingat otomatis, dan eskalasi otomatis bila tidak direspons.
  - `metricsAggregator.ts`: agregasi data historis 30 hari × 6 wilayah dengan data interaksi live di simulator.
  - `csvExport.ts`: pembuat CSV standar Excel Indonesia.
- **Isolasi Catatan Internal**: Pesan dengan `isPrivateNote: true` hanya tampil di Response Tracking Inbox (berlatar kuning amber) dan tersaring otomatis agar tidak pernah terkirim ke jendela Simulator Driver.

## 4. Cakupan Operasional Nationwide (6 Wilayah)
- **Jabodetabek** (Hub Cakung DC, Hub Tangerang Bitung)
- **Jawa Barat & Tengah** (Hub Bandung Soekarno-Hatta, Hub Semarang Genuk)
- **Jawa Timur & Bali** (Hub Surabaya Rungkut, Hub Denpasar Renon)
- **Sumatra** (Hub Medan Tanjung Morawa, Hub Palembang Alang-Alang)
- **Kalimantan** (Hub Balikpapan Kariangau, Hub Banjarmasin Liang Anggang)
- **Sulawesi & Ind. Timur** (Hub Makassar KIMA, Hub Manado Bitung)
