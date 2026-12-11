import {
  ActionPlanItem,
  CellRecord,
  IndicatorDefinition,
  InstitutionId,
  InstitutionInfo,
  MonitoringStage,
  MonitoringState,
  SupportRequestItem,
} from '../types/monitoring';

export const STATUS_META = {
  hijau: {
    label: 'Hijau',
    shortText: 'Selesai / Sesuai Target',
    description: 'Selesai atau berjalan sesuai target yang ditetapkan.',
    badgeBg: 'bg-emerald-50',
    badgeText: 'text-emerald-800',
    badgeBorder: 'border-emerald-200',
    dotColor: 'bg-emerald-600',
    barColor: 'bg-emerald-600',
  },
  kuning: {
    label: 'Kuning',
    shortText: 'Sedang Berjalan / Perlu Perhatian',
    description: 'Sedang berjalan, memerlukan perhatian dan pengawalan.',
    badgeBg: 'bg-amber-50',
    badgeText: 'text-amber-800',
    badgeBorder: 'border-amber-200',
    dotColor: 'bg-amber-500',
    barColor: 'bg-amber-500',
  },
  merah: {
    label: 'Merah',
    shortText: 'Belum Berjalan / Kendala Serius',
    description: 'Belum berjalan atau mengalami kendala serius.',
    badgeBg: 'bg-red-50',
    badgeText: 'text-red-800',
    badgeBorder: 'border-red-200',
    dotColor: 'bg-red-600',
    barColor: 'bg-red-600',
  },
} as const;

export const INDICATORS: IndicatorDefinition[] = [
  {
    id: 'tupoksi',
    order: 1,
    label: 'Sosialisasi tupoksi',
    description:
      'Penyelesaian sosialisasi tupoksi seluruh guru & pegawai, uraian tugas tertulis koordinator, dan pembaruan pemetaan SDM lembaga.',
    expectedEvidence: 'Dokumen uraian tugas tertulis koordinator & daftar hadir sosialisasi tupoksi.',
  },
  {
    id: 'kedisiplinan',
    order: 2,
    label: 'Kedisiplinan pegawai',
    description:
      'Evaluasi kehadiran rutin (batas ketidakhadiran maksimal <4 kali/bulan), ketepatan jadwal KBM, sikap, dan pelayanan harian.',
    expectedEvidence: 'Rekap absensi bulanan guru & pegawai serta catatan evaluasi kepala lembaga.',
  },
  {
    id: 'administrasi_spj',
    order: 3,
    label: 'Ketertiban administrasi/SPJ',
    description:
      'Penyerahan SPJ maksimal 3 hari setelah dana diterima/dikeluarkan, kesesuaian nota/kuitansi, rekap tunggakan SPP (15 Des), dan dokumen tunjangan kinerja (tgl 10).',
    expectedEvidence: 'Berkas SPJ beserta bukti transaksi sah & rekap pemeriksaan silang SPP.',
  },
  {
    id: 'mutu_pembelajaran',
    order: 4,
    label: 'Perbaikan mutu pembelajaran',
    description:
      'Tindak lanjut temuan akademik, pembiasaan kemandirian, pengelompokan Ummi/tahfizh/diniyah, serta keselamatan & keamanan lingkungan belajar.',
    expectedEvidence: 'Jurnal pembelajaran, pemetaan kemampuan peserta didik, dan foto perbaikan fasilitas.',
  },
  {
    id: 'dokumentasi_portofolio',
    order: 5,
    label: 'Dokumentasi dan portofolio',
    description:
      'Arsip foto/video kegiatan untuk kalender yayasan, poster jadwal mingguan berbantuan AI, dan kelengkapan portofolio perkembangan murid.',
    expectedEvidence: 'Folder dokumentasi lembaga, poster jadwal mingguan, dan berkas portofolio murid.',
  },
  {
    id: 'persiapan_spmb',
    order: 6,
    label: 'Program persiapan SPMB',
    description:
      'Kesiapan SPMB TA 2027/2028 berbasis kepercayaan, kualitas, keunggulan, dan sinergi (minimal 3 keunggulan terukur, standar layanan, & materi pengenalan).',
    expectedEvidence: 'Profil ringkasan program unggulan, standar pelayanan orang tua, dan draf materi promosi.',
  },
  {
    id: 'rencana_aksi',
    order: 7,
    label: 'Penyelesaian rencana aksi',
    description:
      'Penetapan program kerja nyata pasca-RAKOR lengkap dengan PIC, target hasil, dan tenggat waktu yang terpantau mingguan.',
    expectedEvidence: 'Matriks rencana aksi (Bagian IV) beserta laporan progres mingguan.',
  },
  {
    id: 'laporan_yayasan',
    order: 8,
    label: 'Laporan kepada yayasan',
    description:
      'Penyusunan laporan tertulis mandiri masing-masing lembaga (Bagian I–VI) diserahkan kepada Ketua Yayasan paling lambat 14 Desember 2026.',
    expectedEvidence: 'Laporan Tindak Lanjut RAKOR Bulanan (Bagian I–VI) bertanda tangan Kepala Lembaga.',
  },
];

