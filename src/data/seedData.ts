import type {
  AutoResponseTemplate,
  BrandingConfig,
  ConversationFlow,
  DailyUsagePoint,
  DriverPersona,
  FollowUpJob,
  FollowUpRule,
  IssueCategory,
  OpsAgent,
  RegionId,
  RegionMeta,
  TicketRecord,
} from '../types/domain';

export const REGIONS: Record<RegionId, RegionMeta> = {
  JABODETABEK: {
    id: 'JABODETABEK',
    name: 'Jabodetabek',
    shortName: 'Jabodetabek',
    hubs: ['Hub Cakung DC', 'Hub Tangerang Bitung', 'Hub Bekasi Timur'],
    activeDrivers: 420,
    slaTargetPct: 96,
    regionalLead: 'Rina Wulandari',
  },
  JABAR_JATENG: {
    id: 'JABAR_JATENG',
    name: 'Jawa Barat & Tengah',
    shortName: 'Jabar-Jateng',
    hubs: ['Hub Bandung Soekarno-Hatta', 'Hub Semarang Genuk', 'Hub Cirebon Gateway'],
    activeDrivers: 265,
    slaTargetPct: 94,
    regionalLead: 'Dimas Prakoso',
  },
  JATIM_BALI: {
    id: 'JATIM_BALI',
    name: 'Jawa Timur & Bali',
    shortName: 'Jatim-Bali',
    hubs: ['Hub Surabaya Rungkut', 'Hub Sidoarjo DC', 'Hub Denpasar Renon'],
    activeDrivers: 230,
    slaTargetPct: 95,
    regionalLead: 'Fajar Nugroho',
  },
  SUMATRA: {
    id: 'SUMATRA',
    name: 'Sumatra',
    shortName: 'Sumatra',
    hubs: ['Hub Medan Tanjung Morawa', 'Hub Palembang Alang-Alang', 'Hub Pekanbaru Marpoyan'],
    activeDrivers: 185,
    slaTargetPct: 92,
    regionalLead: 'Nadia Putri',
  },
  KALIMANTAN: {
    id: 'KALIMANTAN',
    name: 'Kalimantan',
    shortName: 'Kalimantan',
    hubs: ['Hub Balikpapan Kariangau', 'Hub Banjarmasin Liang Anggang'],
    activeDrivers: 95,
    slaTargetPct: 91,
    regionalLead: 'Dimas Prakoso',
  },
  SULAWESI_TIMUR: {
    id: 'SULAWESI_TIMUR',
    name: 'Sulawesi & Ind. Timur',
    shortName: 'Sulawesi & Timur',
    hubs: ['Hub Makassar KIMA', 'Hub Manado Bitung'],
    activeDrivers: 85,
    slaTargetPct: 90,
    regionalLead: 'Nadia Putri',
  },
};

export const REGION_ORDER: RegionId[] = [
  'JABODETABEK',
  'JABAR_JATENG',
  'JATIM_BALI',
  'SUMATRA',
  'KALIMANTAN',
  'SULAWESI_TIMUR',
];

export const CATEGORY_LABELS: Record<IssueCategory, string> = {
  COD: 'Kendala COD',
  GAGAL_KIRIM: 'Gagal Kirim / POD',
  RUTE_HUB: 'Rute & Hub',
  INSENTIF: 'Insentif Kurir',
  DARURAT: 'Darurat Armada',
  UMUM: 'Informasi Umum',
};

export const AVAILABLE_LABELS: string[] = [
  'cod-qris',
  'butuh-foto-pod',
  'prioritas-hub',
  'sla-risk',
  'darurat-armada',
  'insentif-cek',
  'bot-resolved',
];

export const OPS_AGENTS: OpsAgent[] = [
  {
    id: 'agent-rina',
    name: 'Rina Wulandari',
    role: 'Supervisor Ops Nasional',
    regionCoverage: 'Jabodetabek & Nasional',
  },
  {
    id: 'agent-dimas',
    name: 'Dimas Prakoso',
    role: 'Koordinator Fleet & Hub',
    regionCoverage: 'Jabar-Jateng & Kalimantan',
  },
  {
    id: 'agent-fajar',
    name: 'Fajar Nugroho',
    role: 'Spesialis Rekonsiliasi COD',
    regionCoverage: 'Jatim-Bali & Nasional',
  },
  {
    id: 'agent-nadia',
    name: 'Nadia Putri',
    role: 'Ops Dispatch Regional',
    regionCoverage: 'Sumatra & Sulawesi',
  },
];

export const DRIVER_PERSONAS: DriverPersona[] = [
  {
    id: 'DRV-1042',
    name: 'Budi Santoso',
    phone: '+62 812-8840-1042',
    region: 'JABODETABEK',
    hub: 'Hub Cakung DC',
    vehicle: 'Motor Box — B 4421 KXA',
    activeParcels: 48,
    codBalance: 1850000,
  },
  {
    id: 'DRV-2088',
    name: 'Agus Setiawan',
    phone: '+62 813-2291-2088',
    region: 'JABAR_JATENG',
    hub: 'Hub Bandung Soekarno-Hatta',
    vehicle: 'Motor Box — D 5190 UBP',
    activeParcels: 39,
    codBalance: 1240000,
  },
  {
    id: 'DRV-3115',
    name: 'Hendra Wijaya',
    phone: '+62 811-3345-3115',
    region: 'JATIM_BALI',
    hub: 'Hub Surabaya Rungkut',
    vehicle: 'Blind Van — L 9812 VZ',
    activeParcels: 64,
    codBalance: 3420000,
  },
  {
    id: 'DRV-4071',
    name: 'Rizky Pratama',
    phone: '+62 812-6044-4071',
    region: 'SUMATRA',
    hub: 'Hub Medan Tanjung Morawa',
    vehicle: 'Motor Box — BK 3918 QAC',
    activeParcels: 42,
    codBalance: 1620000,
  },
  {
    id: 'DRV-5023',
    name: 'Dedi Kurniawan',
    phone: '+62 815-4510-5023',
    region: 'KALIMANTAN',
    hub: 'Hub Balikpapan Kariangau',
    vehicle: 'Pickup Box — KT 8122 LK',
    activeParcels: 31,
    codBalance: 980000,
  },
  {
    id: 'DRV-6019',
    name: 'Arif Rahman',
    phone: '+62 813-4190-6019',
    region: 'SULAWESI_TIMUR',
    hub: 'Hub Makassar KIMA',
    vehicle: 'Motor Box — DD 6271 XR',
    activeParcels: 36,
    codBalance: 1150000,
  },
];

export const INITIAL_BRANDING: BrandingConfig = {
  companyName: 'Nusantara Express Ops',
  botName: 'NusaBot Driver Assist',
  botPhone: '+62 811-9000-247',
  accentPreset: 'teal',
  botActive: true,
  operatingHours: '24 Jam / 7 Hari (Auto-Shift Regional)',
  autoAssign: true,
  csatEnabled: true,
  webhookPreviewUrl: 'https://api.driverops-demo.id/v1/webhooks/whatsapp-cloud',
  welcomeGreeting:
    'Halo {{driverName}} ({{hub}})! Saya {{botName}}. Ada kendala pengiriman hari ini? Pilih menu di bawah atau ketik langsung keluhan Anda:',
  fallbackMessage:
    'Maaf {{driverName}}, saya belum menangkap maksud pesan tersebut. Silakan pilih salah satu topik operasional di bawah atau ketik "menu" untuk melihat layanan.',
};

