import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Building2,
  CalendarCheck,
  Download,
  FileSpreadsheet,
  LayoutGrid,
  Menu,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react';
import {
  ActionPlanItem,
  CellRecord,
  IndicatorStatus,
  InstitutionId,
  InstitutionInfo,
  InstitutionSubmissionPayload,
  MonitoringState,
  SupportRequestItem,
} from './types/monitoring';
import {
  INDICATORS,
  INITIAL_MONITORING_STATE,
  STATUS_META,
  STORAGE_KEY,
  makeCellKey,
} from './data/monitoringData';
import { MatrixView } from './components/MatrixView';
import { InstitutionDetailView } from './components/InstitutionDetailView';
import { TimelineMonitoringView } from './components/TimelineMonitoringView';
import { ReportView } from './components/ReportView';
import { GuidelinesView } from './components/GuidelinesView';
import { CellInspectorDrawer } from './components/CellInspectorDrawer';

type NavTab = 'matrix' | 'institution' | 'timeline' | 'report' | 'guidelines';

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'matrix', label: 'Matriks Pemantauan', icon: LayoutGrid },
  { id: 'institution', label: 'Detail Lembaga', icon: Building2 },
  { id: 'timeline', label: 'Alur & Progres', icon: CalendarCheck },
  { id: 'report', label: 'Laporan Tertulis', icon: FileSpreadsheet },
  { id: 'guidelines', label: 'Panduan & SPMB', icon: BookOpen },
];

const INSTITUTION_IDS: InstitutionId[] = ['TKQ', 'SDIT', 'MDTU'];