export const INSTITUTIONS: Record<InstitutionId, InstitutionInfo> = {
  TKQ: {
    id: 'TKQ',
    shortName: 'TKQ',
    fullName: "TKQ Rumah Qur'an Temi",
    focusSpmb:
      "Metode Ummi terstruktur, lingkungan aman & berakhlak Qur'ani, serta penguatan materi promosi & portofolio santri untuk SPMB TA 2027/2028.",
    headName: 'SRI ANJANI, S.Pd.',
    rakorAttendance: '6 Orang (RAKOR 08 Desember 2026)',
    reportDate: '09 Desember 2026',
    strengths: [
      "Pembelajaran Al-Qur'an dengan Metode Ummi yang terstruktur dan diterapkan secara konsisten, dilengkapi dengan kegiatan pendukung seperti Market Day, hafalan, dan pembiasaan akhlak Qur'ani.",
      'Tenaga pendidik yang kompak, peduli, dan aktif mengikuti supervisi serta mengembangkan media pembelajaran yang kreatif dan menyenangkan, seperti APE, gambar binatang, dan layar IFP.',
      'Dukungan yang kuat dari Yayasan, wali santri, dan masyarakat, serta program kerja lembaga yang berjalan sesuai jadwal dan terdokumentasi dengan baik.',
    ],
    challenges: [
      'Masih ada sebagian santri yang memerlukan pendampingan individual saat mengaji Ummi, terutama dalam pengucapan huruf dan kelancaran membaca.',
      'Sarana pembelajaran dan media digital, seperti layar IFP, masih terbatas sehingga penggunaannya harus bergantian antar kelas.',
      'Konsistensi penerapan SOP dan penataan administrasi masih perlu ditingkatkan agar seluruh kegiatan lembaga lebih tertib dan terdokumentasi secara menyeluruh.',
    ],
    priorities: [
      'Meningkatkan pendampingan individual saat mengaji Ummi, melalui pembagian kelompok kecil dan pendampingan khusus bagi santri yang masih memerlukan bimbingan dalam pengucapan huruf.',
      'Meningkatkan pemanfaatan media pembelajaran dan sarana, termasuk penjadwalan penggunaan layar IFP secara bergiliran dan penambahan APE yang sesuai dengan tema pembelajaran.',
      'Meningkatkan konsistensi penerapan SOP dan penataan administrasi lembaga, agar seluruh kegiatan tercatat, tertib, dan mudah dievaluasi setiap bulan.',
    ],
    advantagesForSpmb: [
      "Pembelajaran Al-Qur'an dengan Metode Ummi yang terstruktur, menyenangkan, dan terbukti membuat anak lancar mengaji, hafalan dan cinta Al-Qur'an sejak dini.",
      "Lingkungan yang Aman, Nyaman, dan Berakhlak Qur'ani dengan guru yang penyayang, disiplin, dan komunikatif dengan orang tua.",
      "Program Unggulan yang Kreatif dan Menarik seperti Tahfidz, Market Day, dan pembiasaan akhlak Qur'ani yang melatih kemandirian, percaya diri, dan kecintaan anak terhadap Islam.",
    ],
  },
  SDIT: {
    id: 'SDIT',
    shortName: 'SDIT',
    fullName: 'SDIT H. Maksudi Temi',
    focusSpmb: 'Reputasi sekolah & mutu pembelajaran akademik, karakter, Al-Qur’an, serta program unggulan',
    headName: 'Kepala SDIT H. Maksudi Temi',
    rakorAttendance: 'Seluruh Guru & Pegawai SDIT',
    strengths: [
      'SPJ dan administrasi keuangan SDIT sudah berjalan tertib.',
      'Pemetaan SDM sudah dilakukan dan kemampuan membaca serta numerasi ratusan berkembang baik.',
      'Memiliki program unggulan khas (Al-Qur’an/tahfizh, IT/coding, dan bilingual).',
    ],
    challenges: [
      'Sosialisasi tupoksi guru dan koordinator belum selesai sepenuhnya.',
      'Kemampuan menulis dan pemahaman bacaan murid masih perlu penguatan.',
      'Sebagian peserta didik masih bergantung pada orang tua dalam menyiapkan perlengkapan sekolah.',
    ],
    priorities: [
      'Menuntaskan sosialisasi tupoksi seluruh guru dan uraian tugas koordinator.',
      'Menjalankan program penguatan menulis, pemahaman bacaan, dan pembiasaan kemandirian murid.',
      'Mengumpulkan bukti realisasi program unggulan (IT/coding, bilingual, tahfizh) untuk portofolio SPMB.',
    ],
    advantagesForSpmb: [
      'Integrasi akademik, tahfizh Al-Qur’an, dan pembiasaan karakter mandiri.',
      'Program unggulan IT/coding dan bilingual dengan bukti portofolio karya siswa.',
      'Ketertiban administrasi dan pemeriksaan silang SPP yang transparan.',
    ],
  },
  MDTU: {
    id: 'MDTU',
    shortName: 'MDTU',
    fullName: "MDTU Qur'ani Temi",
    focusSpmb: 'Capaian diniyah sore hari yang terstruktur, terukur, dan nyata manfaatnya',
    headName: 'Kepala MDTU Qur’ani Temi',
    rakorAttendance: 'Seluruh Ustadz/Ustadzah & Pegawai MDTU',
    strengths: [
      'Potensi kuat sebagai pendidikan agama sore hari bagi anak-anak sekitar.',
      'Kegiatan praktik ibadah dan pembiasaan diniyah berjalan rutin.',
      'Komitmen pendampingan santri dalam pembelajaran Al-Qur’an.',
    ],
    challenges: [
      'MDTU belum pernah mengajukan SPJ dan pemetaan SDM belum dijelaskan secara tertulis.',
      'Pengelompokan belajar Ummi, tahfizh, dan diniyah serta jadwalnya masih membingungkan.',
      'Masih terdapat santri yang memerlukan perhatian dan pendampingan khusus membaca Al-Qur’an.',
    ],
    priorities: [
      'Menata ulang struktur kelompok dan jadwal Ummi, tahfizh, serta MDTU agar jelas bagi guru dan santri.',
      'Menertibkan pengajuan dana dan pelaporan SPJ maksimal 3 hari sesuai aturan bendahara.',
      'Memetakan capaian jilid Ummi, hafalan, dan menyiapkan bukti hasil belajar untuk wali santri.',
    ],
    advantagesForSpmb: [
      'Pembelajaran Ummi dan tahfizh sore hari dengan pemetaan jilid terukur.',
      'Pembinaan praktik ibadah dan akhlak diniyah yang terstruktur.',
      'Pendampingan khusus bagi santri yang membutuhkan penguatan bacaan Al-Qur’an.',
    ],
  },
};

export function makeCellKey(institutionId: InstitutionId, indicatorId: string): string {
  return `${institutionId}:${indicatorId}`;
}