export const INITIAL_FLOWS: ConversationFlow[] = [
  {
    id: 'flow-cod',
    name: 'Kendala Pembayaran COD',
    description: 'Penanganan QRIS gagal, selisih nominal, atau penerima menolak bayar COD.',
    category: 'COD',
    enabled: true,
    triggerKeywords: ['cod', 'bayar', 'qris', 'transfer', 'uang', 'setor', 'cash'],
    entryStepId: 'cod-ask-resi',
    steps: {
      'cod-ask-resi': {
        id: 'cod-ask-resi',
        title: 'Input Nomor Resi COD',
        botMessage:
          'Baik {{driverName}}, mari kita tangani kendala COD di {{hub}}. Silakan ketik **Nomor Resi** paket yang bermasalah (contoh: JKT-882910):',
        expectFreeInput: true,
        inputVariableName: 'resi',
        inputPlaceholder: 'Masukkan nomor resi...',
        nextStepOnInput: 'cod-choose-issue',
        options: [],
      },
      'cod-choose-issue': {
        id: 'cod-choose-issue',
        title: 'Pilih Jenis Kendala COD',
        botMessage:
          'Resi **{{resi}}** tercatat. Jenis kendala COD apa yang sedang terjadi di lokasi?',
        options: [
          { id: 'opt-cod-qris', label: 'QRIS / Link Bayar Gagal', nextStepId: 'cod-qris-guide' },
          { id: 'opt-cod-selisih', label: 'Selisih Nominal Tagihan', nextStepId: 'cod-selisih-escalate' },
          { id: 'opt-cod-tolak', label: 'Penerima Menolak Bayar COD', nextStepId: 'cod-tolak-pod' },
        ],
      },
      'cod-qris-guide': {
        id: 'cod-qris-guide',
        title: 'Solusi QRIS & Follow-up 15m',
        botMessage:
          'Link QRIS darurat untuk resi **{{resi}}** telah dibuat ulang. Minta penerima memindai QR di aplikasi kurir menu *Rekonsiliasi -> QR Dinamis*. Sistem akan mengirim pengingat cek setor otomatis dalam 15 menit.',
        options: [{ id: 'opt-cod-done', label: 'Sudah Berhasil Dibayar', nextStepId: 'cod-resolved' }],
        actions: [
          { type: 'CREATE_TICKET', category: 'COD', priority: 'MEDIUM', addLabel: 'cod-qris' },
          { type: 'SCHEDULE_FOLLOWUP', followUpRuleId: 'rule-cod-15m' },
        ],
      },
      'cod-selisih-escalate': {
        id: 'cod-selisih-escalate',
        title: 'Eskalasi Selisih Nominal ke Ops',
        botMessage:
          'Selisih tagihan resi **{{resi}}** memerlukan verifikasi data *merchant*. Tiket diprioritaskan dan diteruskan ke **Ops Agent Rekonsiliasi COD**. Harap tunggu sebentar di lokasi.',
        options: [],
        actions: [
          { type: 'CREATE_TICKET', category: 'COD', priority: 'HIGH', addLabel: 'sla-risk' },
          { type: 'ESCALATE_AGENT', category: 'COD', priority: 'HIGH' },
        ],
      },
      'cod-tolak-pod': {
        id: 'cod-tolak-pod',
        title: 'Prosedur Penolakan COD & Follow-up',
        botMessage:
          'Jika penerima menolak COD untuk resi **{{resi}}**, wajib unggah **1 foto paket + rumah** serta pilih alasan *Batal di Tempat (RTS)*. Kami jadwalkan pengingat otomatis dalam 15 menit untuk verifikasi unggahan.',
        options: [{ id: 'opt-cod-uploaded', label: 'Foto Bukti Sudah Diunggah', nextStepId: 'cod-resolved' }],
        actions: [
          { type: 'CREATE_TICKET', category: 'COD', priority: 'MEDIUM', addLabel: 'butuh-foto-pod' },
          { type: 'SCHEDULE_FOLLOWUP', followUpRuleId: 'rule-cod-15m' },
        ],
      },
      'cod-resolved': {
        id: 'cod-resolved',
        title: 'Penutupan Tiket COD',
        botMessage:
          'Terima kasih {{driverName}}! Status resi **{{resi}}** telah diperbarui dan ditandai **Selesai** oleh sistem otomatis. Hati-hati melanjutkan rute di {{hub}}.',
        options: [],
        actions: [{ type: 'RESOLVE_TICKET', addLabel: 'bot-resolved' }],
      },
    },
  },
  {
    id: 'flow-gagal-kirim',
    name: 'Gagal Kirim / Bukti POD',
    description: 'Panduan rumah kosong, alamat tidak ditemukan, dan penjadwalan ulang pengiriman.',
    category: 'GAGAL_KIRIM',
    enabled: true,
    triggerKeywords: ['gagal', 'kosong', 'rumah', 'alamat', 'pod', 'retur', 'kirim'],
    entryStepId: 'pod-ask-resi',
    steps: {
      'pod-ask-resi': {
        id: 'pod-ask-resi',
        title: 'Input Resi Gagal Kirim',
        botMessage:
          'Siap {{driverName}}, mari proses status gagal kirim. Silakan ketik **Nomor Resi** paket terkait (contoh: SBY-551204):',
        expectFreeInput: true,
        inputVariableName: 'resi',
        inputPlaceholder: 'Ketik nomor resi...',
        nextStepOnInput: 'pod-reason',
        options: [],
      },
      'pod-reason': {
        id: 'pod-reason',
        title: 'Pilih Alasan Gagal Kirim',
        botMessage: 'Resi **{{resi}}** ditemukan. Apa kendala utama di titik pengantaran?',
        options: [
          { id: 'opt-pod-kosong', label: 'Rumah / Kantor Kosong', nextStepId: 'pod-kosong-guide' },
          { id: 'opt-pod-alamat', label: 'Alamat Tidak Ditemukan', nextStepId: 'pod-alamat-guide' },
          { id: 'opt-pod-reschedule', label: 'Penerima Minta Reschedule', nextStepId: 'pod-reschedule-guide' },
        ],
      },
      'pod-kosong-guide': {
        id: 'pod-kosong-guide',
        title: 'Panduan POD Rumah Kosong',
        botMessage:
          'Untuk resi **{{resi}}** (Rumah Kosong): lakukan 1x telepon terdaftar, ambil foto pagar/nomor rumah yang terlihat jelas, dan beri tag **HOLD-1D**. Pengingat cek ulang POD akan dikirim otomatis dalam 30 menit.',
        options: [{ id: 'opt-pod-done', label: 'POD & Foto Sudah Terkirim', nextStepId: 'pod-complete' }],
        actions: [
          { type: 'CREATE_TICKET', category: 'GAGAL_KIRIM', priority: 'MEDIUM', addLabel: 'butuh-foto-pod' },
          { type: 'SCHEDULE_FOLLOWUP', followUpRuleId: 'rule-pod-30m' },
        ],
      },
      'pod-alamat-guide': {
        id: 'pod-alamat-guide',
        title: 'Verifikasi Titik Koordinat',
        botMessage:
          'Kami kirimkan SMS/WhatsApp link pin lokasi ke penerima resi **{{resi}}**. Jika dalam 10 menit tidak ada respons, teruskan ke Ops Regional untuk verifikasi.',
        options: [
          { id: 'opt-pod-found', label: 'Alamat Berhasil Ditemukan', nextStepId: 'pod-complete' },
          { id: 'opt-pod-help', label: 'Minta Bantuan Ops Agent', nextStepId: 'pod-escalate' },
        ],
        actions: [
          { type: 'CREATE_TICKET', category: 'GAGAL_KIRIM', priority: 'MEDIUM', addLabel: 'butuh-foto-pod' },
        ],
      },
      'pod-reschedule-guide': {
        id: 'pod-reschedule-guide',
        title: 'Catat Jadwal Ulang Besok',
        botMessage:
          'Jadwal antar ulang resi **{{resi}}** tercatat untuk kloter pagi besok (09:00-12:00). Kembalikan paket ke rak *Reschedule* saat tiba di {{hub}}.',
        options: [],
        actions: [
          { type: 'CREATE_TICKET', category: 'GAGAL_KIRIM', priority: 'LOW' },
          { type: 'RESOLVE_TICKET', addLabel: 'bot-resolved' },
        ],
      },
      'pod-escalate': {
        id: 'pod-escalate',
        title: 'Eskalasi Alamat ke Ops Regional',
        botMessage:
          'Baik, tiket resi **{{resi}}** sudah dialihkan ke **Ops Dispatch** untuk menghubungi pengirim awal. Agent kami segera membalas di sini.',
        options: [],
        actions: [{ type: 'ESCALATE_AGENT', category: 'GAGAL_KIRIM', priority: 'HIGH' }],
      },
      'pod-complete': {
        id: 'pod-complete',
        title: 'Konfirmasi Selesai POD',
        botMessage:
          'Status POD resi **{{resi}}** sudah tercatat rapi dan laporan otomatis terupdate. Terima kasih {{driverName}}!',
        options: [],
        actions: [{ type: 'RESOLVE_TICKET', addLabel: 'bot-resolved' }],
      },
    },
  },
  {
    id: 'flow-rute-hub',
    name: 'Rute & Antrean Hub',
    description: 'Cek antrean bongkar muat hub, pengalihan drop-off terdekat, dan optimasi rute.',
    category: 'RUTE_HUB',
    enabled: true,
    triggerKeywords: ['rute', 'hub', 'antre', 'antrean', 'dropoff', 'penuh', 'macet'],
    entryStepId: 'hub-menu',
    steps: {
      'hub-menu': {
        id: 'hub-menu',
        title: 'Pilih Bantuan Rute & Hub',
        botMessage:
          'Status **{{hub}}** saat ini: *Aktif & Lancar* (estimasi antrean drop-off 8 menit). Bantuan apa yang Anda butuhkan?',
        options: [
          { id: 'opt-hub-queue', label: 'Cek Slot Bongkar Hub', nextStepId: 'hub-slot-info' },
          { id: 'opt-hub-redirect', label: 'Alihkan ke Hub Terdekat', nextStepId: 'hub-redirect-info' },
        ],
      },
      'hub-slot-info': {
        id: 'hub-slot-info',
        title: 'Info Slot Gate & Dock',
        botMessage:
          'Gate 2 & Gate 4 di **{{hub}}** terbuka untuk motor box dan blind van hingga pukul 21:00 WIB. Tunjukkan QR Manifest pada aplikasi kurir saat masuk gerbang.',
        options: [],
        actions: [
          { type: 'CREATE_TICKET', category: 'RUTE_HUB', priority: 'LOW', addLabel: 'prioritas-hub' },
          { type: 'RESOLVE_TICKET', addLabel: 'bot-resolved' },
        ],
      },
      'hub-redirect-info': {
        id: 'hub-redirect-info',
        title: 'Pengalihan Hub Satelit',
        botMessage:
          'Jika kapasitas **{{hub}}** penuh, Anda diizinkan melakukan *cross-dock* ke Hub Satelit terdekat dalam radius 5 km. Surat jalan digital otomatis sinkron dengan kode sortir regional.',
        options: [],
        actions: [
          { type: 'CREATE_TICKET', category: 'RUTE_HUB', priority: 'MEDIUM', addLabel: 'prioritas-hub' },
          { type: 'RESOLVE_TICKET', addLabel: 'bot-resolved' },
        ],
      },
    },
  },
  {
    id: 'flow-insentif',
    name: 'Insentif & Bonus Kurir',
    description: 'Cek estimasi insentif pengiriman harian dan pelaporan selisih pencairan.',
    category: 'INSENTIF',
    enabled: true,
    triggerKeywords: ['insentif', 'bonus', 'gaji', 'komisi', 'cair', 'saldo', 'upah'],
    entryStepId: 'insentif-menu',
    steps: {
      'insentif-menu': {
        id: 'insentif-menu',
        title: 'Menu Insentif Kurir',
        botMessage:
          'Halo {{driverName}}, saat ini Anda menangani **{{activeParcels}} paket** di {{hub}}. Pilih layanan informasi insentif:',
        options: [
          { id: 'opt-ins-est', label: 'Cek Estimasi Bonus Hari Ini', nextStepId: 'insentif-estimasi' },
          { id: 'opt-ins-selisih', label: 'Lapor Selisih Pencairan', nextStepId: 'insentif-selisih' },
        ],
      },
      'insentif-estimasi': {
        id: 'insentif-estimasi',
        title: 'Tampilkan Estimasi Bonus',
        botMessage:
          'Estimasi performa Anda hari ini: **38 paket terkirim** (92% tepat waktu). Bonus target harian terkunci di **Rp 115.000** dan akan cair otomatis ke dompet kurir pukul 23:59 WIB.',
        options: [],
        actions: [
          { type: 'CREATE_TICKET', category: 'INSENTIF', priority: 'LOW', addLabel: 'insentif-cek' },
          { type: 'RESOLVE_TICKET', addLabel: 'bot-resolved' },
        ],
      },
      'insentif-selisih': {
        id: 'insentif-selisih',
        title: 'Catat Komplain Selisih Insentif',
        botMessage:
          'Laporan selisih insentif untuk akun **{{driverId}}** sudah dicatat oleh sistem Payroll Ops. Kami jadwalkan pembaruan status verifikasi otomatis dalam 60 menit.',
        options: [],
        actions: [
          { type: 'CREATE_TICKET', category: 'INSENTIF', priority: 'MEDIUM', addLabel: 'insentif-cek' },
          { type: 'SCHEDULE_FOLLOWUP', followUpRuleId: 'rule-insentif-60m' },
        ],
      },
    },
  },
  {
    id: 'flow-darurat',
    name: 'Darurat Armada / SOS',
    description: 'Penanganan cepat kendaraan mogok, ban bocor, kecelakaan, atau keamanan muatan.',
    category: 'DARURAT',
    enabled: true,
    triggerKeywords: ['darurat', 'sos', 'mogok', 'kecelakaan', 'ban', 'bocor', 'tolong', 'rusak'],
    entryStepId: 'sos-type',
    steps: {
      'sos-type': {
        id: 'sos-type',
        title: 'Identifikasi Kondisi Darurat',
        botMessage:
          'PRIORITAS TINGGI untuk {{driverName}} ({{vehicle}}). Pilih kondisi darurat yang Anda alami agar tim rescue regional segera merapat:',
        options: [
          { id: 'opt-sos-mogok', label: 'Mogok / Ban Bocor di Rute', nextStepId: 'sos-dispatch' },
          { id: 'opt-sos-laka', label: 'Kecelakaan / Butuh Medis', nextStepId: 'sos-dispatch' },
          { id: 'opt-sos-paket', label: 'Kendala Keamanan Paket', nextStepId: 'sos-dispatch' },
        ],
      },
      'sos-dispatch': {
        id: 'sos-dispatch',
        title: 'Eskalasi Instan ke Tim Rescue Ops',
        botMessage:
          'SINYAL SOS DITERIMA! Tiket **CRITICAL** langsung dikirim ke Ops Regional {{hub}} dan armada cadangan sedang disiapkan. Tetap di titik aman, Ops Agent kami mengambil alih chat ini sekarang.',
        options: [],
        actions: [
          { type: 'CREATE_TICKET', category: 'DARURAT', priority: 'CRITICAL', addLabel: 'darurat-armada' },
          { type: 'ESCALATE_AGENT', category: 'DARURAT', priority: 'CRITICAL' },
          { type: 'SCHEDULE_FOLLOWUP', followUpRuleId: 'rule-sos-5m' },
        ],
      },
    },
  },
];

