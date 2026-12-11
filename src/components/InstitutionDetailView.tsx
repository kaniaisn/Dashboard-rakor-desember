import React, { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Pencil,
  FileDown,
  FileSpreadsheet,
  Check,
} from 'lucide-react';
import {
  ActionPlanItem,
  CellRecord,
  IndicatorStatus,
  InstitutionId,
  InstitutionInfo,
  SupportRequestItem,
} from '../types/monitoring';
import { INDICATORS, STATUS_META, makeCellKey } from '../data/monitoringData';
import { StatusIndicator } from './StatusBadge';

interface InstitutionDetailViewProps {
  selectedInstitution: InstitutionId;
  onSelectInstitution: (id: InstitutionId) => void;
  institutions: Record<InstitutionId, InstitutionInfo>;
  cells: Record<string, CellRecord>;
  actionPlans: ActionPlanItem[];
  supportRequests: SupportRequestItem[];
  canEditInstitution?: boolean;
  canResolveSupport?: boolean;
  onSelectCell: (institutionId: InstitutionId, indicatorId: string) => void;
  onUpdateInstitutionInfo: (id: InstitutionId, updated: InstitutionInfo) => void;
  onAddActionPlan: (item: Omit<ActionPlanItem, 'id'>) => void;
  onUpdateActionStatus: (id: string, status: IndicatorStatus) => void;
  onDeleteActionPlan: (id: string) => void;
  onToggleSupportResolved: (id: string) => void;
  onAddSupportRequest: (item: Omit<SupportRequestItem, 'id'>) => void;
  onExportInstitutionJson: (id: InstitutionId) => void;
  onOpenReportForInstitution: (id: InstitutionId) => void;
}

const INSTITUTION_ORDER: InstitutionId[] = ['TKQ', 'SDIT', 'MDTU'];