const INITIAL_CELL_LIST: CellRecord[] = [
  // 1. Sosialisasi tupoksi
  {
    institutionId: 'TKQ',
    indicatorId: 'tupoksi',
    status: 'hijau',
    summary:
      'Sosialisasi dan pelaksanaan tupoksi berstatus Sudah (grup internal). Pemetaan SDM dan pembagian tugas berstatus Selesai (sudah ada koordinator).',
    actionRequired:
      'Memperkuat konsistensi penerapan SOP dan koordinasi rutin antar koordinator serta guru.',
    pic: 'Sri Anjani, S.Pd. (Kepala Sekolah TKQ)',
    deadline: '08 Des 2026',
    evidence: 'Grup koordinasi tupoksi & penetapan koordinator lembaga.',
    lastUpdated: '09 Des 2026',
    reviewerNote: 'Laporan Bagian I poin 1–2 telah terpenuhi (Sudah / Selesai).',
  },
  {
    institutionId: 'SDIT',
    indicatorId: 'tupoksi',
    status: 'merah',
    summary: 'Sosialisasi tupoksi SDIT belum selesai pada RAKOR November meskipun pemetaan SDM telah dibuat.',
    actionRequired: 'Menyelesaikan sosialisasi tupoksi seluruh guru dan memastikan setiap koordinator memiliki uraian tugas tertulis.',
    pic: 'Kepala SDIT',
    deadline: '12 Des 2026',
    evidence: 'Daftar hadir sosialisasi tupoksi & dokumen tupoksi guru/koordinator.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Prioritas utama pekan ini agar tidak menghambat pembagian tanggung jawab kelas.',
  },
  {
    institutionId: 'MDTU',
    indicatorId: 'tupoksi',
    status: 'kuning',
    summary: 'Perkembangan pemetaan SDM MDTU belum dijelaskan secara rinci pada RAKOR November.',
    actionRequired: 'Memperbarui pemetaan SDM dan menyusun uraian tugas tertulis seluruh pengajar/koordinator.',
    pic: 'Kepala MDTU',
    deadline: '12 Des 2026',
    evidence: 'Matriks pemetaan SDM MDTU & uraian tugas tertulis.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Perlu kejelasan pembagian pengajar per kelompok Ummi, tahfizh, dan diniyah.',
  },

  // 2. Kedisiplinan pegawai
  {
    institutionId: 'TKQ',
    indicatorId: 'kedisiplinan',
    status: 'hijau',
    summary:
      'Kedisiplinan dan kehadiran pegawai berstatus Selesai (terpantau finger print). Guru hadir tepat waktu dan melaksanakan tugas sesuai jadwal.',
    actionRequired:
      'Mempertahankan budaya disiplin melalui absensi finger print, briefing pagi, dan evaluasi bulanan.',
    pic: 'Sri Anjani, S.Pd. (Kepala Sekolah TKQ)',
    deadline: 'Rutin Bulanan',
    evidence: 'Rekap absensi finger print, briefing pagi, & catatan evaluasi bulanan.',
    lastUpdated: '09 Des 2026',
    reviewerNote: 'Kedisiplinan pegawai berjalan baik dan terdokumentasi via finger print.',
  },
  {
    institutionId: 'SDIT',
    indicatorId: 'kedisiplinan',
    status: 'kuning',
    summary: 'Aturan ketidakhadiran maksimal 4x/bulan ditegakkan; evaluasi kedisiplinan guru terus berjalan.',
    actionRequired: 'Melakukan rekap kehadiran bulanan dan pemeriksaan hasil kerja koordinator oleh kepala lembaga.',
    pic: 'Kepala SDIT & Koord. Kesiswaan',
    deadline: 'Rutin Mingguan',
    evidence: 'Rekap kehadiran guru/pegawai & catatan supervisi kepala lembaga.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Pastikan guru hadir tepat waktu dan kelas selalu terkelola sesuai jadwal.',
  },
  {
    institutionId: 'MDTU',
    indicatorId: 'kedisiplinan',
    status: 'kuning',
    summary: 'Kedisiplinan kehadiran guru sore perlu diselaraskan dengan penataan ulang jadwal kelompok belajar.',
    actionRequired: 'Evaluasi presensi ustadz/ustadzah dan kepatuhan jadwal mulai pembelajaran sore.',
    pic: 'Kepala MDTU',
    deadline: 'Rutin Mingguan',
    evidence: 'Absensi kehadiran pengajar MDTU & jurnal mengajar harian.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Ketidakhadiran harus tercatat jelas agar kelompok santri tidak terbengkalai.',
  },

  // 3. Ketertiban administrasi/SPJ
  {
    institutionId: 'TKQ',
    indicatorId: 'administrasi_spj',
    status: 'kuning',
    summary:
      'Ketertiban SPJ & pengajuan dana berstatus Selesai (di Bendahara), namun pemeriksaan administrasi pembayaran murid masih Proses dan penataan SOP perlu ditingkatkan.',
    actionRequired:
      'Menuntaskan pemeriksaan administrasi pembayaran murid di Bendahara serta memperbarui SOP, buku administrasi, dan arsip lembaga.',
    pic: 'Kepala Lembaga & Bendahara TKQ',
    deadline: '15 Jan 2027',
    evidence: 'Berkas SPJ di Bendahara, rekap pembayaran murid, & dokumen SOP terbaru.',
    lastUpdated: '09 Des 2026',
    reviewerNote:
      'SPJ sudah tertib; kawal penyelesaian pemeriksaan pembayaran murid dan pembaruan SOP.',
  },
  {
    institutionId: 'SDIT',
    indicatorId: 'administrasi_spj',
    status: 'hijau',
    summary: 'SPJ SDIT sudah berjalan tertib; pemeriksaan silang SPP bersama Ustadzah Nabila dan wali kelas berjalan.',
    actionRequired: 'Menjaga batas serah SPJ 3 hari, pengumpulan dokumen tunjangan tgl 10, & surat tunggakan sebelum rapor 24 Des.',
    pic: 'Bendahara & Wali Kelas SDIT',
    deadline: '15 Des 2026',
    evidence: 'Arsip SPJ tertib & hasil pemeriksaan silang SPP bersama wali kelas.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Pertahankan ketertiban SPJ dan santunkan komunikasi tunggakan kepada wali murid.',
  },
  {
    institutionId: 'MDTU',
    indicatorId: 'administrasi_spj',
    status: 'merah',
    summary: 'MDTU tercatat belum pernah mengajukan SPJ penggunaan dana yayasan hingga RAKOR November.',
    actionRequired: 'Memeriksa seluruh penggunaan dana sebelumnya, membuat SPJ + bukti transaksi, dan menertibkan formulir pengajuan dana.',
    pic: 'Bendahara & Kepala MDTU',
    deadline: '14 Des 2026',
    evidence: 'Laporan SPJ perdana MDTU beserta nota/nota pengganti & rekap SPP.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Perlu pendampingan segera oleh bendahara agar tertib sebelum akhir Desember.',
  },

  // 4. Perbaikan mutu pembelajaran
  {
    institutionId: 'TKQ',
    indicatorId: 'mutu_pembelajaran',
    status: 'kuning',
    summary:
      'Ummi dan calistung berjalan baik (Evaluasi Mingguan), namun sebagian santri butuh pendampingan Ummi individual, layar IFP terbatas, dan tindak lanjut fasilitas rusak Belum Dilaksanakan.',
    actionRequired:
      'Membagi kelompok kecil pendampingan Ummi, menjadwalkan IFP bergiliran, menambah APE tematik, dan menindaklanjuti perbaikan fasilitas rusak.',
    pic: 'Guru Kelas & Kepala Lembaga',
    deadline: '19 Des 2026',
    evidence:
      'Daftar kelompok Ummi, hasil evaluasi mengaji mingguan, jadwal IFP, & daftar cek fasilitas.',
    lastUpdated: '09 Des 2026',
    reviewerNote:
      'Perhatian khusus pada Bagian I poin 9: masih banyak fasilitas rusak yang belum ditindaklanjuti.',
  },
  {
    institutionId: 'SDIT',
    indicatorId: 'mutu_pembelajaran',
    status: 'kuning',
    summary: 'Membaca & numerasi ratusan berkembang, namun menulis, pemahaman bacaan, dan kemandirian anak masih perlu diperkuat.',
    actionRequired: 'Pemetaan kemampuan individual, program penguatan literasi/menulis, dan pembiasaan kemandirian perlengkapan.',
    pic: 'Koord. Kurikulum & Wali Kelas SDIT',
    deadline: '20 Des 2026',
    evidence: 'Data pemetaan kemampuan murid & program penguatan menulis/literasi.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Pastikan hasil pemetaan menjadi dasar pendampingan di semester genap.',
  },
  {
    institutionId: 'MDTU',
    indicatorId: 'mutu_pembelajaran',
    status: 'merah',
    summary: 'Pengelompokan Ummi, tahfizh, dan diniyah masih membingungkan serta ada santri tertinggal dalam membaca Al-Qur’an.',
    actionRequired: 'Menata ulang struktur kelompok & jadwal, memetakan jilid Ummi, dan mendampingi santri khusus.',
    pic: 'Koord. Ummi/Tahfizh MDTU',
    deadline: '18 Des 2026',
    evidence: 'Daftar pembagian kelompok baru, jadwal jelas, & daftar santri pendampingan khusus.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Kejelasan pengelompokan adalah kunci utama efektivitas belajar MDTU.',
  },

  // 5. Dokumentasi dan portofolio
  {
    institutionId: 'TKQ',
    indicatorId: 'dokumentasi_portofolio',
    status: 'kuning',
    summary:
      'Dokumentasi kegiatan & poster jadwal mingguan sudah Selesai (di WA Grup), namun portofolio dan hasil karya anak belum tertata menyeluruh per kelas.',
    actionRequired:
      'Mengumpulkan hasil karya, foto kegiatan, dan laporan perkembangan anak secara sistematis ke dalam map portofolio per kelas.',
    pic: 'Guru Kelas & Kepala Lembaga',
    deadline: '22 Des 2026',
    evidence: 'Arsip foto/video WA Grup, poster jadwal mingguan, & map portofolio per kelas.',
    lastUpdated: '09 Des 2026',
    reviewerNote:
      'Segera rapikan map portofolio per kelas sebelum 22 Desember 2026 sebagai bahan evaluasi & SPMB.',
  },
  {
    institutionId: 'SDIT',
    indicatorId: 'dokumentasi_portofolio',
    status: 'kuning',
    summary: 'Dokumentasi KBM berjalan, namun arsip portofolio karya siswa dan bukti program unggulan perlu dikonsolidasikan.',
    actionRequired: 'Melengkapi portofolio hasil karya murid serta dokumentasi tahfizh, IT/coding, dan bilingual.',
    pic: 'Wali Kelas & Guru SDIT',
    deadline: '22 Des 2026',
    evidence: 'Folder dokumentasi program unggulan & portofolio perkembangan siswa.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Portofolio sejak awal masuk harus lengkap sebagai bukti kualitas saat SPMB.',
  },
  {
    institutionId: 'MDTU',
    indicatorId: 'dokumentasi_portofolio',
    status: 'merah',
    summary: 'Dokumentasi kegiatan diniyah, praktik ibadah, dan data capaian tahfizh/Ummi santri belum tersusun sistematis.',
    actionRequired: 'Mengarsipkan foto/video praktik ibadah dan menyusun kartu/data capaian jilid Ummi & hafalan santri.',
    pic: 'Wali Kelas & Koord. Ummi MDTU',
    deadline: '22 Des 2026',
    evidence: 'Folder dokumentasi praktik ibadah & rekap capaian tahfizh/Ummi per santri.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Harus ada bukti hasil belajar nyata yang bisa dilihat orang tua.',
  },

  // 6. Program persiapan SPMB
  {
    institutionId: 'TKQ',
    indicatorId: 'persiapan_spmb',
    status: 'kuning',
    summary:
      '3 keunggulan lembaga & dokumentasi foto/video Ummi, Tahfidz, Market Day tersedia, namun brosur, banner, rincian biaya pendaftaran, dan video profil SPMB belum dibuat.',
    actionRequired:
      'Segera menyusun rincian biaya pendaftaran, membuat video profil, testimoni wali santri, brosur/banner, serta menyebarkannya ke masyarakat.',
    pic: 'Kepala Lembaga & Tim Promosi',
    deadline: '31 Jan 2027',
    evidence: 'Video profil lembaga, brosur/banner SPMB, foto penyebaran, & jumlah pendaftar.',
    lastUpdated: '09 Des 2026',
    reviewerNote:
      'Sudah banyak calon wali santri menanyakan biaya pendaftaran; materi promosi perlu segera dirilis.',
  },
  {
    institutionId: 'SDIT',
    indicatorId: 'persiapan_spmb',
    status: 'kuning',
    summary: 'Fokus membangun reputasi mutu akademik, karakter mandiri, Al-Qur’an, serta program IT/coding dan bilingual.',
    actionRequired: 'Menyusun matriks keunggulan beserta buktinya dan menyiapkan profil pengenalan SDIT TA 2027/2028.',
    pic: 'Kepala SDIT & Koordinator',
    deadline: '4 Jan 2027',
    evidence: 'Profil program unggulan SDIT, daftar bukti capaian, & standar pelayanan.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Semua guru harus memahami program unggulan sekolah.',
  },
  {
    institutionId: 'MDTU',
    indicatorId: 'persiapan_spmb',
    status: 'kuning',
    summary: 'Fokus menunjukkan manfaat pendidikan diniyah sore hari yang terstruktur dan terukur bagi wali santri.',
    actionRequired: 'Menyusun ringkasan program diniyah, bukti capaian santri, & bahan pengenalan MDTU untuk calon wali santri.',
    pic: 'Kepala MDTU & Pengajar',
    deadline: '4 Jan 2027',
    evidence: 'Ringkasan kurikulum diniyah, contoh laporan capaian, & materi pengenalan.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Perbaikan kelompok belajar akan menjadi daya tarik utama SPMB MDTU.',
  },

  // 7. Penyelesaian rencana aksi
  {
    institutionId: 'TKQ',
    indicatorId: 'rencana_aksi',
    status: 'hijau',
    summary:
      'Bagian IV tersusun lengkap dalam 5 program kerja nyata (Pendampingan Ummi, Portofolio Murid, Video/Promosi, Administrasi & SOP, Penyebaran SPMB) beserta PIC & tenggat.',
    actionRequired:
      'Memonitor pelaksanaan 5 rencana aksi sesuai tenggat 19 Des 2026 hingga 31 Jan 2027 beserta bukti fisiknya.',
    pic: 'Sri Anjani, S.Pd. (Kepala Sekolah TKQ)',
    deadline: '31 Jan 2027',
    evidence: 'Matriks Rencana Aksi Bagian IV lengkap dengan PIC, tenggat, & indikator bukti.',
    lastUpdated: '09 Des 2026',
    reviewerNote: 'Rencana tindak lanjut sudah terstruktur jelas dan siap dipantau progresnya.',
  },
  {
    institutionId: 'SDIT',
    indicatorId: 'rencana_aksi',
    status: 'kuning',
    summary: 'Penetapan PIC untuk penyelesaian tupoksi, penguatan menulis, dan kompilasi portofolio unggulan.',
    actionRequired: 'Memastikan setiap PIC menuntaskan target sebelum evaluasi Januari 2027.',
    pic: 'Kepala SDIT',
    deadline: '4 Jan 2027',
    evidence: 'Matriks rencana aksi SDIT & bukti pelaksanaan per PIC.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Koordinator wajib melaporkan hasil kerja secara berkala kepada kepala lembaga.',
  },
  {
    institutionId: 'MDTU',
    indicatorId: 'rencana_aksi',
    status: 'merah',
    summary: 'Banyak pekerjaan tertunda dari RAKOR November (SPJ, pemetaan SDM, penataan kelompok) yang butuh akselerasi.',
    actionRequired: 'Menetapkan PIC yang jelas untuk tiap masalah prioritas dengan pengawasan mingguan ketat.',
    pic: 'Kepala MDTU',
    deadline: '18 Des 2026',
    evidence: 'Matriks tindak lanjut MDTU dengan progres mingguan terverifikasi.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Membutuhkan perhatian intensif dalam monitoring mingguan Desember.',
  },

  // 8. Laporan kepada yayasan
  {
    institutionId: 'TKQ',
    indicatorId: 'laporan_yayasan',
    status: 'hijau',
    summary:
      "Laporan Tindak Lanjut RAKOR Bulanan Periode Desember 2026 (Bagian I–VI) telah disusun mandiri oleh Kepala TKQ Rumah Qur'an Temi tertanggal 09 Desember 2026.",
    actionRequired:
      'Menindaklanjuti penelaahan Ketua Yayasan (15–17 Des) dan menyampaikan progres mingguan atas poin proses/belum dilaksanakan.',
    pic: 'Sri Anjani, S.Pd. (Kepala Sekolah TKQ)',
    deadline: '09 Des 2026',
    evidence:
      'Dokumen Laporan Tindak Lanjut RAKOR Bulanan TKQ (Bagian I–VI) tertanggal 09 Des 2026.',
    lastUpdated: '09 Des 2026',
    reviewerNote:
      'Laporan diterima lebih awal dari tenggat 14 Desember 2026 dan lengkap Bagian I–VI.',
  },
  {
    institutionId: 'SDIT',
    indicatorId: 'laporan_yayasan',
    status: 'kuning',
    summary: 'Kompilasi laporan evaluasi RAKOR November, daftar prioritas mutu, dan rencana aksi SPMB SDIT.',
    actionRequired: 'Menyerahkan laporan tertulis mandiri SDIT kepada Ketua Yayasan paling lambat 14 Desember 2026.',
    pic: 'Kepala SDIT',
    deadline: '14 Des 2026',
    evidence: 'Dokumen Laporan Bagian I–VI bertanda tangan Kepala SDIT.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Pastikan lampiran bukti keunggulan dan status tupoksi tercantum jelas.',
  },
  {
    institutionId: 'MDTU',
    indicatorId: 'laporan_yayasan',
    status: 'merah',
    summary: 'Laporan tertulis masih perlu disusun dari dasar mengingat data pemetaan SDM dan SPJ belum lengkap.',
    actionRequired: 'Menyusun dan menyerahkan laporan tertulis mandiri MDTU paling lambat 14 Desember 2026.',
    pic: 'Kepala MDTU',
    deadline: '14 Des 2026',
    evidence: 'Dokumen Laporan Bagian I–VI bertanda tangan Kepala MDTU.',
    lastUpdated: '5 Des 2026',
    reviewerNote: 'Wajib diserahkan terpisah (bukan laporan gabungan) sebelum penelaahan 15 Des.',
  },
];