export const INITIAL_AUTO_RESPONSES: AutoResponseTemplate[] = [
  {
    id: 'ar-jam-hub',
    title: 'Jam Operasional Hub & Drop-off',
    shortcode: 'jamhub',
    category: 'RUTE_HUB',
    keywords: ['jam', 'buka', 'tutup', 'operasional', 'shift'],
    responseText:
      'Jam operasional Hub Nasional: Senin–Minggu pukul 06:00–22:00 waktu setempat. Cut-off serah terima paket kargo malam pukul 21:00.',
    enabled: true,
    hitCount: 342,
  },
  {
    id: 'ar-barcode',
    title: 'Scan Barcode / Label Rusak',
    shortcode: 'barcode',
    category: 'GAGAL_KIRIM',
    keywords: ['barcode', 'scan', 'rusak', 'robek', 'kamera'],
    responseText:
      'Jika barcode resi buram/rusak, pilih menu *Input Manual* di aplikasi kurir lalu ketik 12 digit nomor resi yang tertera di bawah garis barcode.',
    enabled: true,
    hitCount: 289,
  },
  {
    id: 'ar-batas-cod',
    title: 'Batas Waktu Setoran Tunai COD',
    shortcode: 'batas-cod',
    category: 'COD',
    keywords: ['batas', 'setoran', 'telat', 'rekening', 'virtual'],
    responseText:
      'Batas akhir penyetoran dana COD tunai melalui Virtual Account Hub adalah pukul 21:30 WIB di hari yang sama agar akun pengiriman besok tidak terkunci.',
    enabled: true,
    hitCount: 418,
  },
  {
    id: 'ar-bbm-klaim',
    title: 'Klaim Parkir, Tol & Subsidi BBM',
    shortcode: 'klaim-bbm',
    category: 'INSENTIF',
    keywords: ['parkir', 'tol', 'bbm', 'bensin', 'reimburse'],
    responseText:
      'Unggah foto struk parkir/tol/BBM pada menu *Klaim Operasional* maksimal H+1 pukul 12:00. Pencairan digabung bersama insentif mingguan setiap Jumat.',
    enabled: true,
    hitCount: 194,
  },
  {
    id: 'ar-pin-reset',
    title: 'Reset PIN / Login Aplikasi Kurir',
    shortcode: 'reset-pin',
    category: 'UMUM',
    keywords: ['pin', 'password', 'login', 'terkunci', 'otp'],
    responseText:
      'Untuk reset PIN aplikasi kurir, kirim pesan dengan format: RESET#ID_KURIR#HUB_ASAL atau hubungi admin piket di {{hub}}.',
    enabled: true,
    hitCount: 156,
  },
  {
    id: 'ar-hotline-sos',
    title: 'Hotline Darurat Nasional 24 Jam',
    shortcode: 'hotline-sos',
    category: 'DARURAT',
    keywords: ['hotline', 'call', 'telepon', 'rescue'],
    responseText:
      'Hotline Darurat Armada Nasional 24 Jam: 0800-140-247 (Bebas Pulsa). Ketik "darurat" untuk mengaktifkan pelacakan rescue langsung dari chatbot ini.',
    enabled: true,
    hitCount: 87,
  },
];

