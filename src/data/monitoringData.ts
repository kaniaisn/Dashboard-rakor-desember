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
    fullName: "MDTU Qur'an Temi",
    focusSpmb:
      "Pembelajaran Al-Qur'an Metode Ummi, Program Tahfiz & Pembiasaan Ibadah, Pembelajaran Diniyah (Bahasa Arab, khot, akhlak), serta penguatan dokumentasi & promosi santri.",
    headName: "Mar'atus Solikha",
    rakorAttendance: '7 Orang (RAKOR 11 Desember 2026)',
    reportDate: '11 Desember 2026',
    strengths: [
      "Memiliki program pembelajaran Al-Qur'an dengan menggunakan Metode Ummi sebagai metode pembelajaran utama.",
      "Memiliki kegiatan pembelajaran yang berfokus pada peningkatan kemampuan membaca dan menghafal Al-Qur'an santri.",
      'Memiliki pembelajaran keagamaan yang membantu membentuk karakter, kedisiplinan, dan pemahaman agama santri.',
    ],
    challenges: [
      'Masih terdapat tantangan yang dihadapi guru dalam menerapkan Metode Ummi, terutama dalam menghadapi perbedaan kemampuan belajar santri.',
      'Perlu meningkatkan konsistensi dalam memantau dan mengevaluasi perkembangan hafalan santri.',
      'Pengelolaan waktu dan pelaksanaan pembelajaran perlu dioptimalkan agar seluruh materi dapat tersampaikan dengan baik.',
    ],
    priorities: [
      'Meningkatkan kompetensi guru melalui evaluasi dan penguatan pemahaman terhadap penerapan Metode Ummi.',
      "Mengoptimalkan pendampingan serta pemantauan perkembangan hafalan dan kemampuan membaca Al-Qur'an santri.",
      'Memperbaiki pengelolaan pembelajaran melalui penyusunan jadwal, evaluasi rutin, dan koordinasi antarguru.',
    ],
    advantagesForSpmb: [
      "Pembelajaran Al-Qur'an Metode Ummi, sebagai program unggulan untuk meningkatkan kemampuan membaca Al-Qur'an santri secara baik dan benar.",
      "Program Tahfiz dan Pembiasaan Ibadah, untuk membangun kecintaan santri terhadap Al-Qur'an serta membentuk kebiasaan beribadah sejak dini.",
      'Pembelajaran Diniyah, untuk memberikan pemahaman dasar keislaman, pembentukan akhlak, serta pengembangan kemampuan Bahasa Arab.',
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
    status: 'hijau',
    summary:
      'Sosialisasi dan pelaksanaan tupoksi berstatus Selesai (pembagian tugas dan tanggung jawab telah disampaikan kepada seluruh pegawai). Pemetaan SDM dan pembagian tugas berstatus Selesai.',
    actionRequired:
      'Menjaga konsistensi pelaksanaan tugas serta meningkatkan koordinasi antarguru sesuai pemetaan SDM.',
    pic: "Mar'atus Solikha (Kepala Sekolah MDTU)",
    deadline: '11 Des 2026',
    evidence: 'Data SDM dan pembagian tugas pegawai telah disusun & disampaikan ke seluruh pegawai.',
    lastUpdated: '11 Des 2026',
    reviewerNote: 'Laporan Bagian I poin 1–2 telah terpenuhi (Selesai).',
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
    summary:
      'Kedisiplinan & kehadiran pegawai tercatat Selesai (rekapitulasi kehadiran tersedia), namun Bagian III mencatat kedisiplinan dan konsistensi pelaksanaan tugas guru perlu terus ditingkatkan.',
    actionRequired:
      'Meningkatkan kedisiplinan, tanggung jawab, pengelolaan waktu pembelajaran, dan koordinasi antarguru melalui evaluasi berkala.',
    pic: "Mar'atus Solikha (Kepala Sekolah MDTU)",
    deadline: 'Rutin Bulanan',
    evidence: 'Rekapitulasi kehadiran dan kedisiplinan pegawai serta notulen rapat evaluasi guru.',
    lastUpdated: '11 Des 2026',
    reviewerNote:
      'Absensi sudah terekap (Selesai), namun pengawalan konsistensi pelaksanaan tugas harian tetap menjadi perhatian.',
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
    status: 'kuning',
    summary:
      'Ketertiban SPJ dan pengajuan dana berstatus Selesai (dokumen SPI dan administrasi pengajuan dana tersedia), sedangkan pemeriksaan administrasi pembayaran murid masih berstatus Proses.',
    actionRequired:
      'Menuntaskan rekapitulasi dan pemeriksaan data pembayaran murid serta memperbarui data santri, absensi, dan arsip administrasi setiap bulan.',
    pic: 'Staf Administrasi & Kepala MDTU',
    deadline: 'Rutin Bulanan',
    evidence: 'Dokumen SPI/SPJ, administrasi pengajuan dana, serta rekap pemeriksaan pembayaran murid.',
    lastUpdated: '11 Des 2026',
    reviewerNote:
      'Administrasi pengajuan dana sudah selesai; kawal penuntasan pemeriksaan pembayaran murid dan pembaruan data santri.',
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
    status: 'kuning',
    summary:
      'Perbaikan mutu pembelajaran berstatus Proses (evaluasi KBM Metode Ummi, tahfiz, dan diniyah). Guru masih menghadapi perbedaan kemampuan santri & konsistensi pantauan hafalan, sedangkan tindak lanjut kebutuhan fasilitas (AC, meja/pintu, kamar mandi lantai atas) Belum dilaksanakan.',
    actionRequired:
      'Menguatkan kompetensi guru Metode Ummi, menertibkan setoran/murojaah mingguan dengan buku perkembangan hafalan, serta mengajukan perbaikan fasilitas AC, meja/pintu, dan kamar mandi lantai atas ke yayasan.',
    pic: 'Kepala MDTU, Koord. Tahfidz & Guru',
    deadline: 'Setiap pekan / semester',
    evidence:
      'Buku perkembangan hafalan santri, dokumentasi rapat pembinaan guru, & daftar kebutuhan fasilitas.',
    lastUpdated: '11 Des 2026',
    reviewerNote:
      'Perhatian khusus pada Bagian I poin 9: tindak lanjut kebutuhan fasilitas Belum dilaksanakan (AC terkendala, meja/pintu rusak, kamar mandi atas tersumbat).',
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
    status: 'kuning',
    summary:
      'Dokumentasi kegiatan MDTU (Ummi, tahfiz, Bahasa Arab, khot, praktik ibadah) berstatus Selesai, namun poster jadwal pembelajaran mingguan masih Proses dan portofolio/rekap perkembangan santri masih perlu ditata rapi.',
    actionRequired:
      'Menyelesaikan poster jadwal pembelajaran mingguan serta merapikan foto/video kegiatan, hasil belajar, dan rekap perkembangan hafalan santri.',
    pic: 'Kepala MDTU & Guru',
    deadline: 'Rutin Bulanan',
    evidence:
      'Arsip foto/video kegiatan MDTU, draf poster jadwal pembelajaran, & buku perkembangan hafalan santri.',
    lastUpdated: '11 Des 2026',
    reviewerNote:
      'Dokumentasi kegiatan sudah ada; lanjutkan penataan portofolio santri & penyelesaian poster jadwal mingguan.',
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
    summary:
      "3 keunggulan SPMB (Metode Ummi, Program Tahfiz & Pembiasaan Ibadah, Pembelajaran Diniyah) beserta dokumentasinya sudah tersedia, namun brosur, profil lembaga, media promosi, & rekap hasil belajar santri masih harus disiapkan.",
    actionRequired:
      'Merapikan dokumentasi foto/video, menyiapkan rekap perkembangan hafalan & hasil belajar santri, serta membuat brosur, profil lembaga, dan media sosial promosi SPMB.',
    pic: 'Kepala MDTU & Staf Administrasi',
    deadline: 'Rutin Bulanan',
    evidence:
      'Dokumentasi Ummi/tahfiz/diniyah tersedia; brosur, profil lembaga, & rekap capaian santri dalam persiapan.',
    lastUpdated: '11 Des 2026',
    reviewerNote:
      'Materi informasi program MDTU perlu diperluas ke masyarakat agar keunggulan lembaga semakin dikenal.',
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
    status: 'hijau',
    summary:
      "Bagian IV tersusun lengkap dalam 5 program aksi (Peningkatan Kualitas Pembelajaran, Peningkatan Kualitas Hafalan Al-Qur'an, Peningkatan Kompetensi Guru, Pengelolaan Administrasi Santri, & Pengembangan Sarana Prasarana) dengan PIC dan tenggat berkala.",
    actionRequired:
      'Melaksanakan dan memantau 5 program aksi secara rutin (mingguan, bulanan, dan per semester) beserta bukti pelaksanaannya.',
    pic: "Mar'atus Solikha (Kepala Sekolah MDTU)",
    deadline: 'Mingguan / Bulanan / Semester',
    evidence:
      'Matriks Rencana Aksi Bagian IV lengkap dengan PIC (Kepala MDTU, Koord. Tahfidz, Staf Adm, Guru) & indikator bukti.',
    lastUpdated: '11 Des 2026',
    reviewerNote:
      'Seluruh program tindak lanjut Bagian IV telah terpetakan jelas sesuai ritme pekanan, bulanan, dan semesteran.',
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
    status: 'hijau',
    summary:
      "Laporan Tindak Lanjut RAKOR Bulanan Periode Desember 2026 (Bagian I–VI) telah disusun mandiri oleh Kepala Sekolah MDTU Qur'an Temi (Mar'atus Solikha) sesuai RAKOR tanggal 11 Desember 2026.",
    actionRequired:
      'Menindaklanjuti penelaahan Ketua Yayasan (15–17 Des) serta melaporkan progres poin Proses dan Belum dilaksanakan (fasilitas).',
    pic: "Mar'atus Solikha (Kepala Sekolah MDTU)",
    deadline: '14 Des 2026',
    evidence:
      "Dokumen Laporan Tindak Lanjut RAKOR Bulanan MDTU Qur'an Temi (Bagian I–VI) bertanda tangan Mar'atus Solikha.",
    lastUpdated: '11 Des 2026',
    reviewerNote:
      'Laporan diterima lebih awal dari batas waktu 14 Desember 2026 dan memuat Bagian I–VI secara lengkap.',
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
    program: 'Peningkatan Kualitas Pembelajaran',
    steps: 'Menyusun dan mengevaluasi jadwal serta materi pembelajaran santri.',
    pic: 'Kepala MDTU dan Guru',
    deadline: 'Setiap semester',
    evidenceTarget: 'Jadwal dan perangkat pembelajaran tersedia',
    status: 'kuning',
  },
  {
    id: 'ap-mdtu-2',
    institutionId: 'MDTU',
    program: "Peningkatan Kualitas Hafalan Al-Qur'an",
    steps: 'Melaksanakan setoran hafalan, murojaah, dan evaluasi perkembangan hafalan santri.',
    pic: 'Koordinator Tahfidz dan Guru',
    deadline: 'Setiap pekan',
    evidenceTarget: 'Buku perkembangan hafalan santri',
    status: 'kuning',
  },
  {
    id: 'ap-mdtu-3',
    institutionId: 'MDTU',
    program: 'Peningkatan Kompetensi Guru',
    steps: 'Mengadakan rapat evaluasi dan pembinaan guru secara berkala.',
    pic: 'Kepala MDTU',
    deadline: 'Setiap bulan',
    evidenceTarget: 'Dokumentasi rapat dan hasil evaluasi',
    status: 'kuning',
  },
  {
    id: 'ap-mdtu-4',
    institutionId: 'MDTU',
    program: 'Pengelolaan Administrasi Santri',
    steps: 'Memperbarui data santri, absensi, dan informasi pendaftaran santri baru.',
    pic: 'Staf Administrasi',
    deadline: 'Setiap bulan',
    evidenceTarget: 'Data santri dan arsip administrasi.',
    status: 'kuning',
  },
  {
    id: 'ap-mdtu-5',
    institutionId: 'MDTU',
    program: 'Pengembangan Sarana dan Prasarana',
    steps: 'Mengidentifikasi kebutuhan fasilitas pembelajaran dan mengajukan dukungan kepada yayasan.',
    pic: 'Kepala MDTU dan Pengurus',
    deadline: 'Setiap semester',
    evidenceTarget: 'Daftar kebutuhan dan dokumentasi fasilitas.',
    status: 'merah',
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
    id: 'sr-mdtu-1',
    institutionId: 'MDTU',
    issue: 'AC mengalami kendala dan perlu diperbaiki.',
    impact: 'Ruang belajar menjadi kurang nyaman, terutama saat cuaca panas.',
    proposedSolution: 'Melakukan pemeriksaan dan perbaikan AC.',
    foundationSupport: 'Memfasilitasi biaya servis atau penggantian AC apabila diperlukan.',
    resolved: false,
  },
  {
    id: 'sr-mdtu-2',
    institutionId: 'MDTU',
    issue: 'Meja dan pintu membutuhkan perbaikan atau pembaruan.',
    impact: 'Mengganggu kenyamanan dan kelancaran kegiatan pembelajaran.',
    proposedSolution: 'Memperbaiki meja dan pintu yang rusak serta mengganti bagian yang sudah tidak layak.',
    foundationSupport: 'Menyediakan anggaran untuk perbaikan atau pengadaan perlengkapan.',
    resolved: false,
  },
  {
    id: 'sr-mdtu-3',
    institutionId: 'MDTU',
    issue: 'Kamar mandi lantai atas mengalami penyumbatan karena jarang digunakan.',
    impact: 'Fasilitas sanitasi kurang berfungsi dan tidak dapat digunakan secara optimal.',
    proposedSolution: 'Melakukan pembersihan saluran dan pemeriksaan instalasi air.',
    foundationSupport: 'Membantu menyediakan tenaga teknis dan biaya perbaikan saluran kamar mandi.',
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
      { id: 'd-2-3', label: "Laporan tertulis MDTU Qur'an Temi diterima", done: false },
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
    {
      id: 'an-mdtu-1',
      institutionId: 'MDTU',
      title: 'Bagian I Asli MDTU: Evaluasi Lengkap 9 Tugas RAKOR November',
      content:
        '1. Sosialisasi dan pelaksanaan tupoksi — Selesai (Pembagian tugas dan tanggung jawab telah disampaikan kepada seluruh pegawai.)\n' +
        '2. Pemetaan SDM dan pembagian tugas — Selesai (Data SDM dan pembagian tugas pegawai telah disusun)\n' +
        '3. Kedisiplinan dan kehadiran pegawai — Selesai (Rekapitulasi kehadiran dan kedisiplinan pegawai.)\n' +
        '4. Ketertiban SPJ dan pengajuan dana — Selesai (Dokumen SPI dan administrasi pengajuan dana.)\n' +
        '5. Dokumentasi kegiatan — Selesai (Foto dan arsip dokumentasi kegiatan MDTU)\n' +
        '6. Poster jadwal pembelajaran mingguan — Proses (Poster jadwal pembelajaran sedang disusun.)\n' +
        '7. Pemeriksaan administrasi pembayaran murid — Proses (Rekapitulasi dan pemeriksaan data pembayaran murid.)\n' +
        '8. Perbaikan mutu pembelajaran — Proses (Evaluasi kegiatan belajar mengajar dan pembelajaran santri.)\n' +
        '9. Tindak lanjut kebutuhan fasilitas — Belum dilaksanakan (Daftar kebutuhan fasilitas yang belum terpenuhi.)',
      updatedAt: '11 Des 2026',
    },
    {
      id: 'an-mdtu-2',
      institutionId: 'MDTU',
      title: 'Bagian III Asli MDTU: Evaluasi 7 Aspek Persiapan SPMB TA 2027/2028',
      content:
        '1. Mutu pembelajaran\n   • Kondisi Saat Ini: Pembelajaran sudah menggunakan Metode Ummi dan dilengkapi dengan kegiatan hafalan serta pembelajaran diniyah.\n   • Tindak Lanjut: Meningkatkan kualitas pembelajaran dan melakukan evaluasi perkembangan belajar santri secara berkala.\n' +
        '2. Kedisiplinan guru dan pegawai\n   • Kondisi Saat Ini: Kegiatan pembelajaran sudah berjalan, tetapi kedisiplinan dan konsistensi pelaksanaan tugas perlu terus ditingkatkan.\n   • Tindak Lanjut: Meningkatkan kedisiplinan, tanggung jawab, dan koordinasi antarguru\n' +
        '3. Kebersihan dan keamanan lingkungan\n   • Kondisi Saat Ini: Lingkungan belajar perlu dijaga agar tetap bersih, rapi, nyaman, dan aman bagi santri.\n   • Tindak Lanjut: Membuat jadwal kebersihan serta meningkatkan pengawasan lingkungan belajar.\n' +
        '4. Pelayanan dan komunikasi orang tua\n   • Kondisi Saat Ini: Komunikasi dengan orang tua diperlukan untuk memantau perkembangan belajar dan hafalan santri.\n   • Tindak Lanjut: Meningkatkan komunikasi dan memberikan informasi perkembangan santri secara berkala.\n' +
        "5. Program unggulan lembaga\n   • Kondisi Saat Ini: Memiliki program pembelajaran Al-Qur'an dengan Metode Ummi, hafalan, dan pembelajaran diniyah.\n   • Tindak Lanjut: Memperkuat program unggulan dan meningkatkan kualitas pelaksanaannya.\n" +
        '6. Dokumentasi dan portofolio murid\n   • Kondisi Saat Ini: Dokumentasi kegiatan dan perkembangan santri masih perlu ditata dan dilengkapi.\n   • Tindak Lanjut: Mengumpulkan dokumentasi kegiatan, hasil belajar, serta perkembangan hafalan santri.\n' +
        '7. Informasi dan materi promosi\n   • Kondisi Saat Ini: Informasi mengenai kegiatan dan program lembaga perlu disampaikan secara lebih luas kepada masyarakat.\n   • Tindak Lanjut: Membuat media promosi melalui brosur, media sosial, dan informasi pendaftaran yang menarik.',
      updatedAt: '11 Des 2026',
    },
    {
      id: 'an-mdtu-3',
      institutionId: 'MDTU',
      title: 'Bagian III Asli MDTU: Bukti Keunggulan Tersedia & yang Masih Harus Disiapkan',
      content:
        'Bukti Keunggulan yang Sudah Tersedia:\n' +
        "1. Dokumentasi kegiatan pembelajaran Al-Qur'an menggunakan Metode Ummi.\n" +
        "2. Dokumentasi kegiatan hafalan Al-Qur'an dan pembelajaran tahfiz santri.\n" +
        '3. Dokumentasi kegiatan pembelajaran diniyah, seperti Bahasa Arab, khot, dan praktik ibadah.\n\n' +
        'Bukti yang Masih Harus Disiapkan:\n' +
        '1. Foto dan video kegiatan pembelajaran serta aktivitas santri yang tersusun secara rapi.\n' +
        '2. Rekap perkembangan hafalan dan hasil belajar santri sebagai bukti pencapaian pembelajaran.\n' +
        '3. Brosur, profil lembaga, dan media promosi yang memuat program unggulan serta informasi pendaftaran santri baru.',
      updatedAt: '11 Des 2026',
    },
    {
      id: 'an-mdtu-4',
      institutionId: 'MDTU',
      title: 'Catatan Mendesak dari Laporan MDTU (Fasilitas & Pemantauan Harian)',
      content:
        '• Kebutuhan Fasilitas (Bagian I No. 9 & Bagian V): Berstatus Belum dilaksanakan dengan tiga kendala mendesak — AC bermasalah (ruang panas), meja & pintu rusak/perlu pembaruan, serta kamar mandi lantai atas tersumbat karena jarang digunakan.\n' +
        '• Mutu & Kedisiplinan (Bagian II & III): Perlu pendampingan konsisten guru dalam penerapan Metode Ummi bagi perbedaan kemampuan santri, pemantauan buku hafalan mingguan, serta jadwal kebersihan dan pengawasan lingkungan belajar.',
      updatedAt: '11 Des 2026',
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
      date: '11 Des 2026',
      institutionId: 'MDTU',
      author: "Mar'atus Solikha (Kepala Sekolah MDTU)",
      progress:
        'RAKOR internal dilaksanakan 11 Desember 2026 (hadir 7 orang). Tupoksi, pemetaan SDM, rekapitulasi kehadiran pegawai, dokumen SPI/SPJ, dan arsip dokumentasi kegiatan MDTU sudah selesai.',
      blocker:
        'Tindak lanjut fasilitas belum dilaksanakan (AC bermasalah, meja & pintu rusak, kamar mandi lantai atas tersumbat), serta poster jadwal mingguan, pemeriksaan pembayaran murid, dan brosur/profil SPMB masih berproses.',
    },
  ],
};

export const STORAGE_KEY = 'yalesen_rakor_monitoring_v1';
