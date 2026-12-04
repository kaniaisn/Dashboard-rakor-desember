const SHARED_PROGRAMS = [
  {
    no: 1,
    program: 'Evaluasi mutu layanan',
    step: 'Mengevaluasi KBM, kedisiplinan, kebersihan, pelayanan, dan administrasi.',
    output: 'Laporan evaluasi mutu internal.',
  },
  {
    no: 2,
    program: 'Pemetaan keunggulan',
    step: 'Mengidentifikasi minimal tiga keunggulan lembaga.',
    output: 'Daftar keunggulan setiap lembaga.',
  },
  {
    no: 3,
    program: 'Pemetaan masalah',
    step: 'Mengidentifikasi tiga masalah prioritas dan solusinya.',
    output: 'Matriks masalah dan perbaikan.',
  },
  {
    no: 4,
    program: 'Pengumpulan dokumentasi',
    step: 'Mengarsipkan foto dan video kegiatan pembelajaran.',
    output: 'Folder dokumentasi lembaga.',
  },
  {
    no: 5,
    program: 'Portofolio murid',
    step: 'Melengkapi data awal, hasil asesmen, perkembangan, dan karya murid.',
    output: 'Data portofolio peserta didik.',
  },
  {
    no: 6,
    program: 'Informasi program',
    step: 'Menyusun informasi program, kurikulum, kegiatan, dan keunggulan.',
    output: 'Profil dan ringkasan program lembaga.',
  },
  {
    no: 7,
    program: 'Pelayanan orang tua',
    step: 'Mengevaluasi komunikasi, penanganan pertanyaan, dan keluhan.',
    output: 'Standar pelayanan orang tua.',
  },
  {
    no: 8,
    program: 'Persiapan promosi',
    step: 'Menyusun bahan publikasi dan kalender konten awal.',
    output: 'Rancangan materi promosi.',
  },
];

const ROLE_TASKS = [
  {
    role: 'Kepala Lembaga',
    task: 'Memimpin evaluasi, memastikan tupoksi berjalan, menetapkan PIC, mengawasi mutu, dan menyusun laporan kepada Ketua Yayasan.',
  },
  {
    role: 'Koordinator Kurikulum',
    task: 'Memastikan program pembelajaran, jadwal, perangkat ajar, target capaian, dan evaluasi berjalan.',
  },
  {
    role: 'Koordinator Kesiswaan',
    task: 'Memantau kedisiplinan, kehadiran, kemandirian, keamanan, dan perkembangan peserta didik.',
  },
  {
    role: 'Koordinator Ummi / Tahfizh',
    task: 'Memetakan kemampuan baca Al-Qur’an, capaian jilid, hafalan, pengelompokan, dan program perbaikan.',
  },
  {
    role: 'Wali Kelas',
    task: 'Memperbarui data murid, memantau perkembangan, mengelola komunikasi orang tua, dan menyiapkan portofolio.',
  },
  {
    role: 'Guru',
    task: 'Menjalankan KBM, melakukan asesmen, membina akhlak, dan mendokumentasikan hasil belajar.',
  },
  {
    role: 'Administrator',
    task: 'Menertibkan data murid, arsip, dokumen penerimaan, dan informasi administrasi.',
  },
  {
    role: 'Bendahara',
    task: 'Memeriksa pembayaran, menyiapkan rekap tunggakan, mengelola pengajuan dana, dan memeriksa SPJ.',
  },
  {
    role: 'Seluruh Pegawai',
    task: 'Menjaga kedisiplinan, kebersihan, pelayanan, dokumentasi, dan mendukung program lembaga.',
  },
];