export function InstitutionDetailView({
  selectedInstitution,
  onSelectInstitution,
  institutions,
  cells,
  actionPlans,
  supportRequests,
  canEditInstitution = true,
  canResolveSupport = true,
  onSelectCell,
  onUpdateInstitutionInfo,
  onAddActionPlan,
  onUpdateActionStatus,
  onDeleteActionPlan,
  onToggleSupportResolved,
  onAddSupportRequest,
  onExportInstitutionJson,
  onOpenReportForInstitution,
}: InstitutionDetailViewProps) {
  const info = institutions[selectedInstitution];
  const instActions = actionPlans.filter((a) => a.institutionId === selectedInstitution);
  const instSupports = supportRequests.filter((s) => s.institutionId === selectedInstitution);

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState<InstitutionInfo>(info);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    setProfileDraft(institutions[selectedInstitution]);
    setEditingProfile(false);
    setProfileSaved(false);
    setShowActionForm(false);
    setShowSupportForm(false);
  }, [selectedInstitution, institutions]);

  const [showActionForm, setShowActionForm] = useState(false);
  const [newAction, setNewAction] = useState({
    program: '',
    steps: '',
    pic: '',
    deadline: '',
    evidenceTarget: '',
  });

  const [showSupportForm, setShowSupportForm] = useState(false);
  const [newSupport, setNewSupport] = useState({
    issue: '',
    impact: '',
    proposedSolution: '',
    foundationSupport: '',
  });

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateInstitutionInfo(selectedInstitution, {
      ...profileDraft,
      strengths: profileDraft.strengths.map((s) => s.trim()).filter(Boolean),
      challenges: profileDraft.challenges.map((s) => s.trim()).filter(Boolean),
      priorities: profileDraft.priorities.map((s) => s.trim()).filter(Boolean),
      advantagesForSpmb: profileDraft.advantagesForSpmb.map((s) => s.trim()).filter(Boolean),
    });
    setEditingProfile(false);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  const updateListField = (
    field: 'strengths' | 'challenges' | 'priorities' | 'advantagesForSpmb',
    index: number,
    value: string
  ) => {
    setProfileDraft((prev) => {
      const next = [...prev[field]];
      next[index] = value;
      return { ...prev, [field]: next };
    });
  };

  const handleActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAction.program.trim() || !newAction.pic.trim()) return;
    onAddActionPlan({
      institutionId: selectedInstitution,
      program: newAction.program.trim(),
      steps: newAction.steps.trim() || '-',
      pic: newAction.pic.trim(),
      deadline: newAction.deadline.trim() || '14 Des 2026',
      evidenceTarget: newAction.evidenceTarget.trim() || 'Dokumentasi pelaksanaan',
      status: 'kuning',
    });
    setNewAction({ program: '', steps: '', pic: '', deadline: '', evidenceTarget: '' });
    setShowActionForm(false);
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSupport.issue.trim() || !newSupport.foundationSupport.trim()) return;
    onAddSupportRequest({
      institutionId: selectedInstitution,
      issue: newSupport.issue.trim(),
      impact: newSupport.impact.trim() || '-',
      proposedSolution: newSupport.proposedSolution.trim() || '-',
      foundationSupport: newSupport.foundationSupport.trim(),
      resolved: false,
    });
    setNewSupport({ issue: '', impact: '', proposedSolution: '', foundationSupport: '' });
    setShowSupportForm(false);
  };

  const instCells = INDICATORS.map((ind) => ({
    indicator: ind,
    cell: cells[makeCellKey(selectedInstitution, ind.id)],
  }));

  return (
    <div className="space-y-8">
      {/* Institution Switcher Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-xs font-medium text-teal-800">
            Lembar Kerja Lembaga · {info.headName}
          </p>
          <h1 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-slate-900">
            {info.fullName}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600">
            Fokus SPMB 2027/2028: {info.focusSpmb}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start">
          <div className="inline-flex items-center gap-1 rounded-md border border-slate-200/80 bg-white p-1">
            {INSTITUTION_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onSelectInstitution(id)}
                className={`rounded px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedInstitution === id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {id}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onExportInstitutionJson(selectedInstitution)}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <FileDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Berkas {info.shortName} (.json)</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenReportForInstitution(selectedInstitution)}
            className="inline-flex items-center gap-1.5 rounded-md bg-teal-800 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-teal-900 whitespace-nowrap shrink-0"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Laporan Siap Cetak</span>
          </button>
        </div>
      </div>

      {/* 8 Indikator Pemantauan untuk Lembaga Ini */}
      <section className="overflow-hidden rounded-lg border border-slate-200/90 bg-white">
        <div className="border-b border-slate-200/80 px-6 py-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Status 8 Indikator — {info.shortName}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Klik baris mana saja untuk membaca bukti pelaksanaan dan memperbarui status
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="w-[24%] px-5 py-3.5">Indikator</th>
                <th className="w-[15%] px-5 py-3.5">Status</th>
                <th className="w-[35%] px-5 py-3.5">Kondisi & Tindak Lanjut</th>
                <th className="w-[14%] px-5 py-3.5">PIC</th>
                <th className="w-[12%] px-5 py-3.5 text-right">Tenggat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 text-[13px]">
              {instCells.map(({ indicator, cell }) => {
                if (!cell) return null;
                return (
                  <tr
                    key={indicator.id}
                    onClick={() => onSelectCell(selectedInstitution, indicator.id)}
                    className="cursor-pointer transition-colors hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4 align-top">
                      <span className="mr-2 font-mono text-xs text-slate-400 tabular-nums">
                        {String(indicator.order).padStart(2, '0')}
                      </span>
                      <span className="font-medium text-slate-900">{indicator.label}</span>
                    </td>
                    <td className="px-5 py-4 align-top">
                      <StatusIndicator status={cell.status} compact />
                    </td>
                    <td className="px-5 py-4 align-top leading-relaxed text-slate-700">
                      <div>{cell.summary}</div>
                      <div className="mt-1.5 text-xs text-slate-500">
                        Tindak lanjut: {cell.actionRequired}
                      </div>
                    </td>
                    <td className="px-5 py-4 align-top text-xs font-medium text-slate-700">
                      {cell.pic}
                    </td>
                    <td className="px-5 py-4 align-top text-right font-mono text-xs text-slate-600 tabular-nums">
                      {cell.deadline}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bagian II & III: Evaluasi Mutu & Identitas Laporan (Editable by Kepala Lembaga) */}
      <section className="rounded-lg border border-slate-200/90 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-6 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Identitas Pelapor & Evaluasi Mutu Lembaga (Bagian II–III)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Data ini mengisi kop laporan, kekuatan, tantangan, prioritas, dan keunggulan SPMB
            </p>
          </div>
          <div className="flex items-center gap-3">
            {profileSaved && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Tersimpan
              </span>
            )}
            {canEditInstitution && (
              <button
                type="button"
                onClick={() => {
                  setProfileDraft(info);
                  setEditingProfile((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{editingProfile ? 'Tutup Editor' : 'Edit Profil & Evaluasi Mutu'}</span>
              </button>
            )}
          </div>
        </div>

        {editingProfile ? (
          <form onSubmit={handleSaveProfile} className="space-y-5 p-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Kepala Lembaga
                </label>
                <input
                  type="text"
                  required
                  value={profileDraft.headName}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, headName: e.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Jumlah / Peserta Hadir RAKOR
                </label>
                <input
                  type="text"
                  required
                  value={profileDraft.rakorAttendance}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, rakorAttendance: e.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Tanggal Laporan
                </label>
                <input
                  type="text"
                  value={profileDraft.reportDate ?? '14 Desember 2026'}
                  onChange={(e) =>
                    setProfileDraft({ ...profileDraft, reportDate: e.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Fokus Strategis SPMB 2027/2028
              </label>
              <input
                type="text"
                value={profileDraft.focusSpmb}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, focusSpmb: e.target.value })
                }
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {(
                [
                  { field: 'strengths', title: 'Tiga Kekuatan Utama Lembaga' },
                  { field: 'challenges', title: 'Tiga Permasalahan / Tantangan Utama' },
                  { field: 'priorities', title: 'Tiga Prioritas Perbaikan' },
                  { field: 'advantagesForSpmb', title: 'Tiga Keunggulan Siap Ditampilkan (SPMB)' },
                ] as const
              ).map(({ field, title }) => (
                <div key={field} className="space-y-2">
                  <div className="text-xs font-semibold text-slate-800">{title}</div>
                  {[0, 1, 2].map((idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        value={profileDraft[field][idx] ?? ''}
                        onChange={(e) => updateListField(field, idx, e.target.value)}
                        placeholder={`Poin ${idx + 1}...`}
                        className="w-full rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-md bg-teal-800 px-4 py-2 text-xs font-medium text-white hover:bg-teal-900"
              >
                Simpan Profil & Evaluasi
              </button>
            </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 divide-y divide-slate-200/80 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
            <div className="space-y-5 p-6">
              <div>
                <div className="text-xs font-semibold text-slate-700">Tiga Kekuatan Utama</div>
                <ol className="mt-2 list-decimal space-y-2 pl-4 text-[13px] leading-relaxed text-slate-700">
                  {info.strengths.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ol>
              </div>
              <div className="border-t border-slate-100 pt-4">
                <div className="text-xs font-semibold text-teal-800">
                  Tiga Keunggulan untuk SPMB TA 2027/2028
                </div>
                <ol className="mt-2 list-decimal space-y-2 pl-4 text-[13px] leading-relaxed text-slate-700">
                  {info.advantagesForSpmb.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <div className="text-xs font-semibold text-slate-700">
                  Tiga Permasalahan atau Tantangan
                </div>
                <ol className="mt-2 list-decimal space-y-2 pl-4 text-[13px] leading-relaxed text-slate-700">
                  {info.challenges.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ol>
              </div>
              <div className="border-t border-slate-100 pt-4">
                <div className="text-xs font-semibold text-slate-700">Tiga Prioritas Perbaikan</div>
                <ol className="mt-2 list-decimal space-y-2 pl-4 text-[13px] leading-relaxed text-slate-700">
                  {info.priorities.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Bagian IV: Matriks Rencana Aksi Tindak Lanjut */}
      <section className="overflow-hidden rounded-lg border border-slate-200/90 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-6 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Rencana Aksi Tindak Lanjut ({instActions.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Daftar program kerja nyata, PIC, tenggat waktu, dan indikator bukti penyelesaian
            </p>
          </div>
          {canEditInstitution && (
            <button
              type="button"
              onClick={() => setShowActionForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md bg-teal-800 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-teal-900 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tambah Rencana Aksi</span>
            </button>
          )}
        </div>

        {showActionForm && (
          <form
            onSubmit={handleActionSubmit}
            className="border-b border-slate-200 bg-slate-50/70 px-6 py-4"
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Nama program / kegiatan..."
                value={newAction.program}
                onChange={(e) => setNewAction({ ...newAction, program: e.target.value })}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="PIC (Penanggung jawab)..."
                  value={newAction.pic}
                  onChange={(e) => setNewAction({ ...newAction, pic: e.target.value })}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Tenggat (cth: 18 Des 2026)..."
                  value={newAction.deadline}
                  onChange={(e) => setNewAction({ ...newAction, deadline: e.target.value })}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
                />
              </div>
              <input
                type="text"
                placeholder="Langkah nyata yang dilakukan..."
                value={newAction.steps}
                onChange={(e) => setNewAction({ ...newAction, steps: e.target.value })}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Indikator / bukti penyelesaian..."
                value={newAction.evidenceTarget}
                onChange={(e) => setNewAction({ ...newAction, evidenceTarget: e.target.value })}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowActionForm(false)}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-md bg-teal-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-900"
              >
                Simpan Rencana
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="w-[24%] px-5 py-3.5">Program / Kegiatan</th>
                <th className="w-[28%] px-5 py-3.5">Langkah Nyata</th>
                <th className="w-[14%] px-5 py-3.5">PIC</th>
                <th className="w-[11%] px-5 py-3.5">Tenggat</th>
                <th className="w-[15%] px-5 py-3.5">Status</th>
                <th className="w-[8%] px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 text-[13px]">
              {instActions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    Belum ada rencana aksi tercatat untuk lembaga ini.
                  </td>
                </tr>
              ) : (
                instActions.map((plan) => (
                  <tr key={plan.id} className="align-top hover:bg-slate-50/50">
                    <td className="px-5 py-4 font-medium text-slate-900">
                      <div>{plan.program}</div>
                      <div className="mt-1.5 text-xs font-normal text-slate-500">
                        Bukti: {plan.evidenceTarget}
                      </div>
                    </td>
                    <td className="px-5 py-4 leading-relaxed text-slate-700">{plan.steps}</td>
                    <td className="px-5 py-4 text-xs font-medium text-slate-700">{plan.pic}</td>
                    <td className="px-5 py-4 font-mono text-xs text-slate-600 tabular-nums">
                      {plan.deadline}
                    </td>
                    <td className="px-5 py-4">
                      {canEditInstitution ? (
                        <select
                          aria-label={`Ubah status ${plan.program}`}
                          value={plan.status}
                          onChange={(e) =>
                            onUpdateActionStatus(plan.id, e.target.value as IndicatorStatus)
                          }
                          className={`rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium focus:border-teal-700 focus:outline-none ${STATUS_META[plan.status].badgeText}`}
                        >
                          <option value="hijau">Hijau · Selesai</option>
                          <option value="kuning">Kuning · Berjalan</option>
                          <option value="merah">Merah · Kendala</option>
                        </select>
                      ) : (
                        <StatusIndicator status={plan.status} compact />
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      {canEditInstitution && (
                        <button
                          type="button"
                          onClick={() => onDeleteActionPlan(plan.id)}
                          aria-label={`Hapus rencana ${plan.program}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 transition-colors hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bagian V: Kendala & Kebutuhan Dukungan Yayasan */}
      <section className="overflow-hidden rounded-lg border border-slate-200/90 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-6 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Kendala & Kebutuhan Dukungan Yayasan
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Eskalasi kendala lembaga yang memerlukan keputusan atau fasilitasi Yayasan
            </p>
          </div>
          {canEditInstitution && (
            <button
              type="button"
              onClick={() => setShowSupportForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Catat Kebutuhan Dukungan</span>
            </button>
          )}
        </div>

        {showSupportForm && (
          <form
            onSubmit={handleSupportSubmit}
            className="border-b border-slate-200 bg-slate-50/70 px-6 py-4"
          >
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Permasalahan / kendala..."
                value={newSupport.issue}
                onChange={(e) => setNewSupport({ ...newSupport, issue: e.target.value })}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Dampak terhadap layanan / pembelajaran..."
                value={newSupport.impact}
                onChange={(e) => setNewSupport({ ...newSupport, impact: e.target.value })}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Solusi yang diusulkan lembaga..."
                value={newSupport.proposedSolution}
                onChange={(e) =>
                  setNewSupport({ ...newSupport, proposedSolution: e.target.value })
                }
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Dukungan yayasan yang diharapkan..."
                value={newSupport.foundationSupport}
                onChange={(e) =>
                  setNewSupport({ ...newSupport, foundationSupport: e.target.value })
                }
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSupportForm(false)}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-md bg-teal-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-900"
              >
                Simpan Dukungan
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-200/80">
          {instSupports.length === 0 ? (
            <div className="px-6 py-10 text-center text-[13px] text-slate-500">
              Tidak ada kebutuhan dukungan yayasan yang tercatat untuk {info.shortName}.
            </div>
          ) : (
            instSupports.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 px-6 py-5 sm:flex-row sm:items-start"
              >
                <div className="space-y-1.5 text-[13px] leading-relaxed">
                  <div className="font-semibold text-slate-900">{item.issue}</div>
                  <div className="text-slate-600">
                    <span className="font-medium text-slate-700">Dampak:</span> {item.impact}
                  </div>
                  <div className="text-slate-600">
                    <span className="font-medium text-slate-700">Usulan solusi:</span>{' '}
                    {item.proposedSolution}
                  </div>
                  <div className="text-teal-800">
                    <span className="font-medium">Dukungan yayasan:</span> {item.foundationSupport}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canResolveSupport}
                  onClick={() => onToggleSupportResolved(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 disabled:cursor-not-allowed disabled:opacity-75 ${
                    item.resolved
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.resolved ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Sudah Ditindaklanjuti</span>
                    </>
                  ) : (
                    <>
                      <Circle className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      <span>{canResolveSupport ? 'Tandai Selesai' : 'Menunggu Tindak Lanjut'}</span>
                    </>
                  )}
                </button>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
