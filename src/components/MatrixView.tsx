import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Columns3,
  Download,
  Search,
} from 'lucide-react';
import {
  CellRecord,
  IndicatorStatus,
  InstitutionId,
  InstitutionInfo,
  MonitoringStage,
} from '../types/monitoring';
import { INDICATORS, STATUS_META, makeCellKey } from '../data/monitoringData';
import { StatusIndicator } from './StatusBadge';

interface MatrixViewProps {
  selectedInstitution: InstitutionId;
  onSelectInstitution: (institutionId: InstitutionId) => void;
  institutions: Record<InstitutionId, InstitutionInfo>;
  cells: Record<string, CellRecord>;
  stages: MonitoringStage[];
  editableScope?: 'ALL' | 'NONE' | InstitutionId;
  onSelectCell: (institutionId: InstitutionId, indicatorId: string) => void;
  onQuickStatusChange: (
    institutionId: InstitutionId,
    indicatorId: string,
    status: IndicatorStatus
  ) => void;
  onOpenInstitution: (institutionId: InstitutionId) => void;
  onOpenTimeline: () => void;
  onExportCsv: () => void;
}

const INSTITUTION_ORDER: InstitutionId[] = ['TKQ', 'SDIT', 'MDTU'];

export function MatrixView({
  selectedInstitution,
  onSelectInstitution,
  institutions,
  cells,
  stages,
  editableScope = 'ALL',
  onSelectCell,
  onQuickStatusChange,
  onOpenInstitution,
  onOpenTimeline,
  onExportCsv,
}: MatrixViewProps) {
  const [compareMode, setCompareMode] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | IndicatorStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const activeInst = institutions[selectedInstitution];

  const institutionStats = useMemo(() => {
    return INSTITUTION_ORDER.map((instId) => {
      const instCells = INDICATORS.map((ind) => cells[makeCellKey(instId, ind.id)]).filter(
        Boolean
      );
      const hijau = instCells.filter((c) => c.status === 'hijau').length;
      const kuning = instCells.filter((c) => c.status === 'kuning').length;
      const merah = instCells.filter((c) => c.status === 'merah').length;
      return {
        institution: institutions[instId],
        total: instCells.length,
        hijau,
        kuning,
        merah,
      };
    });
  }, [cells, institutions]);

  // KPI counts reflect either the selected single institution (default) or all 3 in compare mode
  const counts = useMemo(() => {
    const scopeCells = compareMode
      ? Object.values(cells)
      : INDICATORS.map((ind) => cells[makeCellKey(selectedInstitution, ind.id)]).filter(Boolean);

    const total = scopeCells.length;
    const hijau = scopeCells.filter((c) => c.status === 'hijau').length;
    const kuning = scopeCells.filter((c) => c.status === 'kuning').length;
    const merah = scopeCells.filter((c) => c.status === 'merah').length;
    return {
      total,
      hijau,
      kuning,
      merah,
      pctHijau: total ? Math.round((hijau / total) * 100) : 0,
      pctKuning: total ? Math.round((kuning / total) * 100) : 0,
      pctMerah: total ? Math.round((merah / total) * 100) : 0,
    };
  }, [cells, compareMode, selectedInstitution]);

  const filteredIndicators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return INDICATORS.filter((indicator) => {
      const targetCells = compareMode
        ? INSTITUTION_ORDER.map((id) => cells[makeCellKey(id, indicator.id)]).filter(Boolean)
        : [cells[makeCellKey(selectedInstitution, indicator.id)]].filter(Boolean);

      const matchesStatus =
        statusFilter === 'all' || targetCells.some((c) => c && c.status === statusFilter);
      if (!matchesStatus) return false;
      if (!q) return true;

      const indicatorMatches =
        indicator.label.toLowerCase().includes(q) ||
        indicator.description.toLowerCase().includes(q);
      const cellMatches = targetCells.some(
        (c) =>
          c &&
          (c.summary.toLowerCase().includes(q) ||
            c.pic.toLowerCase().includes(q) ||
            c.actionRequired.toLowerCase().includes(q) ||
            c.evidence.toLowerCase().includes(q))
      );
      return indicatorMatches || cellMatches;
    });
  }, [cells, compareMode, searchQuery, selectedInstitution, statusFilter]);

  return (
    <div className="space-y-8">
      {/* Header with Per-Institution Switcher */}
      <div className="flex flex-col justify-between gap-5 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-medium text-teal-800">
            {compareMode
              ? 'Perbandingan 3 Lembaga · Yayasan Lebah Sentolo'
              : `Pemantauan Jarak Jauh · ${activeInst.headName}`}
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900">
            {compareMode ? 'Matriks Perbandingan 3 Lembaga' : activeInst.fullName}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            {compareMode
              ? 'Perbandingan seluruh 8 indikator untuk TKQ, SDIT, dan MDTU secara bersamaan.'
              : 'Pantauan 8 indikator tindak lanjut RAKOR 5 Desember 2026. Klik baris mana saja untuk menelaah bukti atau memperbarui status.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-end">
          {/* Primary Institution Switcher */}
          <div
            className="inline-flex items-center gap-1 rounded-md border border-slate-200/90 bg-white p-1"
            role="tablist"
            aria-label="Pilih lembaga"
          >
            {INSTITUTION_ORDER.map((id) => {
              const active = !compareMode && selectedInstitution === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setCompareMode(false);
                    onSelectInstitution(id);
                  }}
                  className={`rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {id}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setCompareMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              compareMode
                ? 'border-teal-700 bg-teal-50 text-teal-900'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{compareMode ? 'Kembali ke Per Lembaga' : 'Bandingkan 3 Lembaga'}</span>
          </button>
        </div>
      </div>

      {/* Unified Calm KPI Summary Strip */}
      <section
        aria-label="Ringkasan status indikator"
        className="grid grid-cols-2 divide-y divide-slate-200/80 rounded-lg border border-slate-200/90 bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0"
      >
        <div className="px-5 py-4">
          <div className="text-xs font-medium text-slate-500">
            {compareMode ? 'Total Sel Dipantau' : `Indikator ${activeInst.shortName}`}
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {counts.total}
            </span>
            <span className="text-xs text-slate-400 tabular-nums">
              {compareMode ? '8 × 3 lembaga' : 'dari 8 indikator'}
            </span>
          </div>
        </div>

        <div className="px-5 py-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
            <span>Hijau · Sesuai Target</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
              {counts.hijau}
            </span>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {counts.pctHijau}%
            </span>
          </div>
        </div>

        <div className="px-5 py-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
            <span>Kuning · Perlu Perhatian</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="font-mono text-2xl font-semibold text-amber-700 tabular-nums">
              {counts.kuning}
            </span>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {counts.pctKuning}%
            </span>
          </div>
        </div>

        <div className="px-5 py-4">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <span className="h-2 w-2 rounded-full bg-red-600" aria-hidden="true" />
            <span>Merah · Kendala Serius</span>
          </div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <span className="font-mono text-2xl font-semibold text-red-700 tabular-nums">
              {counts.merah}
            </span>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {counts.pctMerah}%
            </span>
          </div>
        </div>
      </section>

      {/* Toolbar + Main Table */}
      <div className="space-y-3">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="inline-flex items-center gap-1 self-start rounded-md border border-slate-200/80 bg-white p-1">
            {(
              [
                { id: 'all', label: 'Semua Status' },
                { id: 'hijau', label: 'Hijau' },
                { id: 'kuning', label: 'Kuning' },
                { id: 'merah', label: 'Merah' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab.id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-64">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari indikator, temuan, PIC..."
                aria-label="Cari indikator, temuan, atau PIC"
                className="w-full rounded-md border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
              />
            </div>

            {!compareMode && (
              <button
                type="button"
                onClick={() => onOpenInstitution(selectedInstitution)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-50/70 whitespace-nowrap shrink-0"
              >
                <span>Evaluasi & Rencana Aksi {activeInst.shortName}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Unduh CSV</span>
            </button>
          </div>
        </div>

        {/* Single-Institution Calm View (Default) */}
        {!compareMode ? (
          <section
            aria-label={`Daftar 8 Indikator ${activeInst.shortName}`}
            className="overflow-hidden rounded-lg border border-slate-200/90 bg-white"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                    <th className="w-[26%] px-5 py-4">Indikator</th>
                    <th className="w-[16%] px-5 py-4">Status</th>
                    <th className="w-[38%] px-5 py-4">Kondisi & Tindak Lanjut</th>
                    <th className="w-[20%] px-5 py-4">PIC & Tenggat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80">
                  {filteredIndicators.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-14 text-center">
                        <p className="text-sm font-medium text-slate-700">
                          Tidak ada indikator yang sesuai dengan filter saat ini.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setStatusFilter('all');
                            setSearchQuery('');
                          }}
                          className="mt-3 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          Tampilkan Semua Indikator
                        </button>
                      </td>
                    </tr>
                  ) : (
                    filteredIndicators.map((indicator) => {
                      const cell = cells[makeCellKey(selectedInstitution, indicator.id)];
                      if (!cell) return null;
                      const canEditThisCell =
                        editableScope === 'ALL' || editableScope === selectedInstitution;

                      return (
                        <tr
                          key={indicator.id}
                          tabIndex={0}
                          onClick={() => onSelectCell(selectedInstitution, indicator.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectCell(selectedInstitution, indicator.id);
                            }
                          }}
                          className="group cursor-pointer align-top transition-colors hover:bg-slate-50/70 focus-visible:outline-2 focus-visible:outline-teal-700"
                        >
                          <td className="px-5 py-5">
                            <div className="flex items-start gap-2.5">
                              <span className="mt-0.5 font-mono text-xs font-semibold text-slate-400 tabular-nums">
                                {String(indicator.order).padStart(2, '0')}
                              </span>
                              <div>
                                <div className="font-display text-sm font-semibold text-slate-900">
                                  {indicator.label}
                                </div>
                                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                  {indicator.description}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-5">
                            <div className="space-y-2.5">
                              <StatusIndicator status={cell.status} compact />
                              {canEditThisCell && (
                                <div
                                  className="flex items-center gap-1.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  {(['hijau', 'kuning', 'merah'] as IndicatorStatus[]).map((st) => (
                                    <button
                                      key={st}
                                      type="button"
                                      title={`Ubah ke ${STATUS_META[st].label}`}
                                      aria-label={`Ubah status ${indicator.label} ${selectedInstitution} ke ${STATUS_META[st].label}`}
                                      onClick={() =>
                                        onQuickStatusChange(selectedInstitution, indicator.id, st)
                                      }
                                      className={`h-3.5 w-3.5 rounded-full border transition-transform ${
                                        STATUS_META[st].dotColor
                                      } ${
                                        cell.status === st
                                          ? 'border-slate-900 scale-110'
                                          : 'border-transparent opacity-35 hover:opacity-90'
                                      }`}
                                    />
                                  ))}
                                </div>
                              )}
                            </div>
                          </td>

                          <td className="px-5 py-5">
                            <p className="text-[13.5px] leading-relaxed text-slate-800">
                              {cell.summary}
                            </p>
                            <p className="mt-2 text-xs leading-relaxed text-slate-500">
                              <span className="font-medium text-slate-700">Tindak lanjut:</span>{' '}
                              {cell.actionRequired}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-slate-500">
                              <span className="font-medium text-slate-700">Bukti:</span>{' '}
                              {cell.evidence}
                            </p>
                          </td>

                          <td className="px-5 py-5">
                            <div className="text-[13px] font-medium text-slate-800">{cell.pic}</div>
                            <div className="mt-1 font-mono text-xs text-slate-500 tabular-nums">
                              Tenggat: {cell.deadline}
                            </div>
                            {cell.reviewerNote && (
                              <div className="mt-2 text-xs leading-relaxed text-teal-800">
                                Catatan: {cell.reviewerNote}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200/80 bg-slate-50/50 px-5 py-3.5 text-xs text-slate-500">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <div className="flex items-center gap-2">
                  <StatusIndicator status="hijau" compact />
                  <span>Sesuai target</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusIndicator status="kuning" compact />
                  <span>Perlu perhatian</span>
                </div>
                <div className="flex items-center gap-2">
                  <StatusIndicator status="merah" compact />
                  <span>Kendala serius</span>
                </div>
              </div>
              <span>Klik baris indikator untuk menelaah detail atau memperbarui catatan</span>
            </div>
          </section>
        ) : (
          /* Optional 8x3 Comparison Matrix */
          <section
            aria-label="Matriks 8 Indikator Pemantauan"
            className="overflow-hidden rounded-lg border border-slate-200/90 bg-white"
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[940px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70">
                    <th className="w-[24%] px-5 py-4 text-xs font-semibold text-slate-600">
                      Indikator
                    </th>
                    {INSTITUTION_ORDER.map((instId) => {
                      const inst = institutions[instId];
                      return (
                        <th
                          key={instId}
                          className="w-[25.3%] border-l border-slate-200/80 px-5 py-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <div className="font-display text-sm font-semibold text-slate-900">
                                {inst.shortName}
                              </div>
                              <div className="text-xs font-normal text-slate-500">
                                {inst.fullName}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setCompareMode(false);
                                onSelectInstitution(instId);
                              }}
                              className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-50 whitespace-nowrap shrink-0"
                            >
                              <span>Fokus</span>
                              <ArrowRight className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80">
                  {filteredIndicators.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-14 text-center">
                        <p className="text-sm font-medium text-slate-700">
                          Tidak ada indikator yang sesuai dengan filter saat ini.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    filteredIndicators.map((indicator) => (
                      <tr
                        key={indicator.id}
                        className="align-top transition-colors hover:bg-slate-50/30"
                      >
                        <td className="px-5 py-5">
                          <div className="flex items-start gap-2.5">
                            <span className="mt-0.5 font-mono text-xs font-semibold text-slate-400 tabular-nums">
                              {String(indicator.order).padStart(2, '0')}
                            </span>
                            <div className="font-display text-[13.5px] font-semibold leading-snug text-slate-900">
                              {indicator.label}
                            </div>
                          </div>
                        </td>

                        {INSTITUTION_ORDER.map((instId) => {
                          const cell = cells[makeCellKey(instId, indicator.id)];
                          if (!cell)
                            return (
                              <td
                                key={instId}
                                className="border-l border-slate-200/80 px-5 py-5"
                              />
                            );
                          const dimmed = statusFilter !== 'all' && cell.status !== statusFilter;
                          const canEditThisCell =
                            editableScope === 'ALL' || editableScope === instId;

                          return (
                            <td
                              key={instId}
                              className={`border-l border-slate-200/80 p-3 transition-opacity ${
                                dimmed ? 'opacity-35' : 'opacity-100'
                              }`}
                            >
                              <div
                                role="button"
                                tabIndex={0}
                                onClick={() => onSelectCell(instId, indicator.id)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    onSelectCell(instId, indicator.id);
                                  }
                                }}
                                className="group flex h-full cursor-pointer flex-col justify-between gap-2.5 rounded-md p-2.5 transition-colors hover:bg-slate-50/90 focus-visible:outline-2 focus-visible:outline-teal-700"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <StatusIndicator status={cell.status} compact />
                                  {canEditThisCell && (
                                    <div
                                      className="flex items-center gap-1.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      {(['hijau', 'kuning', 'merah'] as IndicatorStatus[]).map(
                                        (st) => (
                                          <button
                                            key={st}
                                            type="button"
                                            title={`Ubah ke ${STATUS_META[st].label}`}
                                            aria-label={`Ubah status ${indicator.label} ${instId} ke ${STATUS_META[st].label}`}
                                            onClick={() =>
                                              onQuickStatusChange(instId, indicator.id, st)
                                            }
                                            className={`h-3.5 w-3.5 rounded-full border transition-transform ${
                                              STATUS_META[st].dotColor
                                            } ${
                                              cell.status === st
                                                ? 'border-slate-900 scale-110'
                                                : 'border-transparent opacity-35 hover:opacity-90'
                                            }`}
                                          />
                                        )
                                      )}
                                    </div>
                                  )}
                                </div>
                                <p className="text-[13px] leading-relaxed text-slate-700">
                                  {cell.summary}
                                </p>
                                <div className="text-xs text-slate-500">
                                  {cell.pic} · <span className="font-mono">{cell.deadline}</span>
                                </div>
                              </div>
                            </td>
                          );
                        })}
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {/* Bottom Two-Column Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Institution Readiness Breakdown */}
        <section className="rounded-lg border border-slate-200/90 bg-white p-6 lg:col-span-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Ringkasan Kesiapan 3 Lembaga
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Klik salah satu lembaga untuk berpindah tampilan indikator
            </p>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {institutionStats.map(({ institution, total, hijau, kuning, merah }) => {
              const isCurrent = !compareMode && selectedInstitution === institution.id;
              return (
                <div key={institution.id} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 font-display text-sm font-semibold text-slate-900">
                        <span>{institution.fullName}</span>
                        {isCurrent && (
                          <span className="text-[11px] font-medium text-teal-800">
                            · Sedang dilihat
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                        <span className="font-medium text-emerald-700">{hijau} Hijau</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-amber-700">{kuning} Kuning</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-red-700">{merah} Merah</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setCompareMode(false);
                        onSelectInstitution(institution.id);
                      }}
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isCurrent
                          ? 'border-teal-700 bg-teal-50 text-teal-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {isCurrent ? 'Aktif' : `Lihat ${institution.shortName}`}
                    </button>
                  </div>

                  <div
                    className="mt-3 flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                    aria-label={`Proporsi status ${institution.shortName}: ${hijau} Hijau, ${kuning} Kuning, ${merah} Merah`}
                  >
                    {hijau > 0 && (
                      <div
                        className="bg-emerald-600 transition-all"
                        style={{ width: `${(hijau / total) * 100}%` }}
                      />
                    )}
                    {kuning > 0 && (
                      <div
                        className="bg-amber-500 transition-all"
                        style={{ width: `${(kuning / total) * 100}%` }}
                      />
                    )}
                    {merah > 0 && (
                      <div
                        className="bg-red-600 transition-all"
                        style={{ width: `${(merah / total) * 100}%` }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Alur Monitoring & Tindak Lanjut */}
        <section className="rounded-lg border border-slate-200/90 bg-white p-6 lg:col-span-6">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Alur Monitoring & Tindak Lanjut
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Tahapan pemantauan 5 Desember 2026 – 8 Januari 2027
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenTimeline}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <span>Lihat Detail</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <ol className="mt-4 divide-y divide-slate-100">
            {stages.map((stage) => {
              const doneCount = stage.deliverables.filter((d) => d.done).length;
              return (
                <li
                  key={stage.id}
                  className="flex items-start justify-between gap-4 py-3.5 first:pt-1 last:pb-1"
                >
                  <div className="flex items-start gap-3">
                    {stage.completed ? (
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" aria-hidden="true" />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-medium text-teal-800 tabular-nums">
                          {stage.dateLabel}
                        </span>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className="text-[13px] font-medium text-slate-900">
                          {stage.title}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                        {stage.description}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap shrink-0">
                    {doneCount}/{stage.deliverables.length}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
