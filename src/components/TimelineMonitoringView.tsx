import React, { useState } from 'react';
import { CheckSquare, Square, Plus } from 'lucide-react';
import { InstitutionId, MonitoringStage, MonitoringState } from '../types/monitoring';

interface TimelineMonitoringViewProps {
  stages: MonitoringStage[];
  weeklyUpdates: MonitoringState['weeklyUpdates'];
  canEditStages?: boolean;
  allowedInstitutionForWeekly?: 'ALL' | 'NONE' | InstitutionId;
  onToggleDeliverable: (stageId: string, deliverableId: string) => void;
  onToggleStageCompleted: (stageId: string) => void;
  onAddWeeklyUpdate: (update: {
    date: string;
    institutionId: InstitutionId;
    author: string;
    progress: string;
    blocker: string;
  }) => void;
}

export function TimelineMonitoringView({
  stages,
  weeklyUpdates,
  canEditStages = true,
  allowedInstitutionForWeekly = 'ALL',
  onToggleDeliverable,
  onToggleStageCompleted,
  onAddWeeklyUpdate,
}: TimelineMonitoringViewProps) {
  const [form, setForm] = useState({
    institutionId: (allowedInstitutionForWeekly === 'ALL' || allowedInstitutionForWeekly === 'NONE'
      ? 'TKQ'
      : allowedInstitutionForWeekly) as InstitutionId,
    author: '',
    progress: '',
    blocker: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (allowedInstitutionForWeekly === 'NONE' || !form.progress.trim()) return;
    const effectiveInst =
      allowedInstitutionForWeekly === 'ALL' ? form.institutionId : allowedInstitutionForWeekly;
    const dateFormatted = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date());

    onAddWeeklyUpdate({
      date: dateFormatted,
      institutionId: effectiveInst,
      author: form.author.trim() || `Kepala ${effectiveInst}`,
      progress: form.progress.trim(),
      blocker: form.blocker.trim() || 'Tidak ada kendala berarti',
    });
    setForm({ institutionId: effectiveInst, author: '', progress: '', blocker: '' });
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200/80 pb-6">
        <p className="text-xs font-medium text-teal-800">
          Alur Kerja Pemantauan · 5 Desember 2026 – 8 Januari 2027
        </p>
        <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900">
          Alur Monitoring & Progres Mingguan
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
          Capaian tahapan mekanisme pemantauan jarak jauh beserta catatan progres mingguan dari
          masing-masing Kepala Lembaga.
        </p>
      </div>

      {/* Unified 5-Stage Chronological Card */}
      <section
        className="divide-y divide-slate-200/80 rounded-lg border border-slate-200/90 bg-white"
        aria-label="Tahapan pemantauan dan progres mingguan"
      >
        {stages.map((stage) => {
          const doneCount = stage.deliverables.filter((d) => d.done).length;
          return (
            <div key={stage.id} className="p-4 sm:p-6">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-semibold text-teal-800 tabular-nums">
                      Tahap {stage.stepNumber}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-mono font-medium text-slate-600 tabular-nums">
                      {stage.dateLabel}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {doneCount}/{stage.deliverables.length} item selesai
                    </span>
                  </div>
                  <h2 className="mt-1.5 font-display text-lg font-semibold text-slate-900">
                    {stage.title}
                  </h2>
                  <p className="mt-1 text-[14px] leading-relaxed text-slate-600">
                    {stage.description}
                  </p>
                </div>

                {canEditStages ? (
                  <button
                    type="button"
                    onClick={() => onToggleStageCompleted(stage.id)}
                    className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      stage.completed
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {stage.completed ? 'Tahap Selesai' : 'Tandai Selesai'}
                  </button>
                ) : (
                  <span
                    className={`text-[13px] font-semibold whitespace-nowrap shrink-0 ${
                      stage.completed ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {stage.completed ? 'Sudah Selesai' : 'Sedang Berjalan'}
                  </span>
                )}
              </div>

              <div className="mt-4 divide-y divide-slate-100 border-t border-slate-100 pt-2">
                {stage.deliverables.map((deliv) => (
                  <button
                    key={deliv.id}
                    type="button"
                    disabled={!canEditStages}
                    onClick={() => onToggleDeliverable(stage.id, deliv.id)}
                    className="flex min-h-[44px] w-full items-center gap-3 rounded px-1 py-2.5 text-left text-[13px] transition-colors hover:bg-slate-50 disabled:cursor-default disabled:hover:bg-transparent"
                  >
                    {deliv.done ? (
                      <CheckSquare className="h-4.5 w-4.5 shrink-0 text-emerald-600" />
                    ) : (
                      <Square className="h-4.5 w-4.5 shrink-0 text-slate-400" />
                    )}
                    <span
                      className={
                        deliv.done
                          ? 'text-[14.5px] text-slate-500 line-through'
                          : 'text-[14.5px] text-slate-800'
                      }
                    >
                      {deliv.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      {/* Weekly Monitoring Log */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {allowedInstitutionForWeekly !== 'NONE' && (
          <div className="rounded-lg border border-slate-200/90 bg-white p-4 sm:p-6 lg:col-span-5">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Catat Laporan Progres Mingguan
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Kepala sekolah / lembaga menyampaikan progres, kendala, dan kebutuhan dukungan
            </p>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="wu-inst" className="block text-xs font-medium text-slate-700">
                    Lembaga
                  </label>
                  <select
                    id="wu-inst"
                    disabled={allowedInstitutionForWeekly !== 'ALL'}
                    value={
                      allowedInstitutionForWeekly === 'ALL'
                        ? form.institutionId
                        : allowedInstitutionForWeekly
                    }
                    onChange={(e) =>
                      setForm({ ...form, institutionId: e.target.value as InstitutionId })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none disabled:bg-slate-50 disabled:text-slate-600 sm:min-h-[38px] sm:text-[13px]"
                  >
                    <option value="TKQ">TKQ</option>
                    <option value="SDIT">SDIT</option>
                    <option value="MDTU">MDTU</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="wu-author" className="block text-xs font-medium text-slate-700">
                    Pelapor / Jabatan
                  </label>
                  <input
                    id="wu-author"
                    type="text"
                    placeholder="cth: Kepala TKQ"
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                    className="mt-1 min-h-[42px] w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none sm:min-h-[38px] sm:text-[13px]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="wu-progress" className="block text-xs font-medium text-slate-700">
                  Progres & Bukti Pelaksanaan
                </label>
                <textarea
                  id="wu-progress"
                  rows={3}
                  required
                  placeholder="Apa yang sudah dikerjakan pekan ini dan apa buktinya?"
                  value={form.progress}
                  onChange={(e) => setForm({ ...form, progress: e.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none sm:text-[13px]"
                />
              </div>

              <div>
                <label htmlFor="wu-blocker" className="block text-xs font-medium text-slate-700">
                  Kendala & Dukungan yang Dibutuhkan
                </label>
                <textarea
                  id="wu-blocker"
                  rows={2}
                  placeholder="Kendala lapangan atau hal yang perlu dukungan yayasan..."
                  value={form.blocker}
                  onChange={(e) => setForm({ ...form, blocker: e.target.value })}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-teal-700 focus:outline-none sm:text-[13px]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md bg-teal-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-900 sm:min-h-[40px] sm:text-xs"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tambahkan ke Log Mingguan</span>
              </button>
            </form>
          </div>
        )}

        <div
          className={`rounded-lg border border-slate-200/90 bg-white p-4 sm:p-6 ${
            allowedInstitutionForWeekly !== 'NONE' ? 'lg:col-span-7' : 'lg:col-span-12'
          }`}
        >
          <h2 className="font-display text-base font-semibold text-slate-900">
            Catatan Progres Mingguan Lembaga ({weeklyUpdates.length})
          </h2>
          <p className="mt-0.5 text-[13px] text-slate-600">
            Laporan perkembangan terbaru dari masing-masing lembaga yang terpantau dari jarak jauh
          </p>

          <div className="mt-4 divide-y divide-slate-200/80">
            {weeklyUpdates.map((item) => (
              <article key={item.id} className="py-5 first:pt-2 last:pb-2">
                <div className="flex flex-wrap items-center gap-2 text-[13px]">
                  <span className="font-semibold text-teal-800">{item.institutionId}</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="font-medium text-slate-800">{item.author}</span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span className="font-mono text-slate-500 tabular-nums">{item.date}</span>
                </div>
                <p className="mt-2 text-[14.5px] leading-relaxed text-slate-900">{item.progress}</p>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
                  <span className="font-semibold text-slate-700">Kendala / Catatan:</span>{' '}
                  {item.blocker}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
