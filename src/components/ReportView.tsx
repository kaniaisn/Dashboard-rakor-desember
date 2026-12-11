import { useEffect, useState } from 'react';
import { Download, FileDown, Printer } from 'lucide-react';
import {
  ActionPlanItem,
  AdditionalNoteItem,
  CellRecord,
  InstitutionId,
  InstitutionInfo,
  SupportRequestItem,
} from '../types/monitoring';
import { INDICATORS, STATUS_META, makeCellKey } from '../data/monitoringData';
import { StatusIndicator } from './StatusBadge';

interface ReportViewProps {
  initialInstitution?: InstitutionId;
  institutions: Record<InstitutionId, InstitutionInfo>;
  cells: Record<string, CellRecord>;
  actionPlans: ActionPlanItem[];
  supportRequests: SupportRequestItem[];
  additionalNotes: AdditionalNoteItem[];
  showTechnicalExports?: boolean;
  onExportCsv: () => void;
  onExportExcel: () => void;
  onExportInstitutionJson: (id: InstitutionId) => void;
}

const INSTITUTION_ORDER: InstitutionId[] = ['TKQ', 'SDIT', 'MDTU'];

export function ReportView({
  initialInstitution = 'TKQ',
  institutions,
  cells,
  actionPlans,
  supportRequests,
  additionalNotes,
  showTechnicalExports = false,
  onExportCsv,
  onExportExcel,
  onExportInstitutionJson,
}: ReportViewProps) {
  const [selectedId, setSelectedId] = useState<InstitutionId>(initialInstitution);

  useEffect(() => {
    setSelectedId(initialInstitution);
  }, [initialInstitution]);

  const inst = institutions[selectedId];
  const instActions = actionPlans.filter((a) => a.institutionId === selectedId);
  const instSupports = supportRequests.filter((s) => s.institutionId === selectedId);
  const instNotes = additionalNotes.filter((n) => n.institutionId === selectedId);

  const mapStatusLabel = (status: CellRecord['status']) => {
    if (status === 'hijau') return 'Selesai';
    if (status === 'kuning') return 'Proses';
    return 'Belum Dilaksanakan';
  };

  return (
    <div className="space-y-8">
      <div className="no-print flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 md:flex-row md:items-end">
        <div>
          <p className="text-[13px] font-medium text-teal-800">
            Laporan Resmi Siap Cetak · {inst.fullName}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            Laporan Tertulis Lembaga
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-slate-600">
            Pilih lembaga di sebelah kanan untuk membaca versi surat laporan lengkap atau mencetak
            ke PDF.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          <div className="grid w-full grid-cols-3 items-center gap-1 rounded-lg border border-slate-200/80 bg-white p-1 sm:inline-flex sm:w-auto">
            {INSTITUTION_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setSelectedId(id)}
                className={`min-h-[44px] rounded-md px-3 py-1.5 text-[14px] font-semibold transition-colors whitespace-nowrap sm:min-h-[38px] sm:px-4 sm:text-[13.5px] ${
                  selectedId === id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {id}
              </button>
            ))}
          </div>

          {showTechnicalExports && (
            <>
              <button
                type="button"
                onClick={() => onExportInstitutionJson(selectedId)}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap sm:min-h-[40px] sm:w-auto sm:shrink-0"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unduh Berkas {selectedId} (.json)</span>
              </button>

              <button
                type="button"
                onClick={onExportCsv}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap sm:min-h-[40px] sm:w-auto sm:shrink-0"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>CSV Matriks</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md border border-teal-700 bg-white px-4 py-2 text-[13.5px] font-medium text-teal-900 transition-colors hover:bg-teal-50 whitespace-nowrap sm:min-h-[40px] sm:w-auto sm:text-[13px] sm:shrink-0"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Unduh Excel (3 Sheet)</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md bg-teal-800 px-4 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-teal-900 whitespace-nowrap sm:min-h-[40px] sm:w-auto sm:text-[13px] sm:shrink-0"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>

      {/* Formal Report Sheet */}
      <article className="mx-auto max-w-4xl rounded-lg border border-slate-200 bg-white p-4 sm:p-10 print:border-0 print:p-0">
        <header className="border-b-2 border-slate-900 pb-4 text-center">
          <h2 className="font-display text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            LAPORAN TINDAK LANJUT RAKOR BULANAN
          </h2>
          <p className="text-sm font-semibold text-slate-800">YAYASAN LEBAH SENTOLO</p>
          <p className="mt-1 font-mono text-xs text-slate-600">PERIODE DESEMBER 2026</p>
        </header>

        <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-2 border-b border-slate-200 pb-5 text-[13px] sm:mt-6 sm:grid-cols-2 sm:text-xs">
          <div className="flex gap-2">
            <dt className="w-28 shrink-0 font-semibold text-slate-600 sm:w-32">Nama Lembaga</dt>
            <dd className="text-slate-900">: {inst.fullName}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-28 shrink-0 font-semibold text-slate-600 sm:w-32">Tanggal RAKOR</dt>
            <dd className="text-slate-900">
              :{' '}
              {inst.rakorAttendance.match(/\(RAKOR\s+([^)]+)\)/i)?.[1] ?? '5 Desember 2026'}
            </dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-28 shrink-0 font-semibold text-slate-600 sm:w-32">Kepala Lembaga</dt>
            <dd className="text-slate-900">: {inst.headName}</dd>
          </div>
          <div className="flex gap-2">
            <dt className="w-28 shrink-0 font-semibold text-slate-600 sm:w-32">Peserta Hadir</dt>
            <dd className="text-slate-900">
              :{' '}
              {inst.rakorAttendance.replace(/\s*\(RAKOR\s+[^)]+\)/i, '').trim() ||
                inst.rakorAttendance}
            </dd>
          </div>
        </dl>

        {/* Bagian I */}
        <section className="mt-6">
          <h3 className="font-display text-sm font-bold text-slate-900">
            BAGIAN I. EVALUASI INDIKATOR & TINDAK LANJUT RAKOR NOVEMBER
          </h3>

          {/* Mobile Screen Cards */}
          <div className="mt-3 divide-y divide-slate-200 rounded border border-slate-200 md:hidden print:hidden">
            {INDICATORS.map((ind) => {
              const cell = cells[makeCellKey(selectedId, ind.id)];
              return (
                <div key={ind.id} className="space-y-1.5 p-3.5 text-[13.5px]">
                  <div className="font-semibold text-slate-900">
                    {ind.order}. {ind.label}
                  </div>
                  {cell && (
                    <>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusIndicator status={cell.status} compact />
                        <span className="text-xs text-slate-500">
                          ({mapStatusLabel(cell.status)})
                        </span>
                      </div>
                      <p className="leading-relaxed text-slate-800">{cell.summary}</p>
                      <p className="text-[13px] text-slate-600">
                        <span className="font-medium text-slate-700">Bukti:</span> {cell.evidence}
                      </p>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-3 hidden overflow-x-auto md:block print:block">
            <table className="w-full border-collapse border border-slate-300 text-left text-xs">
              <thead>
                <tr className="bg-slate-50 font-semibold text-slate-700">
                  <th className="border border-slate-300 px-3 py-2 w-10 text-center">No</th>
                  <th className="border border-slate-300 px-3 py-2 w-[26%]">
                    Indikator yang Dipantau
                  </th>
                  <th className="border border-slate-300 px-3 py-2 w-[20%]">Status</th>
                  <th className="border border-slate-300 px-3 py-2">Keterangan / Bukti</th>
                </tr>
              </thead>
              <tbody>
                {INDICATORS.map((ind) => {
                  const cell = cells[makeCellKey(selectedId, ind.id)];
                  return (
                    <tr key={ind.id} className="align-top">
                      <td className="border border-slate-300 px-3 py-2 text-center font-mono tabular-nums">
                        {ind.order}
                      </td>
                      <td className="border border-slate-300 px-3 py-2 font-medium text-slate-900">
                        {ind.label}
                      </td>
                      <td className="border border-slate-300 px-3 py-2">
                        {cell && (
                          <div className="space-y-1">
                            <StatusIndicator status={cell.status} compact />
                            <div className="text-[11px] text-slate-500">
                              ({mapStatusLabel(cell.status)} · {STATUS_META[cell.status].label})
                            </div>
                          </div>
                        )}
                      </td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-700">
                        {cell ? (
                          <>
                            <div>{cell.summary}</div>
                            <div className="mt-1 text-slate-500">Bukti: {cell.evidence}</div>
                          </>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bagian II */}
        <section className="mt-7">
          <h3 className="font-display text-sm font-bold text-slate-900">
            BAGIAN II. EVALUASI MUTU DAN KONDISI LEMBAGA
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-4 text-[13.5px] sm:text-xs md:grid-cols-3">
            <div className="rounded border border-slate-200 p-3.5 sm:p-3">
              <div className="font-semibold text-slate-900">1. Kekuatan Utama</div>
              <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-slate-700 sm:space-y-1">
                {inst.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
            <div className="rounded border border-slate-200 p-3.5 sm:p-3">
              <div className="font-semibold text-slate-900">2. Tantangan Utama</div>
              <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-slate-700 sm:space-y-1">
                {inst.challenges.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
            <div className="rounded border border-slate-200 p-3.5 sm:p-3">
              <div className="font-semibold text-slate-900">3. Prioritas Perbaikan</div>
              <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-slate-700 sm:space-y-1">
                {inst.priorities.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Bagian III */}
        <section className="mt-7">
          <h3 className="font-display text-sm font-bold text-slate-900">
            BAGIAN III. PERSIAPAN SPMB TA 2027/2028
          </h3>
          <div className="mt-2 text-[13.5px] text-slate-700 sm:text-xs">
            <p className="font-medium text-slate-800">
              Fokus Strategis: {inst.focusSpmb}
            </p>
            <div className="mt-2 font-semibold text-slate-900">
              Keunggulan yang Siap Ditampilkan dalam SPMB:
            </div>
            <ol className="mt-1 list-decimal space-y-1.5 pl-5 sm:space-y-1">
              {inst.advantagesForSpmb.map((adv, idx) => (
                <li key={idx}>{adv}</li>
              ))}
            </ol>
          </div>
        </section>

        {/* Bagian IV */}
        <section className="mt-7">
          <h3 className="font-display text-sm font-bold text-slate-900">
            BAGIAN IV. RENCANA AKSI TINDAK LANJUT
          </h3>

          {/* Mobile Screen Cards */}
          <div className="mt-3 divide-y divide-slate-200 rounded border border-slate-200 md:hidden print:hidden">
            {instActions.map((act, index) => (
              <div key={act.id} className="space-y-1.5 p-3.5 text-[13.5px]">
                <div className="font-semibold text-slate-900">
                  {index + 1}. {act.program}
                </div>
                <p className="leading-relaxed text-slate-700">{act.steps}</p>
                <div className="text-[13px] text-slate-600">
                  <span className="font-medium text-slate-800">{act.pic}</span>
                  <span className="mx-1.5 text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono tabular-nums">{act.deadline}</span>
                </div>
                <div className="text-[13px] text-slate-600">
                  <span className="font-medium text-slate-700">Bukti:</span> {act.evidenceTarget}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-3 hidden overflow-x-auto md:block print:block">
            <table className="w-full border-collapse border border-slate-300 text-left text-xs">
              <thead>
                <tr className="bg-slate-50 font-semibold text-slate-700">
                  <th className="border border-slate-300 px-3 py-2 w-10 text-center">No</th>
                  <th className="border border-slate-300 px-3 py-2">Program / Kegiatan</th>
                  <th className="border border-slate-300 px-3 py-2">Langkah Nyata</th>
                  <th className="border border-slate-300 px-3 py-2">PIC</th>
                  <th className="border border-slate-300 px-3 py-2">Tenggat</th>
                  <th className="border border-slate-300 px-3 py-2">Indikator / Bukti</th>
                </tr>
              </thead>
              <tbody>
                {instActions.map((act, index) => (
                  <tr key={act.id} className="align-top">
                    <td className="border border-slate-300 px-3 py-2 text-center font-mono tabular-nums">
                      {index + 1}
                    </td>
                    <td className="border border-slate-300 px-3 py-2 font-medium text-slate-900">
                      {act.program}
                    </td>
                    <td className="border border-slate-300 px-3 py-2 text-slate-700">{act.steps}</td>
                    <td className="border border-slate-300 px-3 py-2 text-slate-800">{act.pic}</td>
                    <td className="border border-slate-300 px-3 py-2 font-mono tabular-nums">
                      {act.deadline}
                    </td>
                    <td className="border border-slate-300 px-3 py-2 text-slate-700">
                      {act.evidenceTarget}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bagian V */}
        <section className="mt-7">
          <h3 className="font-display text-sm font-bold text-slate-900">
            BAGIAN V. KENDALA DAN KEBUTUHAN DUKUNGAN YAYASAN
          </h3>

          {/* Mobile Screen Cards */}
          <div className="mt-3 divide-y divide-slate-200 rounded border border-slate-200 md:hidden print:hidden">
            {instSupports.length === 0 ? (
              <div className="px-3.5 py-4 text-center text-[13.5px] text-slate-500">
                Tidak ada kendala khusus yang diajukan untuk periode ini.
              </div>
            ) : (
              instSupports.map((sup, idx) => (
                <div key={sup.id} className="space-y-1.5 p-3.5 text-[13.5px]">
                  <div className="font-semibold text-slate-900">
                    {idx + 1}. {sup.issue}
                  </div>
                  <p className="text-slate-700">
                    <span className="font-medium text-slate-800">Dampak:</span> {sup.impact}
                  </p>
                  <p className="text-slate-700">
                    <span className="font-medium text-slate-800">Usulan solusi:</span>{' '}
                    {sup.proposedSolution}
                  </p>
                  <p className="font-medium text-teal-900">
                    Dukungan yayasan: {sup.foundationSupport}
                  </p>
                </div>
              ))
            )}
          </div>

          <div className="mt-3 hidden overflow-x-auto md:block print:block">
            <table className="w-full border-collapse border border-slate-300 text-left text-xs">
              <thead>
                <tr className="bg-slate-50 font-semibold text-slate-700">
                  <th className="border border-slate-300 px-3 py-2 w-10 text-center">No</th>
                  <th className="border border-slate-300 px-3 py-2">Permasalahan / Kendala</th>
                  <th className="border border-slate-300 px-3 py-2">Dampak</th>
                  <th className="border border-slate-300 px-3 py-2">Solusi yang Diusulkan</th>
                  <th className="border border-slate-300 px-3 py-2">Dukungan Yayasan</th>
                </tr>
              </thead>
              <tbody>
                {instSupports.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="border border-slate-300 px-3 py-4 text-center text-slate-500"
                    >
                      Tidak ada kendala khusus yang diajukan untuk periode ini.
                    </td>
                  </tr>
                ) : (
                  instSupports.map((sup, idx) => (
                    <tr key={sup.id} className="align-top">
                      <td className="border border-slate-300 px-3 py-2 text-center font-mono tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="border border-slate-300 px-3 py-2 font-medium text-slate-900">
                        {sup.issue}
                      </td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-700">
                        {sup.impact}
                      </td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-700">
                        {sup.proposedSolution}
                      </td>
                      <td className="border border-slate-300 px-3 py-2 text-slate-800">
                        {sup.foundationSupport}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bagian Tambahan (Jika Ada) */}
        {instNotes.length > 0 && (
          <section className="mt-7">
            <h3 className="font-display text-sm font-bold text-slate-900">
              CATATAN & LAMPIRAN TAMBAHAN LEMBAGA
            </h3>
            <div className="mt-3 space-y-3 text-[13.5px] sm:text-xs">
              {instNotes.map((note, idx) => (
                <div key={note.id} className="rounded border border-slate-200 p-3.5 sm:p-3">
                  <div className="font-semibold text-slate-900">
                    {idx + 1}. {note.title}
                  </div>
                  <p className="mt-1 whitespace-pre-line leading-relaxed text-slate-700">
                    {note.content}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Bagian VI */}
        <section className="mt-7 border-t border-slate-200 pt-5 text-[13.5px] leading-relaxed text-slate-700 sm:text-xs">
          <h3 className="font-display text-sm font-bold text-slate-900">
            BAGIAN VI. KOMITMEN KEPALA LEMBAGA
          </h3>
          <p className="mt-2">
            Kami berkomitmen untuk melaksanakan seluruh tindak lanjut hasil RAKOR secara
            bertanggung jawab, memastikan setiap pegawai menjalankan tugas sesuai tupoksi, serta
            melakukan monitoring terhadap program peningkatan mutu dan persiapan SPMB TA
            2027/2028. Setiap kegiatan akan dilaksanakan berdasarkan target, penanggung jawab,
            dan tenggat waktu yang telah ditetapkan.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4 text-center text-xs sm:gap-8">
            <div>
              <p className="text-slate-600">Mengetahui,</p>
              <p className="font-semibold text-slate-900">Ketua Yayasan Lebah Sentolo</p>
              <div className="h-14" />
              <p className="font-semibold underline text-slate-900">
                Yati Supriati, SKM., M.Pd.
              </p>
            </div>
            <div>
              <p className="text-slate-600">Pelapor,</p>
              <p className="font-semibold text-slate-900">
                {`Kepala Sekolah ${inst.shortName}`}
              </p>
              <div className="h-14" />
              <p className="font-semibold underline text-slate-900">
                {inst.headName.startsWith('Kepala ') ? '___________________________' : inst.headName}
              </p>
            </div>
          </div>

          <p className="mt-6 text-right text-xs text-slate-600">
            Tanggal laporan: {inst.reportDate ?? '14 Desember 2026'}
          </p>
        </section>
      </article>
    </div>
  );
}