export const INITIAL_FOLLOWUP_RULES: FollowUpRule[] = [
  {
    id: 'rule-cod-15m',
    name: 'Follow-up Verifikasi Setor / Bukti COD',
    category: 'COD',
    delayMinutes: 15,
    escalateAfterMinutes: 30,
    messageTemplate:
      '[Follow-up Otomatis] Halo {{driverName}}, kami mengingatkan status resi {{resi}}. Apakah pembayaran QRIS/setoran COD atau foto penolakan sudah diunggah ke aplikasi?',
    enabled: true,
  },
  {
    id: 'rule-pod-30m',
    name: 'Follow-up Unggah Foto POD Gagal Kirim',
    category: 'GAGAL_KIRIM',
    delayMinutes: 30,
    escalateAfterMinutes: 45,
    messageTemplate:
      '[Follow-up Otomatis] Halo {{driverName}}, mohon pastikan foto bukti rumah/nomor bangunan untuk resi {{resi}} sudah tersinkronisasi di sistem agar tidak menghambat closing rute.',
    enabled: true,
  },
  {
    id: 'rule-insentif-60m',
    name: 'Update Proses Rekonsiliasi Insentif',
    category: 'INSENTIF',
    delayMinutes: 60,
    escalateAfterMinutes: 120,
    messageTemplate:
      '[Follow-up Otomatis] Halo {{driverName}}, tim Payroll Ops sedang memproses pengecekan selisih insentif Anda. Balas pesan ini jika ada bukti screenshot tambahan.',
    enabled: true,
  },
  {
    id: 'rule-sos-5m',
    name: 'Cek Keselamatan & Lokasi Rescue SOS',
    category: 'DARURAT',
    delayMinutes: 5,
    escalateAfterMinutes: 10,
    messageTemplate:
      '[Follow-up Otomatis SOS] {{driverName}}, apakah tim rescue dari {{hub}} sudah menghubungi atau tiba di lokasi Anda? Balas "AMAN" jika sudah tertangani.',
    enabled: true,
  },
];

function addMinutesIso(baseIso: string, deltaMinutes: number): string {
  const ms = new Date(baseIso).getTime() + deltaMinutes * 60_000;
  return new Date(ms).toISOString();
}

function buildDailyUsage(baseNowIso: string): DailyUsagePoint[] {
  const baseDate = new Date(baseNowIso);
  baseDate.setHours(0, 0, 0, 0);

  const regionWeights: Record<RegionId, number> = {
    JABODETABEK: 215,
    JABAR_JATENG: 132,
    JATIM_BALI: 118,
    SUMATRA: 84,
    KALIMANTAN: 41,
    SULAWESI_TIMUR: 36,
  };

  const points: DailyUsagePoint[] = [];
  for (let offset = 29; offset >= 0; offset -= 1) {
    const d = new Date(baseDate);
    d.setDate(d.getDate() - offset);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    const dayOfWeek = d.getDay();
    const weekendFactor = dayOfWeek === 0 ? 0.72 : dayOfWeek === 6 ? 0.86 : 1.05;
    const growthFactor = 0.92 + ((29 - offset) / 29) * 0.16;

    for (const region of REGION_ORDER) {
      const wave = ((offset * 7 + region.length * 3) % 15) - 7;
      const totalChats = Math.max(
        18,
        Math.round(regionWeights[region] * weekendFactor * growthFactor + wave),
      );
      const automationRatio =
        region === 'JABODETABEK'
          ? 0.86
          : region === 'JATIM_BALI'
            ? 0.84
            : region === 'JABAR_JATENG'
              ? 0.83
              : 0.79;
      const botResolved = Math.round(totalChats * automationRatio);
      const escalated = Math.max(2, totalChats - botResolved);
      const followUpsSent = Math.round(totalChats * 0.24);
      const avgFrtSeconds = region === 'JABODETABEK' ? 4 : region === 'KALIMANTAN' ? 7 : 5;

      points.push({
        date: dateStr,
        region,
        totalChats,
        botResolved,
        escalated,
        followUpsSent,
        avgFrtSeconds,
      });
    }
  }
  return points;
}

