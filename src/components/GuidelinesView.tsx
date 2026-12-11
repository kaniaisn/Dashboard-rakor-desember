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
    <div className="space-y-8">
      <div className="border-b border-slate-200/80 pb-6">
        <p className="text-[13px] font-medium text-teal-800">
          Acuan Pemantauan RAKOR 5 Desember 2026
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
          Panduan Mutu, Budaya Kerja & Persiapan SPMB 2027/2028
        </h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-slate-600">
          Tema besar YALESEN: Membangun Kepercayaan, Menguatkan Kualitas, Menjaga Keberlanjutan —
          dengan landasan visi Bermanfaat, Profesional, dan Berkelanjutan.
        </p>
      </div>

      {/* 3 Prinsip & 3 Pertanyaan Budaya Kerja */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-slate-200/90 bg-white p-4 sm:p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Tiga Prinsip Tata Kelola Mandiri
          </h2>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-[14.5px] leading-relaxed text-slate-700 sm:text-[14px]">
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
              Ketua Yayasan memantau melalui laporan tertulis (14 Des), ringkasan indikator, dan
              bukti pelaksanaan dari jarak jauh.
            </li>
          </ol>
        </section>

        <section className="rounded-lg border border-slate-200/90 bg-white p-4 sm:p-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Tiga Pertanyaan Budaya Kerja YALESEN
          </h2>
          <p className="mt-1 text-[13px] text-slate-500">
            Dari Rapat Menjadi Aksi. Dari Aksi Menjadi Hasil.
          </p>
          <ol className="mt-4 list-decimal space-y-3 pl-5 text-[15px] leading-relaxed text-slate-700 sm:text-[14.5px]">
            <li className="font-medium text-slate-900">Apa yang sudah kita kerjakan?</li>
            <li className="font-medium text-slate-900">Apa bukti hasil pekerjaan kita?</li>
            <li className="font-medium text-slate-900">Apa yang harus kita perbaiki berikutnya?</li>
          </ol>
          <div className="mt-5 border-t border-slate-100 pt-3.5 text-[13px] text-slate-600">
            Empat pilar SPMB TA 2027/2028:{' '}
            <span className="font-semibold text-slate-900">
              Kepercayaan · Kualitas · Keunggulan · Sinergi
            </span>
          </div>
        </section>
      </div>

      {/* 6 Agenda Arahan Ketua Yayasan (RAKOR 5 Desember 2026) */}
      <section className="rounded-lg border border-slate-200/90 bg-white p-4 sm:p-6">
        <h2 className="font-display text-base font-semibold text-slate-900">
          6 Pokok Arahan Ketua Yayasan untuk Rapat Bulanan Lembaga
        </h2>
        <p className="mt-1 text-[13px] text-slate-500">
          Fokus pembahasan yang wajib dievaluasi bersama seluruh guru dan pegawai (tidak sekadar
          banyaknya rencana, tetapi kesungguhan menghasilkan perubahan nyata)
        </p>
        <ol className="mt-4 grid grid-cols-1 gap-x-8 gap-y-3 list-decimal pl-5 text-[14.5px] leading-relaxed text-slate-700 sm:text-[14px] md:grid-cols-2">
          <li>
            Mengevaluasi seluruh keputusan dan tindak lanjut RAKOR November (selesai, masih
            berjalan, maupun belum dilaksanakan).
          </li>
          <li>
            Mengevaluasi kedisiplinan, kehadiran, pelaksanaan tupoksi, dan tanggung jawab setiap
            pegawai.
          </li>
          <li>
            Memastikan ketertiban administrasi, pengajuan dana, SPJ, serta pembayaran administrasi
            peserta didik.
          </li>
          <li>
            Mengevaluasi mutu pembelajaran, perkembangan peserta didik, pelayanan orang tua,
            kebersihan, dan keamanan lingkungan.
          </li>
          <li>
            Mengidentifikasi keunggulan dan kekurangan lembaga yang perlu diperbaiki untuk persiapan
            SPMB TA 2027/2028.
          </li>
          <li>
            Menyusun rencana aksi nyata lengkap dengan penanggung jawab, target hasil, dan batas
            waktu.
          </li>
        </ol>
      </section>

      {/* 8 Program Bersama Tiga Lembaga */}
      <section className="overflow-hidden rounded-lg border border-slate-200/90 bg-white">
        <div className="border-b border-slate-200/80 px-4 py-4 sm:px-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Program Bersama Tiga Lembaga (Persiapan SPMB 2027/2028)
          </h2>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Delapan langkah konkret peningkatan mutu layanan harian sebagai fondasi kepercayaan
            masyarakat
          </p>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="divide-y divide-slate-200/80 md:hidden">
          {SHARED_PROGRAMS.map((item) => (
            <div key={item.no} className="space-y-1.5 p-4 text-[14.5px]">
              <div className="font-semibold text-slate-900">
                <span className="mr-1.5 font-mono text-[13px] text-slate-400 tabular-nums">
                  {item.no}.
                </span>
                {item.program}
              </div>
              <p className="leading-relaxed text-slate-700">{item.step}</p>
              <p className="text-[13.5px] font-medium text-teal-800">
                Hasil: {item.output}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[700px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[13px] font-semibold text-slate-700">
                <th className="w-14 px-5 py-3.5 text-center">No</th>
                <th className="w-[24%] px-5 py-3.5">Program</th>
                <th className="w-[44%] px-5 py-3.5">Langkah Nyata</th>
                <th className="w-[26%] px-5 py-3.5">Hasil yang Harus Tersedia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {SHARED_PROGRAMS.map((item) => (
                <tr key={item.no} className="hover:bg-slate-50/50">
                  <td className="px-5 py-4 text-center font-mono text-[13px] text-slate-500 tabular-nums">
                    {item.no}
                  </td>
                  <td className="px-5 py-4 font-semibold text-slate-900">{item.program}</td>
                  <td className="px-5 py-4 leading-relaxed text-slate-700">{item.step}</td>
                  <td className="px-5 py-4 font-medium text-teal-800">{item.output}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Matriks Tugas Khusus Berdasarkan Jabatan */}
      <section className="overflow-hidden rounded-lg border border-slate-200/90 bg-white">
        <div className="border-b border-slate-200/80 px-4 py-4 sm:px-6">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Pembagian Tugas Berdasarkan Jabatan
          </h2>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Pembagian fungsi kerja tindak lanjut di seluruh unsur YALESEN
          </p>
        </div>
        <div className="divide-y divide-slate-200/80">
          {ROLE_TASKS.map((item) => (
            <div
              key={item.role}
              className="grid grid-cols-1 gap-1.5 px-4 py-4 text-[14.5px] leading-relaxed sm:grid-cols-12 sm:gap-2 sm:px-6 sm:text-[14px]"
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