const cellsMap: Record<string, CellRecord> = {};
for (const cell of INITIAL_CELL_LIST) {
  cellsMap[makeCellKey(cell.institutionId, cell.indicatorId)] = cell;
}

const INITIAL_ACTION_PLANS: ActionPlanItem[] = [
  {
    id: 'ap-tkq-1',
    institutionId: 'TKQ',
    program: 'Pendampingan Mengaji Ummi',
    steps:
      'Membagi santri dalam kelompok kecil dan memberikan pendampingan khusus bagi santri yang masih terbata-bata.',
    pic: 'Guru Kelas',
    deadline: '19 Desember 2026',
    evidenceTarget: 'Daftar kelompok, hasil evaluasi mengaji',
    status: 'kuning',
  },
  {
    id: 'ap-tkq-2',
    institutionId: 'TKQ',
    program: 'Penataan Portofolio Murid',
    steps:
      'Mengumpulkan hasil karya, foto kegiatan, dan laporan perkembangan anak per kelas secara sistematis.',
    pic: 'Guru Kelas & Kepala Lembaga',
    deadline: '22 Desember 2026',
    evidenceTarget: 'Map portofolio per kelas',
    status: 'kuning',
  },
  {
    id: 'ap-tkq-3',
    institutionId: 'TKQ',
    program: 'Pembuatan Video Profil & Promosi',
    steps: 'Membuat video profil lembaga, testimoni wali santri, dan brosur SPMB terbaru.',
    pic: 'Kepala Lembaga & Tim Promosi',
    deadline: '31 Desember 2026',
    evidenceTarget: 'Video profil, brosur SPMB',
    status: 'kuning',
  },
  {
    id: 'ap-tkq-4',
    institutionId: 'TKQ',
    program: 'Penataan Administrasi & SOP',
    steps: 'Memperbarui SOP, buku administrasi, dan arsip lembaga agar lebih tertib.',
    pic: 'Kepala Lembaga',
    deadline: '15 Januari 2027',
    evidenceTarget: 'Dokumen SOP & administrasi terbaru',
    status: 'kuning',
  },
  {
    id: 'ap-tkq-5',
    institutionId: 'TKQ',
    program: 'Penyebaran Informasi SPMB TA 2027/2028',
    steps:
      'Menyebarkan brosur, banner, dan informasi SPMB ke lingkungan, media sosial, dan pengajian.',
    pic: 'Tim Promosi',
    deadline: '31 Januari 2027',
    evidenceTarget: 'Foto penyebaran, jumlah pendaftar',
    status: 'kuning',
  },
  {
    id: 'ap-sdit-1',
    institutionId: 'SDIT',
    program: 'Penuntasan Sosialisasi Tupoksi Guru & Koordinator',
    steps: 'Rapat internal sosialisasi uraian tugas tertulis bagi seluruh guru dan koordinator SDIT.',
    pic: 'Kepala SDIT',
    deadline: '12 Des 2026',
    evidenceTarget: 'Daftar hadir & berkas uraian tugas ditandatangani.',
    status: 'merah',
  },
  {
    id: 'ap-sdit-2',
    institutionId: 'SDIT',
    program: 'Penguatan Menulis, Pemahaman Bacaan & Kemandirian',
    steps: 'Pemetaan kemampuan individu siswa serta penerapan pembiasaan kemandirian perlengkapan sekolah.',
    pic: 'Koord. Kurikulum & Wali Kelas',
    deadline: '20 Des 2026',
    evidenceTarget: 'Hasil asesmen pemetaan literasi/numerasi & catatan perkembangan.',
    status: 'kuning',
  },
  {
    id: 'ap-sdit-3',
    institutionId: 'SDIT',
    program: 'Kompilasi Portofolio Program Unggulan (Tahfizh, IT, Bilingual)',
    steps: 'Mengarsipkan bukti karya murid, dokumentasi tahfizh, dan realisasi program IT/coding & bilingual untuk bahan SPMB.',
    pic: 'Wali Kelas & Guru Mapel Unggulan',
    deadline: '24 Des 2026',
    evidenceTarget: 'Folder portofolio siswa & profil keunggulan SDIT.',
    status: 'kuning',
  },
  {
    id: 'ap-mdtu-1',
    institutionId: 'MDTU',
    program: 'Penataan Ulang Kelompok & Jadwal Ummi, Tahfizh, Diniyah',
    steps: 'Memetakan kemampuan baca Al-Qur’an santri, menyusun kelompok baru yang jelas, dan jadwal belajar sore.',
    pic: 'Koord. Ummi/Tahfizh MDTU',
    deadline: '16 Des 2026',
    evidenceTarget: 'SK pembagian kelompok belajar & poster jadwal mingguan.',
    status: 'merah',
  },
  {
    id: 'ap-mdtu-2',
    institutionId: 'MDTU',
    program: 'Penertiban Pengajuan Dana & SPJ Perdana MDTU',
    steps: 'Rekonsiliasi penggunaan dana bersama bendahara, pengumpulan nota/nota pengganti, dan penerapan form pengajuan dana.',
    pic: 'Bendahara & Kepala MDTU',
    deadline: '14 Des 2026',
    evidenceTarget: 'Berkas SPJ MDTU diterima bendahara yayasan.',
    status: 'merah',
  },
  {
    id: 'ap-mdtu-3',
    institutionId: 'MDTU',
    program: 'Pemetaan SDM & Laporan Tertulis RAKOR ke Yayasan',
    steps: 'Menyusun pemetaan SDM pengajar, uraian tugas koordinator, dan laporan tertulis Bagian I–VI.',
    pic: 'Kepala MDTU',
    deadline: '14 Des 2026',
    evidenceTarget: 'Dokumen pemetaan SDM & Laporan Bagian I–VI.',
    status: 'kuning',
  },
];