function loadInitialState(): MonitoringState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_MONITORING_STATE;
    const parsed = JSON.parse(raw) as MonitoringState;
    if (parsed && parsed.cells && parsed.institutions && parsed.stages) {
      return parsed;
    }
    return INITIAL_MONITORING_STATE;
  } catch {
    return INITIAL_MONITORING_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<MonitoringState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<NavTab>('matrix');
  const [selectedInstitution, setSelectedInstitution] = useState<InstitutionId>('TKQ');
  const [activeCellKey, setActiveCellKey] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importNotice, setImportNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  const handleSelectCell = (institutionId: InstitutionId, indicatorId: string) => {
    setActiveCellKey(makeCellKey(institutionId, indicatorId));
  };

  const handleSaveCell = (updated: CellRecord) => {
    const key = makeCellKey(updated.institutionId, updated.indicatorId);
    setState((prev) => ({
      ...prev,
      cells: {
        ...prev.cells,
        [key]: updated,
      },
    }));
  };

  const handleQuickStatusChange = (
    institutionId: InstitutionId,
    indicatorId: string,
    status: IndicatorStatus
  ) => {
    const key = makeCellKey(institutionId, indicatorId);
    const todayFormatted = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date());

    setState((prev) => {
      const existing = prev.cells[key];
      if (!existing) return prev;
      return {
        ...prev,
        cells: {
          ...prev.cells,
          [key]: {
            ...existing,
            status,
            lastUpdated: todayFormatted,
          },
        },
      };
    });
  };

  const handleOpenInstitution = (institutionId: InstitutionId) => {
    setSelectedInstitution(institutionId);
    setActiveTab('institution');
    setMobileMenuOpen(false);
  };

  const handleUpdateInstitutionInfo = (id: InstitutionId, updated: InstitutionInfo) => {
    setState((prev) => ({
      ...prev,
      institutions: {
        ...prev.institutions,
        [id]: updated,
      },
    }));
  };

  const handleExportInstitutionJson = (institutionId: InstitutionId) => {
    const payload: InstitutionSubmissionPayload = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      institutionId,
      institution: state.institutions[institutionId],
      cells: INDICATORS.map((ind) => state.cells[makeCellKey(institutionId, ind.id)]).filter(
        Boolean
      ),
      actionPlans: state.actionPlans.filter((a) => a.institutionId === institutionId),
      supportRequests: state.supportRequests.filter((s) => s.institutionId === institutionId),
      weeklyUpdates: state.weeklyUpdates.filter((w) => w.institutionId === institutionId),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `laporan-rakor-${institutionId.toLowerCase()}-desember-2026.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as InstitutionSubmissionPayload;

      if (
        !parsed ||
        parsed.schemaVersion !== 1 ||
        !INSTITUTION_IDS.includes(parsed.institutionId) ||
        !Array.isArray(parsed.cells)
      ) {
        setImportNotice({
          type: 'error',
          text: 'Format berkas tidak sesuai. Gunakan file .json yang diunduh dari dashboard lembaga.',
        });
        return;
      }

      const instId = parsed.institutionId;

      setState((prev) => {
        const nextCells = { ...prev.cells };
        for (const cell of parsed.cells) {
          if (cell.institutionId === instId && cell.indicatorId) {
            nextCells[makeCellKey(instId, cell.indicatorId)] = cell;
          }
        }

        const otherActions = prev.actionPlans.filter((a) => a.institutionId !== instId);
        const importedActions = (parsed.actionPlans ?? []).filter(
          (a) => a.institutionId === instId
        );

        const otherSupports = prev.supportRequests.filter((s) => s.institutionId !== instId);
        const importedSupports = (parsed.supportRequests ?? []).filter(
          (s) => s.institutionId === instId
        );

        const otherWeekly = prev.weeklyUpdates.filter((w) => w.institutionId !== instId);
        const importedWeekly = (parsed.weeklyUpdates ?? []).filter(
          (w) => w.institutionId === instId
        );

        return {
          ...prev,
          institutions: {
            ...prev.institutions,
            [instId]: parsed.institution ?? prev.institutions[instId],
          },
          cells: nextCells,
          actionPlans: [...importedActions, ...otherActions],
          supportRequests: [...importedSupports, ...otherSupports],
          weeklyUpdates: [...importedWeekly, ...otherWeekly],
        };
      });

      setImportNotice({
        type: 'success',
        text: `Laporan ${instId} berhasil digabungkan ke dashboard Ketua Yayasan.`,
      });
      setTimeout(() => setImportNotice(null), 5000);
    } catch {
      setImportNotice({
        type: 'error',
        text: 'Gagal membaca berkas JSON. Pastikan file tidak rusak.',
      });
    }
  };

  const handleAddActionPlan = (item: Omit<ActionPlanItem, 'id'>) => {
    const newItem: ActionPlanItem = {
      ...item,
      id: `ap-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      actionPlans: [newItem, ...prev.actionPlans],
    }));
  };

  const handleUpdateActionStatus = (id: string, status: IndicatorStatus) => {
    setState((prev) => ({
      ...prev,
      actionPlans: prev.actionPlans.map((p) => (p.id === id ? { ...p, status } : p)),
    }));
  };

  const handleDeleteActionPlan = (id: string) => {
    setState((prev) => ({
      ...prev,
      actionPlans: prev.actionPlans.filter((p) => p.id !== id),
    }));
  };

  const handleToggleSupportResolved = (id: string) => {
    setState((prev) => ({
      ...prev,
      supportRequests: prev.supportRequests.map((s) =>
        s.id === id ? { ...s, resolved: !s.resolved } : s
      ),
    }));
  };

  const handleAddSupportRequest = (item: Omit<SupportRequestItem, 'id'>) => {
    const newItem: SupportRequestItem = {
      ...item,
      id: `sr-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      supportRequests: [newItem, ...prev.supportRequests],
    }));
  };

  const handleToggleDeliverable = (stageId: string, deliverableId: string) => {
    setState((prev) => ({
      ...prev,
      stages: prev.stages.map((stage) => {
        if (stage.id !== stageId) return stage;
        const updatedDeliverables = stage.deliverables.map((d) =>
          d.id === deliverableId ? { ...d, done: !d.done } : d
        );
        const allDone = updatedDeliverables.every((d) => d.done);
        return {
          ...stage,
          deliverables: updatedDeliverables,
          completed: allDone,
        };
      }),
    }));
  };

  const handleToggleStageCompleted = (stageId: string) => {
    setState((prev) => ({
      ...prev,
      stages: prev.stages.map((stage) => {
        if (stage.id !== stageId) return stage;
        const nextCompleted = !stage.completed;
        return {
          ...stage,
          completed: nextCompleted,
          deliverables: stage.deliverables.map((d) => ({ ...d, done: nextCompleted })),
        };
      }),
    }));
  };

  const handleAddWeeklyUpdate = (update: {
    date: string;
    institutionId: InstitutionId;
    author: string;
    progress: string;
    blocker: string;
  }) => {
    setState((prev) => ({
      ...prev,
      weeklyUpdates: [
        {
          id: `wu-${Date.now()}`,
          ...update,
        },
        ...prev.weeklyUpdates,
      ],
    }));
  };

  const handleExportCsv = () => {
    const headers = [
      'No',
      'Indikator',
      'Lembaga',
      'Status',
      'Keterangan Status',
      'Ringkasan Kondisi',
      'Tindak Lanjut',
      'PIC',
      'Tenggat',
      'Bukti Pelaksanaan',
      'Catatan Ketua Yayasan',
      'Pembaruan Terakhir',
    ];

    const escapeCsv = (val: string) => `"${val.replace(/"/g, '""')}"`;

    const rows: string[] = [headers.map(escapeCsv).join(',')];
    for (const indicator of INDICATORS) {
      for (const instId of INSTITUTION_IDS) {
        const cell = state.cells[makeCellKey(instId, indicator.id)];
        if (!cell) continue;
        rows.push(
          [
            String(indicator.order),
            indicator.label,
            instId,
            STATUS_META[cell.status].label,
            STATUS_META[cell.status].shortText,
            cell.summary,
            cell.actionRequired,
            cell.pic,
            cell.deadline,
            cell.evidence,
            cell.reviewerNote,
            cell.lastUpdated,
          ]
            .map(escapeCsv)
            .join(',')
        );
      }
    }

    const csvContent = '\uFEFF' + rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'yalesen-matriks-pemantauan-desember-2026.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleResetData = () => {
    setState(INITIAL_MONITORING_STATE);
    localStorage.removeItem(STORAGE_KEY);
    setConfirmReset(false);
    setActiveCellKey(null);
  };

  const activeCell = activeCellKey ? state.cells[activeCellKey] ?? null : null;
  const activeIndicator = activeCell
    ? INDICATORS.find((ind) => ind.id === activeCell.indicatorId) ?? null
    : null;
  const activeInstitution = activeCell
    ? state.institutions[activeCell.institutionId] ?? null
    : null;

  const currentBreadcrumb = (() => {
    switch (activeTab) {
      case 'matrix':
        return 'Matriks 8 Indikator';
      case 'institution':
        return `Detail Lembaga / ${selectedInstitution}`;
      case 'timeline':
        return 'Alur & Progres Mingguan';
      case 'report':
        return 'Laporan Tertulis Lembaga';
      case 'guidelines':
        return 'Panduan & Target SPMB';
    }
  })();

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        {/* Brand Block */}
        <div className="border-b border-slate-200 px-5 py-4">
          <div className="font-display text-base font-bold tracking-tight text-slate-900">
            YALESEN Monitor
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Yayasan Lebah Sentolo</div>
        </div>

        {/* Navigation */}
        <nav className="space-y-1 px-3 py-4" aria-label="Menu utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-teal-50 text-teal-900'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-teal-800' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Institution Jump + Import */}
        <div className="border-t border-slate-200 px-5 py-4">
          <div className="text-[11px] font-semibold text-slate-500">Satuan Pendidikan</div>
          <div className="mt-2 space-y-1">
            {INSTITUTION_IDS.map((instId) => {
              const isCurrent = activeTab === 'institution' && selectedInstitution === instId;
              return (
                <button
                  key={instId}
                  type="button"
                  onClick={() => handleOpenInstitution(instId)}
                  className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-xs transition-colors ${
                    isCurrent
                      ? 'bg-slate-100 font-semibold text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <span className="truncate">{state.institutions[instId].fullName}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Impor Laporan (.json)</span>
            </button>
            <p className="mt-1.5 text-[11px] leading-snug text-slate-500">
              Gabungkan berkas kiriman Kepala TKQ, SDIT, atau MDTU.
            </p>
          </div>
        </div>
      </div>

      {/* Footer Utility: Chairman identity & Reset */}
      <div className="border-t border-slate-200 px-5 py-4">
        <div className="text-xs font-medium text-slate-900">Yati Supriati, SKM., M.Pd.</div>
        <div className="text-[11px] text-slate-500">Ketua Yayasan · Pemantauan Jarak Jauh</div>

        <div className="mt-3 pt-3 border-t border-slate-100">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 transition-colors hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset ke Data Awal RAKOR</span>
            </button>
          ) : (
            <div className="space-y-2 rounded-md border border-slate-200 bg-slate-50 p-2.5">
              <p className="text-[11px] text-slate-700">
                Kembalikan semua status ke kondisi awal RAKOR 5 Des 2026?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetData}
                  className="rounded bg-red-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-red-700"
                >
                  Ya, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="no-print hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
          <div className="sticky top-0 h-screen overflow-y-auto">{sidebarContent}</div>
        </aside>

        {/* Mobile Drawer Sidebar */}
        {mobileMenuOpen && (
          <div
            className="no-print fixed inset-0 z-40 flex bg-slate-900/30 lg:hidden"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMobileMenuOpen(false);
            }}
          >
            <aside className="relative h-full w-72 max-w-[85vw] border-r border-slate-200 bg-white shadow-xl">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Tutup menu navigasi"
                className="absolute right-3 top-3.5 flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Bar */}
          <header className="no-print sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xs sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka menu navigasi"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500">
                <span className="hidden font-medium text-slate-700 sm:inline whitespace-nowrap shrink-0">
                  RAKOR 5 Desember 2026
                </span>
                <span className="hidden sm:inline" aria-hidden="true">
                  /
                </span>
                <span className="truncate font-medium text-slate-900">{currentBreadcrumb}</span>
              </div>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center gap-1.5 rounded-md bg-teal-800 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-teal-900 whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unduh CSV Matriks</span>
              </button>
            </div>
          </header>

          {/* Main Viewport */}
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />

            {importNotice && (
              <div
                role="status"
                className={`mb-5 flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-xs ${
                  importNotice.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-red-200 bg-red-50 text-red-900'
                }`}
              >
                <span>{importNotice.text}</span>
                <button
                  type="button"
                  onClick={() => setImportNotice(null)}
                  className="font-medium underline"
                >
                  Tutup
                </button>
              </div>
            )}

            {activeTab === 'matrix' && (
              <MatrixView
                cells={state.cells}
                stages={state.stages}
                onSelectCell={handleSelectCell}
                onQuickStatusChange={handleQuickStatusChange}
                onOpenInstitution={handleOpenInstitution}
                onOpenTimeline={() => setActiveTab('timeline')}
              />
            )}

            {activeTab === 'institution' && (
              <InstitutionDetailView
                selectedInstitution={selectedInstitution}
                onSelectInstitution={setSelectedInstitution}
                institutions={state.institutions}
                cells={state.cells}
                actionPlans={state.actionPlans}
                supportRequests={state.supportRequests}
                onSelectCell={handleSelectCell}
                onUpdateInstitutionInfo={handleUpdateInstitutionInfo}
                onAddActionPlan={handleAddActionPlan}
                onUpdateActionStatus={handleUpdateActionStatus}
                onDeleteActionPlan={handleDeleteActionPlan}
                onToggleSupportResolved={handleToggleSupportResolved}
                onAddSupportRequest={handleAddSupportRequest}
                onExportInstitutionJson={handleExportInstitutionJson}
                onOpenReportForInstitution={(id) => {
                  setSelectedInstitution(id);
                  setActiveTab('report');
                }}
              />
            )}

            {activeTab === 'timeline' && (
              <TimelineMonitoringView
                stages={state.stages}
                weeklyUpdates={state.weeklyUpdates}
                onToggleDeliverable={handleToggleDeliverable}
                onToggleStageCompleted={handleToggleStageCompleted}
                onAddWeeklyUpdate={handleAddWeeklyUpdate}
              />
            )}

            {activeTab === 'report' && (
              <ReportView
                initialInstitution={selectedInstitution}
                institutions={state.institutions}
                cells={state.cells}
                actionPlans={state.actionPlans}
                supportRequests={state.supportRequests}
                onExportCsv={handleExportCsv}
                onExportInstitutionJson={handleExportInstitutionJson}
              />
            )}

            {activeTab === 'guidelines' && <GuidelinesView />}
          </main>
        </div>
      </div>

      {/* Cell Detail & Status Editor Drawer */}
      <CellInspectorDrawer
        cell={activeCell}
        indicator={activeIndicator}
        institution={activeInstitution}
        onClose={() => setActiveCellKey(null)}
        onSave={handleSaveCell}
      />
    </div>
  );
}
