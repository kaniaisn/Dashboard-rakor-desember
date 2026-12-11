import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Circle,
  FileDown,
  FileSpreadsheet,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  ActionPlanItem,
  AdditionalNoteItem,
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
  additionalNotes: AdditionalNoteItem[];
  canEditInstitution?: boolean;
  canResolveSupport?: boolean;
  onOpenIndicators: () => void;
  onUpdateInstitutionInfo: (id: InstitutionId, updated: InstitutionInfo) => void;
  onAddActionPlan: (item: Omit<ActionPlanItem, 'id'>) => void;
  onUpdateActionPlan: (updated: ActionPlanItem) => void;
  onUpdateActionStatus: (id: string, status: IndicatorStatus) => void;
  onDeleteActionPlan: (id: string) => void;
  onToggleSupportResolved: (id: string) => void;
  onAddSupportRequest: (item: Omit<SupportRequestItem, 'id'>) => void;
  onUpdateSupportRequest: (updated: SupportRequestItem) => void;
  onDeleteSupportRequest: (id: string) => void;
  onAddAdditionalNote: (item: Omit<AdditionalNoteItem, 'id' | 'updatedAt'>) => void;
  onUpdateAdditionalNote: (updated: AdditionalNoteItem) => void;
  onDeleteAdditionalNote: (id: string) => void;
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
  additionalNotes,
  canEditInstitution = true,
  canResolveSupport = true,
  onOpenIndicators,
  onUpdateInstitutionInfo,
  onAddActionPlan,
  onUpdateActionPlan,
  onUpdateActionStatus,
  onDeleteActionPlan,
  onToggleSupportResolved,
  onAddSupportRequest,
  onUpdateSupportRequest,
  onDeleteSupportRequest,
  onAddAdditionalNote,
  onUpdateAdditionalNote,
  onDeleteAdditionalNote,
  onExportInstitutionJson,
  onOpenReportForInstitution,
}: InstitutionDetailViewProps) {
  const info = institutions[selectedInstitution];
  const instActions = actionPlans.filter((a) => a.institutionId === selectedInstitution);
  const instSupports = supportRequests.filter((s) => s.institutionId === selectedInstitution);
  const instNotes = additionalNotes.filter((n) => n.institutionId === selectedInstitution);

  const indicatorSummary = useMemo(() => {
    const instCells = INDICATORS.map((ind) => cells[makeCellKey(selectedInstitution, ind.id)]).filter(
      Boolean
    );
    return {
      total: instCells.length,
      hijau: instCells.filter((c) => c.status === 'hijau').length,
      kuning: instCells.filter((c) => c.status === 'kuning').length,
      merah: instCells.filter((c) => c.status === 'merah').length,
    };
  }, [cells, selectedInstitution]);

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState<InstitutionInfo>(info);
  const [profileSaved, setProfileSaved] = useState(false);

  const [showActionForm, setShowActionForm] = useState(false);
  const [editingActionId, setEditingActionId] = useState<string | null>(null);
  const [actionDraft, setActionDraft] = useState({
    program: '',
    steps: '',
    pic: '',
    deadline: '',
    evidenceTarget: '',
    status: 'kuning' as IndicatorStatus,
  });

  const [showSupportForm, setShowSupportForm] = useState(false);
  const [editingSupportId, setEditingSupportId] = useState<string | null>(null);
  const [supportDraft, setSupportDraft] = useState({
    issue: '',
    impact: '',
    proposedSolution: '',
    foundationSupport: '',
  });

  const [showNoteForm, setShowNoteForm] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState({
    title: '',
    content: '',
  });

  useEffect(() => {
    setProfileDraft(institutions[selectedInstitution]);
    setEditingProfile(false);
    setProfileSaved(false);
    setShowActionForm(false);
    setEditingActionId(null);
    setShowSupportForm(false);
    setEditingSupportId(null);
    setShowNoteForm(false);
    setEditingNoteId(null);
  }, [selectedInstitution, institutions]);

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

  const addListField = (field: 'strengths' | 'challenges' | 'priorities' | 'advantagesForSpmb') => {
    setProfileDraft((prev) => {
      if (prev[field].length >= 5) return prev;
      return { ...prev, [field]: [...prev[field], ''] };
    });
  };

  const removeListField = (
    field: 'strengths' | 'challenges' | 'priorities' | 'advantagesForSpmb',
    index: number
  ) => {
    setProfileDraft((prev) => {
      if (prev[field].length <= 1) return prev;
      return { ...prev, [field]: prev[field].filter((_, i) => i !== index) };
    });
  };

  const openNewActionForm = () => {
    setEditingActionId(null);
    setActionDraft({
      program: '',
      steps: '',
      pic: '',
      deadline: '',
      evidenceTarget: '',
      status: 'kuning',
    });
    setShowActionForm((prev) => !prev);
  };

  const openEditActionForm = (plan: ActionPlanItem) => {
    setEditingActionId(plan.id);
    setActionDraft({
      program: plan.program,
      steps: plan.steps,
      pic: plan.pic,
      deadline: plan.deadline,
      evidenceTarget: plan.evidenceTarget,
      status: plan.status,
    });
    setShowActionForm(true);
  };

  const handleActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actionDraft.program.trim() || !actionDraft.pic.trim()) return;

    if (editingActionId) {
      onUpdateActionPlan({
        id: editingActionId,
        institutionId: selectedInstitution,
        program: actionDraft.program.trim(),
        steps: actionDraft.steps.trim() || '-',
        pic: actionDraft.pic.trim(),
        deadline: actionDraft.deadline.trim() || '14 Des 2026',
        evidenceTarget: actionDraft.evidenceTarget.trim() || 'Dokumentasi pelaksanaan',
        status: actionDraft.status,
      });
    } else {
      onAddActionPlan({
        institutionId: selectedInstitution,
        program: actionDraft.program.trim(),
        steps: actionDraft.steps.trim() || '-',
        pic: actionDraft.pic.trim(),
        deadline: actionDraft.deadline.trim() || '14 Des 2026',
        evidenceTarget: actionDraft.evidenceTarget.trim() || 'Dokumentasi pelaksanaan',
        status: actionDraft.status,
      });
    }

    setEditingActionId(null);
    setShowActionForm(false);
  };

  const openNewSupportForm = () => {
    setEditingSupportId(null);
    setSupportDraft({
      issue: '',
      impact: '',
      proposedSolution: '',
      foundationSupport: '',
    });
    setShowSupportForm((prev) => !prev);
  };

  const openEditSupportForm = (item: SupportRequestItem) => {
    setEditingSupportId(item.id);
    setSupportDraft({
      issue: item.issue,
      impact: item.impact,
      proposedSolution: item.proposedSolution,
      foundationSupport: item.foundationSupport,
    });
    setShowSupportForm(true);
  };

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportDraft.issue.trim() || !supportDraft.foundationSupport.trim()) return;

    if (editingSupportId) {
      const existing = instSupports.find((s) => s.id === editingSupportId);
      onUpdateSupportRequest({
        id: editingSupportId,
        institutionId: selectedInstitution,
        issue: supportDraft.issue.trim(),
        impact: supportDraft.impact.trim() || '-',
        proposedSolution: supportDraft.proposedSolution.trim() || '-',
        foundationSupport: supportDraft.foundationSupport.trim(),
        resolved: existing?.resolved ?? false,
      });
    } else {
      onAddSupportRequest({
        institutionId: selectedInstitution,
        issue: supportDraft.issue.trim(),
        impact: supportDraft.impact.trim() || '-',
        proposedSolution: supportDraft.proposedSolution.trim() || '-',
        foundationSupport: supportDraft.foundationSupport.trim(),
        resolved: false,
      });
    }

    setEditingSupportId(null);
    setShowSupportForm(false);
  };

  const openNewNoteForm = () => {
    setEditingNoteId(null);
    setNoteDraft({ title: '', content: '' });
    setShowNoteForm((prev) => !prev);
  };

  const openEditNoteForm = (note: AdditionalNoteItem) => {
    setEditingNoteId(note.id);
    setNoteDraft({ title: note.title, content: note.content });
    setShowNoteForm(true);
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteDraft.title.trim() || !noteDraft.content.trim()) return;

    if (editingNoteId) {
      const todayFormatted = new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date());

      onUpdateAdditionalNote({
        id: editingNoteId,
        institutionId: selectedInstitution,
        title: noteDraft.title.trim(),
        content: noteDraft.content.trim(),
        updatedAt: todayFormatted,
      });
    } else {
      onAddAdditionalNote({
        institutionId: selectedInstitution,
        title: noteDraft.title.trim(),
        content: noteDraft.content.trim(),
      });
    }

    setEditingNoteId(null);
    setShowNoteForm(false);
  };

  return (
    <div className="space-y-8">
      {/* Institution Switcher Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="text-[13px] font-medium text-teal-800">
            Evaluasi, Rencana Aksi & Tambahan Laporan · {info.headName}
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-[28px]">
            {info.fullName}
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-slate-600">
            Fokus Penerimaan Murid Baru (SPMB 2027/2028): {info.focusSpmb}
          </p>
        </div>

        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
          <div className="grid w-full grid-cols-3 items-center gap-1 rounded-lg border border-slate-200/80 bg-white p-1 sm:inline-flex sm:w-auto">
            {INSTITUTION_ORDER.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => onSelectInstitution(id)}
                className={`min-h-[44px] rounded-md px-3 py-1.5 text-[14px] font-semibold transition-colors whitespace-nowrap sm:min-h-[38px] sm:px-4 sm:text-[13.5px] ${
                  selectedInstitution === id
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {id}
              </button>
            ))}
          </div>

          {canEditInstitution && (
            <button
              type="button"
              onClick={() => onExportInstitutionJson(selectedInstitution)}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap sm:min-h-[40px] sm:w-auto sm:shrink-0"
            >
              <FileDown className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Berkas {info.shortName} (.json)</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenReportForInstitution(selectedInstitution)}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-md bg-teal-800 px-4 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-teal-900 whitespace-nowrap sm:min-h-[40px] sm:w-auto sm:text-[13px] sm:shrink-0"
          >
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
            <span>Lihat Laporan Siap Cetak</span>
          </button>
        </div>
      </div>

      {/* Slim Indicator Summary Link (Avoids Duplicating the 8-Row Table) */}
      <section className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200/90 bg-white px-4 py-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13.5px] text-slate-700">
          <span className="font-semibold text-slate-900">
            Ringkasan 8 Aspek {info.shortName}:
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700 tabular-nums">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" aria-hidden="true" />
            {indicatorSummary.hijau} Selesai
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 tabular-nums">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" aria-hidden="true" />
            {indicatorSummary.kuning} Sedang Berjalan / Perlu Perhatian
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-red-700 tabular-nums">
            <span className="h-2.5 w-2.5 rounded-full bg-red-600" aria-hidden="true" />
            {indicatorSummary.merah} Kendala Serius
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenIndicators}
          className="inline-flex min-h-[40px] items-center gap-1.5 self-start text-[13.5px] font-semibold text-teal-800 transition-colors hover:text-teal-950 sm:self-auto whitespace-nowrap shrink-0"
        >
          <span>Kembali ke Daftar 8 Aspek</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>

      {/* Bagian II & III: Evaluasi Mutu & Identitas Laporan */}
      <section className="rounded-lg border border-slate-200/90 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Identitas Pelapor & Evaluasi Mutu Lembaga (Bagian II–III)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Poin dapat disesuaikan secara fleksibel (1–5 poin per bagian) mengikuti isi laporan
              lembaga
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
                <span>{editingProfile ? 'Tutup Editor' : 'Edit Profil & Evaluasi'}</span>
              </button>
            )}
          </div>
        </div>

        {editingProfile ? (
          <form onSubmit={handleSaveProfile} className="space-y-6 p-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Nama Kepala Lembaga
                </label>
                <input
                  type="text"
                  required
                  value={profileDraft.headName}
                  onChange={(e) => setProfileDraft({ ...profileDraft, headName: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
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
                  className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Tanggal Laporan
                </label>
                <input
                  type="text"
                  value={profileDraft.reportDate ?? '14 Desember 2026'}
                  onChange={(e) => setProfileDraft({ ...profileDraft, reportDate: e.target.value })}
                  className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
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
                onChange={(e) => setProfileDraft({ ...profileDraft, focusSpmb: e.target.value })}
                className="mt-1.5 w-full rounded-md border border-slate-300 px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {(
                [
                  { field: 'strengths', title: 'Kekuatan Utama Lembaga' },
                  { field: 'challenges', title: 'Permasalahan / Tantangan Utama' },
                  { field: 'priorities', title: 'Prioritas Perbaikan' },
                  { field: 'advantagesForSpmb', title: 'Keunggulan Siap Ditampilkan (SPMB)' },
                ] as const
              ).map(({ field, title }) => (
                <div key={field} className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-800">{title}</span>
                    {profileDraft[field].length < 5 && (
                      <button
                        type="button"
                        onClick={() => addListField(field)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-teal-800 hover:text-teal-950"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                        <span>Tambah poin</span>
                      </button>
                    )}
                  </div>
                  {profileDraft[field].map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="font-mono text-xs text-slate-400 tabular-nums">
                        {idx + 1}.
                      </span>
                      <input
                        type="text"
                        value={item}
                        onChange={(e) => updateListField(field, idx, e.target.value)}
                        placeholder={`Poin ${idx + 1}...`}
                        className="w-full rounded-md border border-slate-300 px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
                      />
                      {profileDraft[field].length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeListField(field, idx)}
                          aria-label={`Hapus poin ${idx + 1}`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-red-700"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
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
            <div className="space-y-6 p-4 sm:p-6">
              <div>
                <div className="text-[13.5px] font-semibold text-slate-900">Kekuatan Utama</div>
                <ol className="mt-2.5 list-decimal space-y-2.5 pl-5 text-[14.5px] leading-relaxed text-slate-700">
                  {info.strengths.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ol>
              </div>
              <div className="border-t border-slate-100 pt-5">
                <div className="text-[13.5px] font-semibold text-teal-800">
                  Keunggulan untuk Penerimaan Murid Baru (SPMB TA 2027/2028)
                </div>
                <ol className="mt-2.5 list-decimal space-y-2.5 pl-5 text-[14.5px] leading-relaxed text-slate-700">
                  {info.advantagesForSpmb.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="space-y-6 p-4 sm:p-6">
              <div>
                <div className="text-[13.5px] font-semibold text-slate-900">
                  Permasalahan atau Tantangan
                </div>
                <ol className="mt-2.5 list-decimal space-y-2.5 pl-5 text-[14.5px] leading-relaxed text-slate-700">
                  {info.challenges.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ol>
              </div>
              <div className="border-t border-slate-100 pt-5">
                <div className="text-[13.5px] font-semibold text-slate-900">
                  Prioritas Perbaikan
                </div>
                <ol className="mt-2.5 list-decimal space-y-2.5 pl-5 text-[14.5px] leading-relaxed text-slate-700">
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-4 sm:px-6">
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
              onClick={openNewActionForm}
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
            <div className="mb-3 text-xs font-semibold text-slate-700">
              {editingActionId ? 'Edit Rencana Aksi' : 'Tambah Rencana Aksi Baru'}
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Nama program / kegiatan..."
                value={actionDraft.program}
                onChange={(e) => setActionDraft({ ...actionDraft, program: e.target.value })}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="PIC (Penanggung jawab)..."
                  value={actionDraft.pic}
                  onChange={(e) => setActionDraft({ ...actionDraft, pic: e.target.value })}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Tenggat (cth: 18 Des 2026)..."
                  value={actionDraft.deadline}
                  onChange={(e) => setActionDraft({ ...actionDraft, deadline: e.target.value })}
                  className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
                />
              </div>
              <input
                type="text"
                placeholder="Langkah nyata yang dilakukan..."
                value={actionDraft.steps}
                onChange={(e) => setActionDraft({ ...actionDraft, steps: e.target.value })}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Indikator / bukti penyelesaian..."
                value={actionDraft.evidenceTarget}
                onChange={(e) =>
                  setActionDraft({ ...actionDraft, evidenceTarget: e.target.value })
                }
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowActionForm(false);
                  setEditingActionId(null);
                }}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-md bg-teal-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-900"
              >
                {editingActionId ? 'Perbarui Rencana' : 'Simpan Rencana'}
              </button>
            </div>
          </form>
        )}

        {/* Mobile Stacked Cards for Action Plans */}
        <div className="divide-y divide-slate-200/80 md:hidden">
          {instActions.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500">
              Belum ada rencana aksi tercatat untuk lembaga ini.
            </div>
          ) : (
            instActions.map((plan) => (
              <article key={plan.id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-[15px] font-semibold leading-snug text-slate-900">
                    {plan.program}
                  </h3>
                  {canEditInstitution && (
                    <div className="inline-flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditActionForm(plan)}
                        aria-label={`Edit rencana ${plan.program}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteActionPlan(plan.id)}
                        aria-label={`Hapus rencana ${plan.program}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded text-slate-500 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  {canEditInstitution ? (
                    <select
                      aria-label={`Ubah status ${plan.program}`}
                      value={plan.status}
                      onChange={(e) =>
                        onUpdateActionStatus(plan.id, e.target.value as IndicatorStatus)
                      }
                      className={`min-h-[40px] w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-[13.5px] font-medium focus:border-teal-700 focus:outline-none ${STATUS_META[plan.status].badgeText}`}
                    >
                      <option value="hijau">Hijau · Selesai</option>
                      <option value="kuning">Kuning · Sedang Berjalan</option>
                      <option value="merah">Merah · Kendala</option>
                    </select>
                  ) : (
                    <StatusIndicator status={plan.status} compact />
                  )}
                </div>

                <p className="text-[14px] leading-relaxed text-slate-700">{plan.steps}</p>

                <div className="space-y-1 border-t border-slate-100 pt-2.5 text-[13px] text-slate-600">
                  <div>
                    <span className="font-semibold text-slate-800">Penanggung Jawab:</span>{' '}
                    {plan.pic}
                    <span className="mx-1.5 text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-slate-700 tabular-nums">{plan.deadline}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Bukti target:</span>{' '}
                    {plan.evidenceTarget}
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[780px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-[13px] font-semibold text-slate-700">
                <th className="w-[24%] px-5 py-3.5">Program / Kegiatan</th>
                <th className="w-[28%] px-5 py-3.5">Langkah Nyata</th>
                <th className="w-[16%] px-5 py-3.5">Penanggung Jawab</th>
                <th className="w-[14%] px-5 py-3.5">Batas Waktu</th>
                <th className="w-[18%] px-5 py-3.5">Status</th>
                {canEditInstitution && <th className="w-[10%] px-5 py-3.5 text-right">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 text-[14px]">
              {instActions.length === 0 ? (
                <tr>
                  <td
                    colSpan={canEditInstitution ? 6 : 5}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Belum ada rencana aksi tercatat untuk lembaga ini.
                  </td>
                </tr>
              ) : (
                instActions.map((plan) => (
                  <tr key={plan.id} className="align-top hover:bg-slate-50/50">
                    <td className="px-5 py-4 font-semibold text-slate-900">
                      <div>{plan.program}</div>
                      <div className="mt-1.5 text-[13px] font-normal text-slate-600">
                        Bukti target: {plan.evidenceTarget}
                      </div>
                    </td>
                    <td className="px-5 py-4 leading-relaxed text-slate-700">{plan.steps}</td>
                    <td className="px-5 py-4 text-[13.5px] font-medium text-slate-800">
                      {plan.pic}
                    </td>
                    <td className="px-5 py-4 font-mono text-[13px] text-slate-700 tabular-nums">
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
                          <option value="kuning">Kuning · Sedang Berjalan</option>
                          <option value="merah">Merah · Kendala</option>
                        </select>
                      ) : (
                        <StatusIndicator status={plan.status} compact />
                      )}
                    </td>
                    {canEditInstitution && (
                      <td className="px-5 py-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditActionForm(plan)}
                            aria-label={`Edit rencana ${plan.program}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteActionPlan(plan.id)}
                            aria-label={`Hapus rencana ${plan.program}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-400 transition-colors hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bagian V: Kendala & Kebutuhan Dukungan Yayasan */}
      <section className="overflow-hidden rounded-lg border border-slate-200/90 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Kendala & Kebutuhan Dukungan Yayasan ({instSupports.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Eskalasi kendala lembaga yang memerlukan keputusan atau fasilitasi Yayasan
            </p>
          </div>
          {canEditInstitution && (
            <button
              type="button"
              onClick={openNewSupportForm}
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
            <div className="mb-3 text-xs font-semibold text-slate-700">
              {editingSupportId ? 'Edit Catatan Kendala & Dukungan' : 'Catat Kendala & Dukungan Baru'}
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Permasalahan / kendala..."
                value={supportDraft.issue}
                onChange={(e) => setSupportDraft({ ...supportDraft, issue: e.target.value })}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Dampak terhadap layanan / pembelajaran..."
                value={supportDraft.impact}
                onChange={(e) => setSupportDraft({ ...supportDraft, impact: e.target.value })}
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Solusi yang diusulkan lembaga..."
                value={supportDraft.proposedSolution}
                onChange={(e) =>
                  setSupportDraft({ ...supportDraft, proposedSolution: e.target.value })
                }
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Dukungan yayasan yang diharapkan..."
                value={supportDraft.foundationSupport}
                onChange={(e) =>
                  setSupportDraft({ ...supportDraft, foundationSupport: e.target.value })
                }
                className="rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowSupportForm(false);
                  setEditingSupportId(null);
                }}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-md bg-teal-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-900"
              >
                {editingSupportId ? 'Perbarui Dukungan' : 'Simpan Dukungan'}
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-200/80">
          {instSupports.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-slate-500">
              Tidak ada kebutuhan dukungan yayasan yang tercatat untuk {info.shortName}.
            </div>
          ) : (
            instSupports.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-4 px-4 py-4 sm:flex-row sm:items-start sm:px-6 sm:py-5"
              >
                <div className="space-y-2 text-[14.5px] leading-relaxed">
                  <div className="font-semibold text-slate-900">{item.issue}</div>
                  <div className="text-slate-700">
                    <span className="font-semibold text-slate-800">Dampak:</span> {item.impact}
                  </div>
                  <div className="text-slate-700">
                    <span className="font-semibold text-slate-800">Usulan solusi:</span>{' '}
                    {item.proposedSolution}
                  </div>
                  <div className="text-teal-900">
                    <span className="font-semibold">Dukungan yayasan yang diharapkan:</span>{' '}
                    {item.foundationSupport}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {canResolveSupport ? (
                    <button
                      type="button"
                      onClick={() => onToggleSupportResolved(item.id)}
                      className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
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
                          <span>Tandai Selesai</span>
                        </>
                      )}
                    </button>
                  ) : (
                    <span
                      className={`inline-flex items-center gap-1.5 text-[13px] font-semibold whitespace-nowrap shrink-0 ${
                        item.resolved ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {item.resolved ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>Sudah Ditindaklanjuti</span>
                        </>
                      ) : (
                        <>
                          <Circle className="h-4 w-4 text-amber-500" aria-hidden="true" />
                          <span>Menunggu Tindak Lanjut</span>
                        </>
                      )}
                    </span>
                  )}

                  {canEditInstitution && (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditSupportForm(item)}
                        aria-label={`Edit kendala ${item.issue}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSupportRequest(item.id)}
                        aria-label={`Hapus kendala ${item.issue}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded text-slate-400 transition-colors hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Bagian Tambahan: Catatan & Lampiran Khusus Laporan Lembaga */}
      <section className="overflow-hidden rounded-lg border border-slate-200/90 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-4 py-4 sm:px-6">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Catatan & Lampiran Tambahan Laporan ({instNotes.length})
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Tambahan khusus dari laporan {info.shortName} di luar 8 indikator (program khusus,
              sarpras, atau catatan penting lainnya)
            </p>
          </div>
          {canEditInstitution && (
            <button
              type="button"
              onClick={openNewNoteForm}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Tambah Catatan / Lampiran</span>
            </button>
          )}
        </div>

        {showNoteForm && (
          <form
            onSubmit={handleNoteSubmit}
            className="space-y-3 border-b border-slate-200 bg-slate-50/70 px-6 py-4"
          >
            <div className="text-xs font-semibold text-slate-700">
              {editingNoteId ? 'Edit Catatan Tambahan' : 'Tambah Catatan / Lampiran Baru'}
            </div>
            <input
              type="text"
              required
              placeholder="Judul bagian tambahan (cth: Usulan Pengadaan Sarpras / Catatan Khusus Siswa)..."
              value={noteDraft.title}
              onChange={(e) => setNoteDraft({ ...noteDraft, title: e.target.value })}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
            />
            <textarea
              rows={3}
              required
              placeholder="Uraian lengkap tambahan laporan dari lembaga..."
              value={noteDraft.content}
              onChange={(e) => setNoteDraft({ ...noteDraft, content: e.target.value })}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-[13px] text-slate-900 focus:border-teal-700 focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowNoteForm(false);
                  setEditingNoteId(null);
                }}
                className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                className="rounded-md bg-teal-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-900"
              >
                {editingNoteId ? 'Perbarui Catatan' : 'Simpan Catatan'}
              </button>
            </div>
          </form>
        )}

        <div className="divide-y divide-slate-200/80">
          {instNotes.length === 0 ? (
            <div className="px-6 py-10 text-center text-[13px] text-slate-500">
              Belum ada catatan atau lampiran tambahan untuk {info.shortName}. Jika ada poin ekstra
              dalam laporan lembaga, Anda dapat menambahkannya di sini.
            </div>
          ) : (
            instNotes.map((note) => (
              <div
                key={note.id}
                className="flex flex-col justify-between gap-4 px-4 py-4 sm:flex-row sm:items-start sm:px-6 sm:py-5"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[15px] font-semibold text-slate-900">{note.title}</span>
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      · {note.updatedAt}
                    </span>
                  </div>
                  <p className="whitespace-pre-line text-[14px] leading-relaxed text-slate-700">
                    {note.content}
                  </p>
                </div>

                {canEditInstitution && (
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditNoteForm(note)}
                      aria-label={`Edit catatan ${note.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-800"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAdditionalNote(note.id)}
                      aria-label={`Hapus catatan ${note.title}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded text-slate-400 transition-colors hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