export function GuidelinesView() {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-medium text-teal-800">
          Acuan Strategis RAKOR 5 Desember 2026
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900">
          Panduan Mutu, Budaya Kerja & Persiapan SPMB 2027/2028
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">
          Tema besar YALESEN: Membangun Kepercayaan, Menguatkan Kualitas, Menjaga Keberlanjutan —
          dengan landasan visi Bermanfaat, Profesional, dan Berkelanjutan.
        </p>
      </div>

      {/* 3 Prinsip & 3 Pertanyaan Budaya Kerja */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Tiga Prinsip Tata Kelola Mandiri
          </h2>
          <ol className="mt-3 list-decimal space-y-2.5 pl-4 text-xs leading-relaxed text-slate-700">
            <li>
              <span className="font-semibold text-slate-900">Kepemimpinan Kepala Lembaga:</span>{' '}
              Kepala lembaga harus mampu memimpin rapat evaluasi tanpa menunggu kehadiran fisik
              Ketua Yayasan.
            </li>
            <li>
              <span className="font-semibold text-slate-900">Hasil Kerja Berbukti Nyata:</span>{' '}
              Setiap pegawai harus memiliki hasil kerja dan dokumen bukti yang dapat diperlihatkan,
              bukan sekadar laporan lisan.
            </li>
            <li>
              <span className="font-semibold text-slate-900">Pemantauan Berbasis Bukti:</span>{' '}
              Ketua Yayasan memantau melalui laporan tertulis (14 Des), matriks indikator, dan bukti
              pelaksanaan dari jarak jauh.
            </li>
          </ol>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-5">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Tiga Pertanyaan Budaya Kerja YALESEN
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Dari Rapat Menjadi Aksi. Dari Aksi Menjadi Hasil.
          </p>
          <ol className="mt-3 list-decimal space-y-2.5 pl-4 text-xs leading-relaxed text-slate-700">
            <li className="font-medium text-slate-900">Apa yang sudah kita kerjakan?</li>
            <li className="font-medium text-slate-900">Apa bukti hasil pekerjaan kita?</li>
            <li className="font-medium text-slate-900">Apa yang harus kita perbaiki berikutnya?</li>
          </ol>
          <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
            Empat pilar SPMB TA 2027/2028:{' '}
            <span className="font-medium text-slate-900">
              Kepercayaan · Kualitas · Keunggulan · Sinergi
            </span>
          </div>
        </section>
      </div>

      {/* 8 Program Bersama Tiga Lembaga */}
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Program Bersama Tiga Lembaga (Persiapan SPMB 2027/2028)
          </h2>
          <p className="text-xs text-slate-500">
            Delapan langkah konkret peningkatan mutu layanan harian sebagai fondasi kepercayaan
            masyarakat
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 font-semibold text-slate-600">
                <th className="px-4 py-3 w-12 text-center">No</th>
                <th className="px-4 py-3 w-[24%]">Program</th>
                <th className="px-4 py-3 w-[44%]">Langkah Nyata</th>
                <th className="px-4 py-3 w-[26%]">Hasil yang Harus Tersedia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {SHARED_PROGRAMS.map((item) => (
                <tr key={item.no} className="hover:bg-slate-50/50">
                  <td className="px-4 py-3 text-center font-mono text-slate-500 tabular-nums">
                    {item.no}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">{item.program}</td>
                  <td className="px-4 py-3 text-slate-700">{item.step}</td>
                  <td className="px-4 py-3 font-medium text-teal-800">{item.output}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Matriks Tugas Khusus Berdasarkan Jabatan */}
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Matriks Tindak Lanjut Berdasarkan Jabatan
          </h2>
          <p className="text-xs text-slate-500">
            Pembagian fungsi kerja tindak lanjut di seluruh unsur YALESEN
          </p>
        </div>
        <div className="divide-y divide-slate-200">
          {ROLE_TASKS.map((item) => (
            <div
              key={item.role}
              className="grid grid-cols-1 gap-2 px-5 py-3 text-xs sm:grid-cols-12"
            >
              <div className="font-semibold text-slate-900 sm:col-span-3">{item.role}</div>
              <div className="text-slate-700 sm:col-span-9">{item.task}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