export interface InitialSeedState {
  simulatedNow: string;
  branding: BrandingConfig;
  flows: ConversationFlow[];
  autoResponses: AutoResponseTemplate[];
  followUpRules: FollowUpRule[];
  followUpJobs: FollowUpJob[];
  tickets: TicketRecord[];
  dailyUsage: DailyUsagePoint[];
}

export function createInitialSeedState(baseNowIso = new Date().toISOString()): InitialSeedState {
  const tickets: TicketRecord[] = [
    {
      id: 'TKT-9041',
      driverId: 'DRV-1042',
      driverName: 'Budi Santoso',
      driverPhone: '+62 812-8840-1042',
      region: 'JABODETABEK',
      hub: 'Hub Cakung DC',
      vehicle: 'Motor Box — B 4421 KXA',
      activeParcels: 48,
      codBalance: 1850000,
      category: 'COD',
      priority: 'HIGH',
      status: 'WAITING_FOLLOWUP',
      handledBy: 'BOT',
      labels: ['cod-qris'],
      slaStatus: 'ON_TRACK',
      activeFlowId: 'flow-cod',
      currentStepId: 'cod-qris-guide',
      variables: { resi: 'JKT-882910' },
      createdAt: addMinutesIso(baseNowIso, -18),
      updatedAt: addMinutesIso(baseNowIso, -5),
      firstResponseSeconds: 3,
      messages: [
        {
          id: 'm-9041-1',
          sender: 'DRIVER',
          authorName: 'Budi Santoso',
          text: 'QRIS COD resi JKT-882910 gagal muncul di HP saya',
          timestamp: addMinutesIso(baseNowIso, -18),
        },
        {
          id: 'm-9041-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Link QRIS darurat untuk resi **JKT-882910** telah dibuat ulang. Sistem akan mengirim pengingat cek setor otomatis dalam 15 menit.',
          timestamp: addMinutesIso(baseNowIso, -17),
        },
      ],
    },
    {
      id: 'TKT-9042',
      driverId: 'DRV-3115',
      driverName: 'Hendra Wijaya',
      driverPhone: '+62 811-3345-3115',
      region: 'JATIM_BALI',
      hub: 'Hub Surabaya Rungkut',
      vehicle: 'Blind Van — L 9812 VZ',
      activeParcels: 64,
      codBalance: 3420000,
      category: 'DARURAT',
      priority: 'CRITICAL',
      status: 'ESCALATED',
      handledBy: 'AGENT',
      assignedAgent: 'Fajar Nugroho',
      labels: ['darurat-armada', 'sla-risk'],
      slaStatus: 'AT_RISK',
      activeFlowId: 'flow-darurat',
      currentStepId: 'sos-dispatch',
      variables: { resi: 'MANIFES-SBY-12' },
      createdAt: addMinutesIso(baseNowIso, -12),
      updatedAt: addMinutesIso(baseNowIso, -3),
      firstResponseSeconds: 2,
      messages: [
        {
          id: 'm-9042-1',
          sender: 'DRIVER',
          authorName: 'Hendra Wijaya',
          text: 'SOS ban belakang blind van pecah di Jl. Ahmad Yani Surabaya',
          timestamp: addMinutesIso(baseNowIso, -12),
        },
        {
          id: 'm-9042-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'SINYAL SOS DITERIMA! Tiket **CRITICAL** langsung dikirim ke Ops Regional Hub Surabaya Rungkut. Ops Agent mengambil alih chat ini.',
          timestamp: addMinutesIso(baseNowIso, -11),
        },
        {
          id: 'm-9042-note',
          sender: 'AGENT',
          authorName: 'Fajar Nugroho',
          text: 'Catatan Internal: Unit cadangan L 9044 VX sudah berangkat dari Rungkut, estimasi tiba 12 menit.',
          timestamp: addMinutesIso(baseNowIso, -8),
          isPrivateNote: true,
        },
        {
          id: 'm-9042-3',
          sender: 'AGENT',
          authorName: 'Fajar Nugroho',
          text: 'Pak Hendra tetap nyalakan hazard dan kunci boks. Armada pengganti dari Hub Rungkut meluncur ke titik Anda.',
          timestamp: addMinutesIso(baseNowIso, -6),
        },
      ],
    },
    {
      id: 'TKT-9043',
      driverId: 'DRV-4071',
      driverName: 'Rizky Pratama',
      driverPhone: '+62 812-6044-4071',
      region: 'SUMATRA',
      hub: 'Hub Medan Tanjung Morawa',
      vehicle: 'Motor Box — BK 3918 QAC',
      activeParcels: 42,
      codBalance: 1620000,
      category: 'GAGAL_KIRIM',
      priority: 'MEDIUM',
      status: 'WAITING_FOLLOWUP',
      handledBy: 'BOT',
      labels: ['butuh-foto-pod'],
      slaStatus: 'ON_TRACK',
      activeFlowId: 'flow-gagal-kirim',
      currentStepId: 'pod-kosong-guide',
      variables: { resi: 'MDN-330192' },
      createdAt: addMinutesIso(baseNowIso, -22),
      updatedAt: addMinutesIso(baseNowIso, -20),
      firstResponseSeconds: 4,
      messages: [
        {
          id: 'm-9043-1',
          sender: 'DRIVER',
          authorName: 'Rizky Pratama',
          text: 'Rumah penerima resi MDN-330192 digembok, tidak ada orang',
          timestamp: addMinutesIso(baseNowIso, -22),
        },
        {
          id: 'm-9043-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Untuk resi **MDN-330192** (Rumah Kosong): lakukan 1x telepon terdaftar, ambil foto pagar/nomor rumah, dan beri tag **HOLD-1D**. Pengingat cek ulang POD akan dikirim otomatis dalam 30 menit.',
          timestamp: addMinutesIso(baseNowIso, -21),
        },
      ],
    },
    {
      id: 'TKT-9044',
      driverId: 'DRV-2088',
      driverName: 'Agus Setiawan',
      driverPhone: '+62 813-2291-2088',
      region: 'JABAR_JATENG',
      hub: 'Hub Bandung Soekarno-Hatta',
      vehicle: 'Motor Box — D 5190 UBP',
      activeParcels: 39,
      codBalance: 1240000,
      category: 'COD',
      priority: 'HIGH',
      status: 'ESCALATED',
      handledBy: 'AGENT',
      assignedAgent: 'Dimas Prakoso',
      labels: ['sla-risk'],
      slaStatus: 'AT_RISK',
      activeFlowId: 'flow-cod',
      currentStepId: 'cod-selisih-escalate',
      variables: { resi: 'BDG-774120' },
      createdAt: addMinutesIso(baseNowIso, -35),
      updatedAt: addMinutesIso(baseNowIso, -10),
      firstResponseSeconds: 4,
      messages: [
        {
          id: 'm-9044-1',
          sender: 'DRIVER',
          authorName: 'Agus Setiawan',
          text: 'Nominal tagihan COD di resi BDG-774120 selisih Rp 45.000 dengan aplikasi',
          timestamp: addMinutesIso(baseNowIso, -35),
        },
        {
          id: 'm-9044-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Selisih tagihan resi **BDG-774120** memerlukan verifikasi data merchant. Tiket diteruskan ke Ops Agent Rekonsiliasi COD.',
          timestamp: addMinutesIso(baseNowIso, -34),
        },
      ],
    },
    {
      id: 'TKT-9045',
      driverId: 'DRV-5023',
      driverName: 'Dedi Kurniawan',
      driverPhone: '+62 815-4510-5023',
      region: 'KALIMANTAN',
      hub: 'Hub Balikpapan Kariangau',
      vehicle: 'Pickup Box — KT 8122 LK',
      activeParcels: 31,
      codBalance: 980000,
      category: 'INSENTIF',
      priority: 'MEDIUM',
      status: 'WAITING_FOLLOWUP',
      handledBy: 'BOT',
      labels: ['insentif-cek'],
      slaStatus: 'ON_TRACK',
      activeFlowId: 'flow-insentif',
      currentStepId: 'insentif-selisih',
      variables: { resi: 'PERIODE-W48' },
      createdAt: addMinutesIso(baseNowIso, -50),
      updatedAt: addMinutesIso(baseNowIso, -48),
      firstResponseSeconds: 5,
      messages: [
        {
          id: 'm-9045-1',
          sender: 'DRIVER',
          authorName: 'Dedi Kurniawan',
          text: 'Bonus target pekan lalu belum masuk penuh ke saldo saya',
          timestamp: addMinutesIso(baseNowIso, -50),
        },
        {
          id: 'm-9045-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Laporan selisih insentif untuk akun **DRV-5023** sudah dicatat oleh sistem Payroll Ops. Pembaruan otomatis dijadwalkan dalam 60 menit.',
          timestamp: addMinutesIso(baseNowIso, -49),
        },
      ],
    },
    {
      id: 'TKT-9046',
      driverId: 'DRV-6019',
      driverName: 'Arif Rahman',
      driverPhone: '+62 813-4190-6019',
      region: 'SULAWESI_TIMUR',
      hub: 'Hub Makassar KIMA',
      vehicle: 'Motor Box — DD 6271 XR',
      activeParcels: 36,
      codBalance: 1150000,
      category: 'RUTE_HUB',
      priority: 'LOW',
      status: 'RESOLVED',
      handledBy: 'BOT',
      labels: ['prioritas-hub', 'bot-resolved'],
      slaStatus: 'ON_TRACK',
      csatScore: 5,
      activeFlowId: 'flow-rute-hub',
      currentStepId: 'hub-slot-info',
      variables: {},
      createdAt: addMinutesIso(baseNowIso, -95),
      updatedAt: addMinutesIso(baseNowIso, -92),
      firstResponseSeconds: 3,
      messages: [
        {
          id: 'm-9046-1',
          sender: 'DRIVER',
          authorName: 'Arif Rahman',
          text: 'Antrean gate drop-off Makassar KIMA sore ini bagaimana?',
          timestamp: addMinutesIso(baseNowIso, -95),
        },
        {
          id: 'm-9046-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Gate 2 & Gate 4 di Hub Makassar KIMA terbuka hingga pukul 21:00 WITA dengan estimasi antrean 8 menit.',
          timestamp: addMinutesIso(baseNowIso, -94),
        },
      ],
    },
    {
      id: 'TKT-9047',
      driverId: 'DRV-1109',
      driverName: 'Yusuf Maulana',
      driverPhone: '+62 812-7712-1109',
      region: 'JABODETABEK',
      hub: 'Hub Tangerang Bitung',
      vehicle: 'Motor Box — B 6120 GHK',
      activeParcels: 52,
      codBalance: 2140000,
      category: 'COD',
      priority: 'MEDIUM',
      status: 'RESOLVED',
      handledBy: 'BOT',
      labels: ['cod-qris', 'bot-resolved'],
      slaStatus: 'ON_TRACK',
      csatScore: 5,
      activeFlowId: 'flow-cod',
      currentStepId: 'cod-resolved',
      variables: { resi: 'TGR-901244' },
      createdAt: addMinutesIso(baseNowIso, -140),
      updatedAt: addMinutesIso(baseNowIso, -125),
      firstResponseSeconds: 3,
      messages: [
        {
          id: 'm-9047-1',
          sender: 'DRIVER',
          authorName: 'Yusuf Maulana',
          text: 'Penerima resi TGR-901244 sudah transfer via QRIS dinamis',
          timestamp: addMinutesIso(baseNowIso, -140),
        },
        {
          id: 'm-9047-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Terima kasih Yusuf Maulana! Status resi TGR-901244 telah diperbarui dan ditandai Selesai oleh sistem otomatis.',
          timestamp: addMinutesIso(baseNowIso, -125),
        },
      ],
    },
    {
      id: 'TKT-9048',
      driverId: 'DRV-1182',
      driverName: 'Eko Prasetyo',
      driverPhone: '+62 813-9018-1182',
      region: 'JABODETABEK',
      hub: 'Hub Bekasi Timur',
      vehicle: 'Blind Van — B 9231 KYT',
      activeParcels: 58,
      codBalance: 2680000,
      category: 'GAGAL_KIRIM',
      priority: 'LOW',
      status: 'BOT_HANDLED',
      handledBy: 'BOT',
      labels: ['butuh-foto-pod'],
      slaStatus: 'ON_TRACK',
      activeFlowId: 'flow-gagal-kirim',
      currentStepId: 'pod-alamat-guide',
      variables: { resi: 'BKS-441022' },
      createdAt: addMinutesIso(baseNowIso, -42),
      updatedAt: addMinutesIso(baseNowIso, -40),
      firstResponseSeconds: 4,
      messages: [
        {
          id: 'm-9048-1',
          sender: 'DRIVER',
          authorName: 'Eko Prasetyo',
          text: 'Alamat BKS-441022 di peta tidak sesuai blok perumahan',
          timestamp: addMinutesIso(baseNowIso, -42),
        },
        {
          id: 'm-9048-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Kami kirimkan link pin lokasi ke penerima resi BKS-441022. Jika dalam 10 menit tidak ada respons, klik minta bantuan Ops.',
          timestamp: addMinutesIso(baseNowIso, -40),
        },
      ],
    },
    {
      id: 'TKT-9049',
      driverId: 'DRV-2214',
      driverName: 'Galih Permana',
      driverPhone: '+62 812-2041-2214',
      region: 'JABAR_JATENG',
      hub: 'Hub Semarang Genuk',
      vehicle: 'Motor Box — H 3319 PA',
      activeParcels: 44,
      codBalance: 1390000,
      category: 'INSENTIF',
      priority: 'LOW',
      status: 'RESOLVED',
      handledBy: 'BOT',
      labels: ['insentif-cek', 'bot-resolved'],
      slaStatus: 'ON_TRACK',
      csatScore: 5,
      activeFlowId: 'flow-insentif',
      currentStepId: 'insentif-estimasi',
      variables: {},
      createdAt: addMinutesIso(baseNowIso, -180),
      updatedAt: addMinutesIso(baseNowIso, -178),
      firstResponseSeconds: 3,
      messages: [
        {
          id: 'm-9049-1',
          sender: 'DRIVER',
          authorName: 'Galih Permana',
          text: 'Cek estimasi insentif hari ini',
          timestamp: addMinutesIso(baseNowIso, -180),
        },
        {
          id: 'm-9049-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Bonus target harian Anda terkunci di Rp 115.000 dan cair otomatis pukul 23:59 WIB.',
          timestamp: addMinutesIso(baseNowIso, -178),
        },
      ],
    },
    {
      id: 'TKT-9050',
      driverId: 'DRV-3302',
      driverName: 'Bagus Saputra',
      driverPhone: '+62 813-5520-3302',
      region: 'JATIM_BALI',
      hub: 'Hub Denpasar Renon',
      vehicle: 'Motor Box — DK 7102 AB',
      activeParcels: 37,
      codBalance: 1510000,
      category: 'RUTE_HUB',
      priority: 'LOW',
      status: 'RESOLVED',
      handledBy: 'BOT',
      labels: ['prioritas-hub', 'bot-resolved'],
      slaStatus: 'ON_TRACK',
      csatScore: 4,
      activeFlowId: 'flow-rute-hub',
      currentStepId: 'hub-redirect-info',
      variables: {},
      createdAt: addMinutesIso(baseNowIso, -220),
      updatedAt: addMinutesIso(baseNowIso, -218),
      firstResponseSeconds: 4,
      messages: [
        {
          id: 'm-9050-1',
          sender: 'DRIVER',
          authorName: 'Bagus Saputra',
          text: 'Hub Renon antre panjang, bisa alihkan drop-off?',
          timestamp: addMinutesIso(baseNowIso, -220),
        },
        {
          id: 'm-9050-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Anda diizinkan cross-dock ke Hub Satelit Sanur dalam radius 5 km. Surat jalan otomatis sinkron.',
          timestamp: addMinutesIso(baseNowIso, -218),
        },
      ],
    },
    {
      id: 'TKT-9051',
      driverId: 'DRV-4190',
      driverName: 'Ilham Akbar',
      driverPhone: '+62 812-7490-4190',
      region: 'SUMATRA',
      hub: 'Hub Palembang Alang-Alang',
      vehicle: 'Motor Box — BG 2819 ZW',
      activeParcels: 40,
      codBalance: 1180000,
      category: 'COD',
      priority: 'MEDIUM',
      status: 'WAITING_FOLLOWUP',
      handledBy: 'BOT',
      labels: ['butuh-foto-pod'],
      slaStatus: 'ON_TRACK',
      activeFlowId: 'flow-cod',
      currentStepId: 'cod-tolak-pod',
      variables: { resi: 'PLG-661209' },
      createdAt: addMinutesIso(baseNowIso, -28),
      updatedAt: addMinutesIso(baseNowIso, -26),
      firstResponseSeconds: 4,
      messages: [
        {
          id: 'm-9051-1',
          sender: 'DRIVER',
          authorName: 'Ilham Akbar',
          text: 'Penerima resi PLG-661209 menolak bayar COD di tempat',
          timestamp: addMinutesIso(baseNowIso, -28),
        },
        {
          id: 'm-9051-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Wajib unggah 1 foto paket + rumah untuk status Batal di Tempat. Pengingat verifikasi dijadwalkan 15 menit.',
          timestamp: addMinutesIso(baseNowIso, -26),
        },
      ],
    },
    {
      id: 'TKT-9052',
      driverId: 'DRV-1255',
      driverName: 'Taufik Hidayat',
      driverPhone: '+62 811-8892-1255',
      region: 'JABODETABEK',
      hub: 'Hub Cakung DC',
      vehicle: 'Pickup Box — B 9804 UYX',
      activeParcels: 71,
      codBalance: 4120000,
      category: 'UMUM',
      priority: 'LOW',
      status: 'RESOLVED',
      handledBy: 'BOT',
      labels: ['bot-resolved'],
      slaStatus: 'ON_TRACK',
      csatScore: 5,
      activeFlowId: null,
      currentStepId: null,
      variables: {},
      createdAt: addMinutesIso(baseNowIso, -260),
      updatedAt: addMinutesIso(baseNowIso, -259),
      firstResponseSeconds: 2,
      messages: [
        {
          id: 'm-9052-1',
          sender: 'DRIVER',
          authorName: 'Taufik Hidayat',
          text: 'Batas waktu setor tunai COD sampai jam berapa?',
          timestamp: addMinutesIso(baseNowIso, -260),
        },
        {
          id: 'm-9052-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Batas akhir penyetoran dana COD tunai melalui Virtual Account Hub adalah pukul 21:30 WIB di hari yang sama.',
          timestamp: addMinutesIso(baseNowIso, -259),
        },
      ],
    },
    {
      id: 'TKT-9053',
      driverId: 'DRV-5104',
      driverName: 'Surya Darma',
      driverPhone: '+62 813-4821-5104',
      region: 'KALIMANTAN',
      hub: 'Hub Banjarmasin Liang Anggang',
      vehicle: 'Motor Box — DA 4120 PJ',
      activeParcels: 33,
      codBalance: 920000,
      category: 'GAGAL_KIRIM',
      priority: 'HIGH',
      status: 'ESCALATED',
      handledBy: 'AGENT',
      assignedAgent: 'Rina Wulandari',
      labels: ['sla-risk', 'butuh-foto-pod'],
      slaStatus: 'BREACHED',
      activeFlowId: 'flow-gagal-kirim',
      currentStepId: 'pod-escalate',
      variables: { resi: 'BJM-119044' },
      createdAt: addMinutesIso(baseNowIso, -72),
      updatedAt: addMinutesIso(baseNowIso, -19),
      firstResponseSeconds: 5,
      messages: [
        {
          id: 'm-9053-1',
          sender: 'DRIVER',
          authorName: 'Surya Darma',
          text: 'Nomor penerima BJM-119044 tidak aktif dan komplek sedang banjir',
          timestamp: addMinutesIso(baseNowIso, -72),
        },
        {
          id: 'm-9053-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Tiket resi BJM-119044 dialihkan ke Ops Dispatch untuk menghubungi pengirim awal.',
          timestamp: addMinutesIso(baseNowIso, -71),
        },
      ],
    },
    {
      id: 'TKT-9054',
      driverId: 'DRV-6112',
      driverName: 'Rahmat Saleh',
      driverPhone: '+62 812-4210-6112',
      region: 'SULAWESI_TIMUR',
      hub: 'Hub Manado Bitung',
      vehicle: 'Motor Box — DB 2219 LK',
      activeParcels: 29,
      codBalance: 860000,
      category: 'UMUM',
      priority: 'LOW',
      status: 'RESOLVED',
      handledBy: 'BOT',
      labels: ['bot-resolved'],
      slaStatus: 'ON_TRACK',
      csatScore: 5,
      activeFlowId: null,
      currentStepId: null,
      variables: {},
      createdAt: addMinutesIso(baseNowIso, -310),
      updatedAt: addMinutesIso(baseNowIso, -309),
      firstResponseSeconds: 3,
      messages: [
        {
          id: 'm-9054-1',
          sender: 'DRIVER',
          authorName: 'Rahmat Saleh',
          text: 'Barcode resi terkelupas kena hujan, cara scan manual?',
          timestamp: addMinutesIso(baseNowIso, -310),
        },
        {
          id: 'm-9054-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Pilih menu Input Manual di aplikasi kurir lalu ketik 12 digit nomor resi yang tertera di bawah garis barcode.',
          timestamp: addMinutesIso(baseNowIso, -309),
        },
      ],
    },
    {
      id: 'TKT-9055',
      driverId: 'DRV-3411',
      driverName: 'Wahyu Pratama',
      driverPhone: '+62 812-3109-3411',
      region: 'JATIM_BALI',
      hub: 'Hub Sidoarjo DC',
      vehicle: 'Motor Box — W 4812 NB',
      activeParcels: 46,
      codBalance: 1730000,
      category: 'COD',
      priority: 'LOW',
      status: 'RESOLVED',
      handledBy: 'BOT',
      labels: ['cod-qris', 'bot-resolved'],
      slaStatus: 'ON_TRACK',
      csatScore: 4,
      activeFlowId: 'flow-cod',
      currentStepId: 'cod-resolved',
      variables: { resi: 'SDA-778201' },
      createdAt: addMinutesIso(baseNowIso, -360),
      updatedAt: addMinutesIso(baseNowIso, -345),
      firstResponseSeconds: 3,
      messages: [
        {
          id: 'm-9055-1',
          sender: 'DRIVER',
          authorName: 'Wahyu Pratama',
          text: 'Resi SDA-778201 sudah lunas QRIS',
          timestamp: addMinutesIso(baseNowIso, -360),
        },
        {
          id: 'm-9055-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Terima kasih Wahyu Pratama! Status resi SDA-778201 telah ditandai Selesai oleh sistem otomatis.',
          timestamp: addMinutesIso(baseNowIso, -345),
        },
      ],
    },
    {
      id: 'TKT-9056',
      driverId: 'DRV-2409',
      driverName: 'Yogi Pratama',
      driverPhone: '+62 813-2901-2409',
      region: 'JABAR_JATENG',
      hub: 'Hub Cirebon Gateway',
      vehicle: 'Motor Box — E 3011 BV',
      activeParcels: 35,
      codBalance: 1090000,
      category: 'RUTE_HUB',
      priority: 'LOW',
      status: 'RESOLVED',
      handledBy: 'BOT',
      labels: ['prioritas-hub', 'bot-resolved'],
      slaStatus: 'ON_TRACK',
      csatScore: 5,
      activeFlowId: 'flow-rute-hub',
      currentStepId: 'hub-slot-info',
      variables: {},
      createdAt: addMinutesIso(baseNowIso, -420),
      updatedAt: addMinutesIso(baseNowIso, -419),
      firstResponseSeconds: 3,
      messages: [
        {
          id: 'm-9056-1',
          sender: 'DRIVER',
          authorName: 'Yogi Pratama',
          text: 'Cek jam tutup gate hub Cirebon hari ini',
          timestamp: addMinutesIso(baseNowIso, -420),
        },
        {
          id: 'm-9056-2',
          sender: 'BOT',
          authorName: 'NusaBot Driver Assist',
          text: 'Gate 2 & Gate 4 Hub Cirebon Gateway terbuka hingga pukul 21:00 WIB.',
          timestamp: addMinutesIso(baseNowIso, -419),
        },
      ],
    },
  ];

  const followUpJobs: FollowUpJob[] = [
    {
      id: 'FU-701',
      ruleId: 'rule-cod-15m',
      ruleName: 'Follow-up Verifikasi Setor / Bukti COD',
      ticketId: 'TKT-9041',
      driverId: 'DRV-1042',
      driverName: 'Budi Santoso',
      region: 'JABODETABEK',
      hub: 'Hub Cakung DC',
      scheduledAt: addMinutesIso(baseNowIso, -5),
      dueAt: addMinutesIso(baseNowIso, 10),
      status: 'SCHEDULED',
      messageText:
        '[Follow-up Otomatis] Halo Budi Santoso, kami mengingatkan status resi JKT-882910. Apakah pembayaran QRIS/setoran COD atau foto penolakan sudah diunggah ke aplikasi?',
    },
    {
      id: 'FU-702',
      ruleId: 'rule-pod-30m',
      ruleName: 'Follow-up Unggah Foto POD Gagal Kirim',
      ticketId: 'TKT-9043',
      driverId: 'DRV-4071',
      driverName: 'Rizky Pratama',
      region: 'SUMATRA',
      hub: 'Hub Medan Tanjung Morawa',
      scheduledAt: addMinutesIso(baseNowIso, -20),
      dueAt: addMinutesIso(baseNowIso, 10),
      status: 'SCHEDULED',
      messageText:
        '[Follow-up Otomatis] Halo Rizky Pratama, mohon pastikan foto bukti rumah/nomor bangunan untuk resi MDN-330192 sudah tersinkronisasi di sistem agar tidak menghambat closing rute.',
    },
    {
      id: 'FU-703',
      ruleId: 'rule-insentif-60m',
      ruleName: 'Update Proses Rekonsiliasi Insentif',
      ticketId: 'TKT-9045',
      driverId: 'DRV-5023',
      driverName: 'Dedi Kurniawan',
      region: 'KALIMANTAN',
      hub: 'Hub Balikpapan Kariangau',
      scheduledAt: addMinutesIso(baseNowIso, -48),
      dueAt: addMinutesIso(baseNowIso, 12),
      status: 'SCHEDULED',
      messageText:
        '[Follow-up Otomatis] Halo Dedi Kurniawan, tim Payroll Ops sedang memproses pengecekan selisih insentif Anda. Balas pesan ini jika ada bukti screenshot tambahan.',
    },
    {
      id: 'FU-704',
      ruleId: 'rule-cod-15m',
      ruleName: 'Follow-up Verifikasi Setor / Bukti COD',
      ticketId: 'TKT-9051',
      driverId: 'DRV-4190',
      driverName: 'Ilham Akbar',
      region: 'SUMATRA',
      hub: 'Hub Palembang Alang-Alang',
      scheduledAt: addMinutesIso(baseNowIso, -26),
      dueAt: addMinutesIso(baseNowIso, -11),
      sentAt: addMinutesIso(baseNowIso, -11),
      escalateAt: addMinutesIso(baseNowIso, 19),
      status: 'SENT',
      messageText:
        '[Follow-up Otomatis] Halo Ilham Akbar, kami mengingatkan status resi PLG-661209. Apakah foto penolakan COD sudah diunggah ke aplikasi?',
    },
    {
      id: 'FU-705',
      ruleId: 'rule-cod-15m',
      ruleName: 'Follow-up Verifikasi Setor / Bukti COD',
      ticketId: 'TKT-9047',
      driverId: 'DRV-1109',
      driverName: 'Yusuf Maulana',
      region: 'JABODETABEK',
      hub: 'Hub Tangerang Bitung',
      scheduledAt: addMinutesIso(baseNowIso, -140),
      dueAt: addMinutesIso(baseNowIso, -125),
      sentAt: addMinutesIso(baseNowIso, -125),
      status: 'RESPONDED',
      messageText:
        '[Follow-up Otomatis] Halo Yusuf Maulana, status setoran QRIS TGR-901244 sudah terverifikasi.',
    },
  ];

  return {
    simulatedNow: baseNowIso,
    branding: { ...INITIAL_BRANDING },
    flows: structuredClone(INITIAL_FLOWS),
    autoResponses: structuredClone(INITIAL_AUTO_RESPONSES),
    followUpRules: structuredClone(INITIAL_FOLLOWUP_RULES),
    followUpJobs,
    tickets,
    dailyUsage: buildDailyUsage(baseNowIso),
  };
}