const INITIAL_SUPPORT_REQUESTS: SupportRequestItem[] = [
  {
    id: 'sr-tkq-1',
    institutionId: 'TKQ',
    issue: 'Sebagian santri masih perlu pendampingan individual saat mengaji Ummi',
    impact: 'Perkembangan mengaji santri belum merata.',
    proposedSolution: 'Pembagian kelompok kecil dan pendampingan khusus',
    foundationSupport: 'Penambahan guru pendamping / pelatihan guru Ummi',
    resolved: false,
  },
  {
    id: 'sr-tkq-2',
    institutionId: 'TKQ',
    issue: 'Sarana pembelajaran seperti layar IFP masih terbatas',
    impact: 'Penggunaan media harus bergantian dan kurang maksimal.',
    proposedSolution: 'Penjadwalan penggunaan IFP secara bergiliran.',
    foundationSupport: 'Pengadaan tambahan sarana media pembelajaran',
    resolved: false,
  },
  {
    id: 'sr-tkq-3',
    institutionId: 'TKQ',
    issue: 'Materi promosi SPMB belum maksimal tersebar',
    impact: 'Masyarakat belum banyak mengetahui keunggulan lembaga',
    proposedSolution: 'Promosi melalui media sosial, brosur, dan kunjungan posyandu.',
    foundationSupport: 'Dukungan dana dan persetujuan untuk pembuatan materi promosi',
    resolved: false,
  },
  {
    id: 'sr-3',
    institutionId: 'MDTU',
    issue: 'Belum adanya alur SPJ dan pemetaan SDM tertulis yang jelas di MDTU.',
    impact: 'Pertanggungjawaban keuangan dan pembagian kelas Ummi/tahfizh/diniyah belum terpantau optimal.',
    proposedSolution: 'Audit administrasi internal bersama bendahara yayasan dan penetapan kelompok belajar sebelum semester genap.',
    foundationSupport: 'Pendampingan langsung Bendahara Yayasan dan supervisi Ketua Yayasan pada penelaahan 15–17 Des.',
    resolved: false,
  },
];

