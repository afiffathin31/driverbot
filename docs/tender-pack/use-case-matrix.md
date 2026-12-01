# Matriks Use Case & Skenario Operasional Chatbot Driver Ops (Nationwide)

Dokumen ini merangkum 5 alur percakapan utama (*Conversation Flows*), 6 templat balasan instan (*Automated / Canned Responses `/shortcode`*), serta matriks SLA dan eskalasi yang diimplementasikan pada prototipe **`D:\driverbot`**.

---

## 1. Matriks 5 Alur Percakapan Utama (Sektor Logistik & Kurir Paket)

| ID Alur | Kategori | Kata Kunci Pemicu | Input / Variabel | Cabang Keputusan | Aksi Otomatis Sistem | Follow-up & SLA |
|---|---|---|---|---|---|---|
| `flow-cod` | **Kendala COD** | `cod`, `bayar`, `qris`, `transfer`, `uang`, `setor`, `cash` | `{{resi}}` (Nomor Resi) | 1. QRIS / Link Bayar Gagal<br>2. Selisih Nominal Tagihan<br>3. Penerima Menolak Bayar COD | - Buat tiket `COD`<br>- Label `cod-qris` / `butuh-foto-pod` / `sla-risk`<br>- Cabang 2 langsung **Eskalasi Agen** (`HIGH`) | Follow-up `15 menit` (`rule-cod-15m`), eskalasi jika diam `30 menit` |
| `flow-gagal-kirim` | **Gagal Kirim / POD** | `gagal`, `kosong`, `rumah`, `alamat`, `pod`, `retur`, `kirim` | `{{resi}}` (Nomor Resi) | 1. Rumah / Kantor Kosong<br>2. Alamat Tidak Ditemukan<br>3. Penerima Minta Reschedule | - Buat tiket `GAGAL_KIRIM`<br>- Panduan tag `HOLD-1D` & foto pagar<br>- Opsi eskalasi Ops Dispatch atau `RESOLVE_TICKET` | Follow-up `30 menit` (`rule-pod-30m`), eskalasi jika diam `45 menit` |
| `flow-rute-hub` | **Rute & Antrean Hub** | `rute`, `hub`, `antre`, `antrean`, `dropoff`, `penuh`, `macet` | Konteks `{{hub}}` kurir | 1. Cek Slot Bongkar Hub<br>2. Alihkan ke Hub Terdekat | - Tampilkan status Gate & QR Manifest<br>- Izin *cross-dock* Hub Satelit radius 5 km<br>- `RESOLVE_TICKET` otomatis | Diselesaikan langsung oleh Bot (`BOT_HANDLED` -> `RESOLVED`) |
| `flow-insentif` | **Insentif & Bonus** | `insentif`, `bonus`, `gaji`, `komisi`, `cair`, `saldo`, `upah` | `{{driverId}}`, `{{activeParcels}}` | 1. Cek Estimasi Bonus Hari Ini<br>2. Lapor Selisih Pencairan | - Cabang 1 tampilkan estimasi & `RESOLVE_TICKET`<br>- Cabang 2 catat komplain Payroll Ops | Cabang 2 jadwalkan follow-up `60 menit` (`rule-insentif-60m`) |
| `flow-darurat` | **Darurat Armada / SOS** | `darurat`, `sos`, `mogok`, `kecelakaan`, `ban`, `bocor`, `tolong`, `rusak` | `{{vehicle}}`, `{{hub}}` | 1. Mogok / Ban Bocor di Rute<br>2. Kecelakaan / Butuh Medis<br>3. Kendala Keamanan Paket | - Buat tiket prioritas **`CRITICAL`**<br>- Label `darurat-armada`<br>- **Eskalasi instan ke Ops Agent Regional** | Follow-up SOS `5 menit` (`rule-sos-5m`), eskalasi SLA jika diam `10 menit` |

---

## 2. Matriks Automated / Canned Responses (`/shortcode`)

Digunakan **ganda**: oleh **Chatbot** ketika pesan driver cocok dengan kata kunci, serta oleh **Ops Agent** di *Response Inbox* cukup dengan mengetik `/` untuk sisip cepat.

| Shortcode | Judul Templat | Kategori | Kata Kunci Bot | Kegunaan Operasional |
|---|---|---|---|---|
| `/jamhub` | Jam Operasional Hub & Drop-off | `RUTE_HUB` | `jam`, `buka`, `tutup`, `operasional`, `shift` | Info jam buka Hub Nasional (06:00–22:00) & cut-off kargo malam |
| `/barcode` | Scan Barcode / Label Rusak | `GAGAL_KIRIM` | `barcode`, `scan`, `rusak`, `robek`, `kamera` | Panduan *Input Manual* 12 digit resi di aplikasi kurir |
| `/batas-cod` | Batas Waktu Setoran Tunai COD | `COD` | `batas`, `setoran`, `telat`, `rekening`, `virtual` | Pengingat cut-off setoran VA Hub pukul 21:30 WIB |
| `/klaim-bbm` | Klaim Parkir, Tol & Subsidi BBM | `INSENTIF` | `parkir`, `tol`, `bbm`, `bensin`, `reimburse` | Prosedur unggah struk maksimal H+1 pukul 12:00 |
| `/reset-pin` | Reset PIN / Login Aplikasi Kurir | `UMUM` | `pin`, `password`, `login`, `terkunci`, `otp` | Format pesan `RESET#ID_KURIR#HUB_ASAL` ke admin piket hub |
| `/hotline-sos` | Hotline Darurat Nasional 24 Jam | `DARURAT` | `hotline`, `call`, `telepon`, `rescue` | Nomor bebas pulsa `0800-140-247` + pemicu SOS chatbot |

---

## 3. Aturan Handover, Catatan Internal & Isolasi Data

1. **Agent Takeover Guard**: Saat tiket berstatus `ESCALATED` dengan `handledBy === 'AGENT'`, engine chatbot otomatis **berhenti membalas** pesan kurir sehingga percakapan ditangani penuh oleh Ops Agent tanpa tumpang tindih balasan bot.
2. **Hand Back to Bot**: Setelah kendala selesai diklarifikasi oleh agen, agen dapat menekan *Kembalikan ke Bot* untuk melanjutkan layanan otomatis atau langsung *Selesaikan* tiket (termasuk perekaman skor CSAT).
3. **Isolasi Catatan Internal (*Private Note*)**: Setiap pesan internal yang dibuat melalui tab **Catatan Internal** (`isPrivateNote: true`) ditandai latar kuning amber khusus di Inbox tim Ops dan **disaring ketat** agar tidak pernah dikirimkan ke WhatsApp Driver.