const INITIAL_STAGES: MonitoringStage[] = [
  {
    id: 'stage-1',
    stepNumber: 1,
    dateLabel: '5 Des 2026',
    title: 'RAKOR Bulanan Dilaksanakan',
    description: 'Kepala lembaga memimpin rapat secara mandiri, mengevaluasi notulen 7 November, dan menyepakati tindak lanjut beserta PIC.',
    completed: true,
    deliverables: [
      { id: 'd-1-1', label: 'Penyampaian arahan tertulis Ketua Yayasan kepada seluruh pegawai', done: true },
      { id: 'd-1-2', label: 'Evaluasi keputusan RAKOR 7 November per lembaga', done: true },
      { id: 'd-1-3', label: 'Penetapan PIC, target, dan tenggat waktu rencana aksi', done: true },
    ],
  },
  {
    id: 'stage-2',
    stepNumber: 2,
    dateLabel: '14 Des 2026',
    title: 'Laporan Tertulis Diterima',
    description: 'TKQ, SDIT, dan MDTU menyerahkan satu laporan tertulis tersendiri (Bagian I–VI) kepada Ketua Yayasan.',
    completed: false,
    deliverables: [
      { id: 'd-2-1', label: 'Laporan tertulis KB-TKQ Rumah Qur’an Temi diterima', done: false },
      { id: 'd-2-2', label: 'Laporan tertulis SDIT H. Maksudi Temi diterima', done: false },
      { id: 'd-2-3', label: 'Laporan tertulis MDTU Qur’ani Temi diterima', done: false },
    ],
  },
  {
    id: 'stage-3',
    stepNumber: 3,
    dateLabel: '15–17 Des 2026',
    title: 'Penelaahan Ketua Yayasan',
    description: 'Ketua Yayasan memeriksa kesesuaian hasil rapat, target, PIC, tenggat, rekap tunggakan SPP (15 Des), dan bukti pelaksanaan.',
    completed: false,
    deliverables: [
      { id: 'd-3-1', label: 'Verifikasi rekap tunggakan SPP seluruh lembaga (batas 15 Des)', done: false },
      { id: 'd-3-2', label: 'Penelaahan kesesuaian rencana aksi dan dukungan yayasan', done: false },
      { id: 'd-3-3', label: 'Catatan umpan balik untuk masing-masing kepala lembaga', done: false },
    ],
  },
  {
    id: 'stage-4',
    stepNumber: 4,
    dateLabel: 'Mingguan',
    title: 'Monitoring Mingguan',
    description: 'Kepala lembaga menyampaikan progres pekerjaan, kendala lapangan, dan kebutuhan dukungan secara berkala.',
    completed: false,
    deliverables: [
      { id: 'd-4-1', label: 'Laporan progres pekan ke-3 Desember (persiapan rapor 24 Des)', done: false },
      { id: 'd-4-2', label: 'Laporan perbaikan fasilitas saat libur semester (gerbang & tangga)', done: false },
    ],
  },
  {
    id: 'stage-5',
    stepNumber: 5,
    dateLabel: '4–8 Jan 2027',
    title: 'Evaluasi & Persiapan TA 2027/2028',
    description: 'Pertemuan evaluasi hasil tindak lanjut, tindakan korektif pekerjaan tertunda, serta persiapan semester genap & SPMB TA 2027/2028.',
    completed: false,
    deliverables: [
      { id: 'd-5-1', label: 'Pemeriksaan pekerjaan selesai vs tertunda & tindakan korektif', done: false },
      { id: 'd-5-2', label: 'Finalisasi bahan promosi & portofolio awal SPMB TA 2027/2028', done: false },
    ],
  },
];

export const INITIAL_MONITORING_STATE: MonitoringState = {
  cells: cellsMap,
  institutions: INSTITUTIONS,
  actionPlans: INITIAL_ACTION_PLANS,
  supportRequests: INITIAL_SUPPORT_REQUESTS,
  additionalNotes: [
    {
      id: 'an-tkq-1',
      institutionId: 'TKQ',
      title: 'Bagian I Asli TKQ: Evaluasi Lengkap 9 Tugas RAKOR November',
      content:
        '1. Sosialisasi dan pelaksanaan tupoksi — Sudah (Sudah grup)\n' +
        '2. Pemetaan SDM dan pembagian tugas — Selesai (Sudah ada koordinator)\n' +
        '3. Kedisiplinan dan kehadiran pegawai — Selesai (Finger print)\n' +
        '4. Ketertiban SPJ dan pengajuan dana — Selesai (Di Bendahara)\n' +
        '5. Dokumentasi kegiatan — Selesai (Di WA Grup)\n' +
        '6. Poster jadwal pembelajaran mingguan — Selesai (Di WA Grup)\n' +
        '7. Pemeriksaan administrasi pembayaran murid — Proses (Di Bendahara)\n' +
        '8. Perbaikan mutu pembelajaran — Proses (Evaluasi Mingguan)\n' +
        '9. Tindak lanjut kebutuhan fasilitas — Belum Dilaksanakan (Masih banyak fasilitas yang rusak)',
      updatedAt: '09 Des 2026',
    },
    {
      id: 'an-tkq-2',
      institutionId: 'TKQ',
      title: 'Bagian III Asli TKQ: Evaluasi 7 Aspek Persiapan SPMB TA 2027/2028',
      content:
        '1. Mutu pembelajaran\n   • Kondisi Saat Ini: Pembelajaran Ummi dan calistung berjalan baik, guru aktif menggunakan media pembelajaran yang kreatif\n   • Tindak Lanjut: Mempertahankan metode Ummi, menambah variasi media, dan melakukan supervisi rutin\n' +
        '2. Kedisiplinan guru dan pegawai\n   • Kondisi Saat Ini: Guru hadir tepat waktu dan melaksanakan tugas sesuai jadwal\n   • Tindak Lanjut: Mempertahankan budaya disiplin melalui absensi, briefing pagi, dan evaluasi bulanan\n' +
        '3. Kebersihan dan keamanan lingkungan\n   • Kondisi Saat Ini: Lingkungan sekolah bersih, rapi, dan aman untuk anak\n   • Tindak Lanjut: Meningkatkan jadwal piket kebersihan dan pengecekan keamanan sarana secara berkala\n' +
        '4. Pelayanan dan komunikasi orang tua\n   • Kondisi Saat Ini: Komunikasi dengan orang tua berjalan baik melalui grup wali santri dan pertemuan rutin\n   • Tindak Lanjut: Meningkatkan layanan informasi SPMB dan membuat grup khusus calon wali santri baru\n' +
        "5. Program unggulan lembaga\n   • Kondisi Saat Ini: Program unggulan seperti Tahfidz, Market Day, dan pembiasaan akhlak Qur'ani berjalan dan diminati orang tua\n   • Tindak Lanjut: Menjadikan program unggulan sebagai daya tarik utama promosi SPMB melalui dokumentasi dan testimoni\n" +
        '6. Dokumentasi dan portofolio murid\n   • Kondisi Saat Ini: Dokumentasi kegiatan dan hasil karya anak sudah dikumpulkan, namun belum tertata secara menyeluruh\n   • Tindak Lanjut: Menata portofolio murid per kelas secara sistematis sebagai bahan promosi dan evaluasi\n' +
        '7. Informasi dan materi promosi\n   • Kondisi Saat Ini: Brosur, banner, biaya pendaftaran, dan informasi SPMB belum dibuat.\n   • Tindak Lanjut: Segera membuat karena sudah banyak yang menanyakan biaya Pendaftaran.',
      updatedAt: '09 Des 2026',
    },
    {
      id: 'an-tkq-3',
      institutionId: 'TKQ',
      title: 'Bagian III Asli TKQ: Bukti Keunggulan Tersedia & yang Masih Harus Disiapkan',
      content:
        'Bukti Keunggulan yang Sudah Tersedia:\n' +
        '1. Dokumentasi kegiatan pembelajaran Ummi, Tahfidz, dan Market Day berupa foto dan video yang sudah tersimpan dan dapat ditampilkan sebagai bukti kegiatan lembaga.\n' +
        '2. Hasil karya anak, portofolio, dan laporan perkembangan santri, serta testimoni positif dari wali santri tentang perkembangan mengaji dan akhlak anak.\n\n' +
        'Bukti yang Masih Harus Disiapkan:\n' +
        '1. Video profil lembaga dan testimoni wali santri yang dikemas secara menarik untuk bahan promosi SPMB TA 2027/2028.\n' +
        '2. Portofolio murid yang tertata rapi per kelas, serta brosur dan materi promosi terbaru yang menampilkan keunggulan dan program unggulan lembaga.',
      updatedAt: '09 Des 2026',
    },
    {
      id: 'an-tkq-4',
      institutionId: 'TKQ',
      title: 'Catatan Mendesak dari Laporan TKQ (Fasilitas & Biaya Pendaftaran)',
      content:
        '• Kebutuhan Fasilitas (Bagian I No. 9): Berstatus Belum Dilaksanakan dengan catatan masih banyak fasilitas yang rusak — perlu pendataan kerusakan dan jadwal perbaikan/pengajuan sarana.\n' +
        '• Layanan Calon Wali Santri Baru (Bagian III No. 4 & 7): Sudah banyak masyarakat menanyakan biaya pendaftaran; diperlukan penetapan rincian biaya SPMB, brosur/banner, dan grup khusus calon wali santri baru.',
      updatedAt: '09 Des 2026',
    },
  ],
  stages: INITIAL_STAGES,
  weeklyUpdates: [
    {
      id: 'wu-1',
      date: '09 Des 2026',
      institutionId: 'TKQ',
      author: 'Sri Anjani, S.Pd. (Kepala Sekolah TKQ)',
      progress:
        'RAKOR internal dilaksanakan 08 Desember 2026 (hadir 6 orang). Laporan Bagian I–VI diserahkan 09 Desember 2026. Tupoksi, SDM, kedisiplinan finger print, SPJ, dokumentasi kegiatan, dan poster jadwal mingguan sudah selesai.',
      blocker:
        'Tindak lanjut fasilitas rusak belum dilaksanakan, pemeriksaan administrasi pembayaran murid masih berproses, serta brosur/biaya pendaftaran SPMB belum dibuat.',
    },
    {
      id: 'wu-2',
      date: '5 Des 2026',
      institutionId: 'SDIT',
      author: 'Kepala SDIT',
      progress: 'SPJ tertib dan pemeriksaan silang SPP bersama wali kelas berjalan. Pemetaan kemampuan literasi & numerasi mulai dikompilasi.',
      blocker: 'Sosialisasi tertulis tupoksi seluruh guru dan koordinator perlu segera dituntaskan.',
    },
    {
      id: 'wu-3',
      date: '5 Des 2026',
      institutionId: 'MDTU',
      author: 'Kepala MDTU',
      progress: 'Mengidentifikasi kebutuhan penataan ulang kelompok Ummi, tahfizh, dan diniyah serta daftar santri pendampingan khusus.',
      blocker: 'Belum memiliki arsip pengajuan SPJ dan pemetaan SDM tertulis yang rapi.',
    },
  ],
};

export const STORAGE_KEY = 'yalesen_rakor_monitoring_v1';
