import { useEffect, useRef, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import {
  BookOpen,
  Building2,
  CalendarCheck,
  Download,
  FileSpreadsheet,
  KeyRound,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  RotateCcw,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  ActionPlanItem,
  AdditionalNoteItem,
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
  makeCellKey,
} from './data/monitoringData';
import { exportMatrixToCsv, exportMatrixToExcel } from './utils/exportReports';
import { auth, googleProvider } from './firebase';
import {
  WorkspaceMember,
  fetchCurrentMember,
  isBootstrapAdminEmail,
  redeemInviteCode,
  saveCellToFirestore,
  saveInstitutionInfoToFirestore,
  saveInstitutionLogsToFirestore,
  saveTimelineToFirestore,
  seedInitialDatabaseIfNeeded,
  subscribeToMonitoringState,
  syncSingleInstitutionToFirestore,
} from './services/firestoreSync';
import { AuthGate } from './components/AuthGate';
import { TeamAccessModal } from './components/TeamAccessModal';
import { MatrixView } from './components/MatrixView';
import { InstitutionDetailView } from './components/InstitutionDetailView';
import { TimelineMonitoringView } from './components/TimelineMonitoringView';
import { ReportView } from './components/ReportView';
import { GuidelinesView } from './components/GuidelinesView';
import { CellInspectorDrawer } from './components/CellInspectorDrawer';

type NavTab = 'matrix' | 'institution' | 'timeline' | 'report' | 'guidelines';

const NAV_ITEMS: { id: NavTab; label: string; mobileLabel: string; icon: typeof LayoutGrid }[] = [
  { id: 'matrix', label: 'Ringkasan Lembaga', mobileLabel: 'Ringkasan', icon: LayoutGrid },
  { id: 'institution', label: 'Evaluasi & Rencana Aksi', mobileLabel: 'Evaluasi', icon: Building2 },
  { id: 'timeline', label: 'Jadwal & Progres', mobileLabel: 'Jadwal', icon: CalendarCheck },
  { id: 'report', label: 'Laporan Siap Cetak', mobileLabel: 'Laporan', icon: FileSpreadsheet },
  { id: 'guidelines', label: 'Panduan Yayasan', mobileLabel: 'Panduan', icon: BookOpen },
];

const INSTITUTION_IDS: InstitutionId[] = ['TKQ', 'SDIT', 'MDTU'];

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [member, setMember] = useState<WorkspaceMember | null>(null);
  const [authActionLoading, setAuthActionLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [syncError, setSyncError] = useState<Error | null>(null);

  const [state, setState] = useState<MonitoringState>(INITIAL_MONITORING_STATE);
  const [activeTab, setActiveTab] = useState<NavTab>('matrix');
  const [selectedInstitution, setSelectedInstitution] = useState<InstitutionId>('TKQ');
  const [activeCellKey, setActiveCellKey] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);
  const [importNotice, setImportNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const tkqAutoSyncedRef = useRef(false);
  const mdtuAutoSyncedRef = useRef(false);

  // Listen to Firebase Auth state (non-blocking — dashboard opens immediately)
  useEffect(() => {
    let active = true;
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      setAuthError(null);

      if (!nextUser) {
        setMember(null);
        return;
      }

      try {
        const fetched = await fetchCurrentMember(nextUser);
        if (!active) return;
        setMember(fetched);
        if (fetched) {
          setAuthModalOpen(false);
          if (fetched.role !== 'ketua') {
            setSelectedInstitution(fetched.role);
          }
        }
      } catch {
        // Keep dashboard usable locally even if member lookup fails
      }
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  // Subscribe immediately to live Firestore data (no login wall required to view)
  useEffect(() => {
    const unsubscribe = subscribeToMonitoringState(
      (updater) => setState(updater),
      () => setCloudReady(true),
      () => {
        // Fallback gracefully to local/initial state if offline or unseeded
      }
    );
    return unsubscribe;
  }, []);

  // Auto-seed Firestore once when Admin IT signs in, and sync TKQ report if placeholder is still active
  useEffect(() => {
    if (!user || !member) return;
    if (member.role !== 'ketua' && !isBootstrapAdminEmail(user.email)) return;

    void seedInitialDatabaseIfNeeded(user.uid, false).catch(() => {});

    if (!cloudReady || tkqAutoSyncedRef.current) return;
    const currentTkqHead = state.institutions.TKQ?.headName ?? '';
    const isOldPlaceholder =
      currentTkqHead === 'Kepala KB-TKQ Rumah Qur’an Temi' ||
      currentTkqHead === "Kepala KB-TKQ Rumah Qur'an Temi";

    if (isOldPlaceholder) {
      tkqAutoSyncedRef.current = true;
      void syncSingleInstitutionToFirestore('TKQ', INITIAL_MONITORING_STATE, user.uid)
        .then((updated) => {
          if (updated) {
            try {
              localStorage.setItem('yalesen_tkq_des2026_notes_v2', '1');
            } catch {
              // ignore storage errors
            }
            setImportNotice({
              type: 'success',
              text: "Laporan resmi TKQ Rumah Qur'an Temi (09 Des 2026) beserta seluruh lampiran tambahan berhasil disinkronkan ke Firebase.",
            });
            setTimeout(() => setImportNotice(null), 6000);
          }
        })
        .catch(() => {});
      return;
    }

    const hasFullTkqNotes = state.additionalNotes.some((n) => n.id === 'an-tkq-4');
    let alreadyBackfilled = false;
    try {
      alreadyBackfilled = localStorage.getItem('yalesen_tkq_des2026_notes_v2') === '1';
    } catch {
      alreadyBackfilled = false;
    }

    if (!hasFullTkqNotes && !alreadyBackfilled) {
      tkqAutoSyncedRef.current = true;
      const defaultTkqNotes = INITIAL_MONITORING_STATE.additionalNotes.filter(
        (n) => n.institutionId === 'TKQ'
      );
      const customTkqNotes = state.additionalNotes.filter(
        (n) =>
          n.institutionId === 'TKQ' &&
          !defaultTkqNotes.some((def) => def.id === n.id)
      );
      const otherInstNotes = state.additionalNotes.filter((n) => n.institutionId !== 'TKQ');
      const mergedNotes = [...defaultTkqNotes, ...customTkqNotes, ...otherInstNotes];

      void saveInstitutionLogsToFirestore(
        'TKQ',
        state.actionPlans,
        state.supportRequests,
        state.weeklyUpdates,
        user.uid,
        mergedNotes
      )
        .then(() => {
          try {
            localStorage.setItem('yalesen_tkq_des2026_notes_v2', '1');
          } catch {
            // ignore storage errors
          }
          setImportNotice({
            type: 'success',
            text: "Seluruh catatan & lampiran lengkap TKQ (Bagian I, III, & bukti SPMB) berhasil diperbarui ke Firebase.",
          });
          setTimeout(() => setImportNotice(null), 6000);
        })
        .catch(() => {});
    }
  }, [
    user,
    member,
    cloudReady,
    state.institutions.TKQ?.headName,
    state.additionalNotes,
    state.actionPlans,
    state.supportRequests,
    state.weeklyUpdates,
  ]);

  // Auto-sync official MDTU December 2026 report once when Admin IT signs in (never touches TKQ or SDIT)
  useEffect(() => {
    if (!user || !member) return;
    if (member.role !== 'ketua' && !isBootstrapAdminEmail(user.email)) return;
    if (!cloudReady || mdtuAutoSyncedRef.current) return;

    const currentMdtuHead = state.institutions.MDTU?.headName ?? '';
    const isOldMdtuPlaceholder =
      currentMdtuHead === 'Kepala MDTU Qur’ani Temi' ||
      currentMdtuHead === "Kepala MDTU Qur'ani Temi";

    if (isOldMdtuPlaceholder) {
      mdtuAutoSyncedRef.current = true;
      void syncSingleInstitutionToFirestore('MDTU', INITIAL_MONITORING_STATE, user.uid)
        .then((updated) => {
          if (updated) {
            try {
              localStorage.setItem('yalesen_mdtu_des2026_notes_v1', '1');
            } catch {
              // ignore storage errors
            }
            setImportNotice({
              type: 'success',
              text: "Laporan resmi MDTU Qur'an Temi (11 Des 2026 — Kepala Sekolah: Mar'atus Solikha) beserta seluruh lampiran berhasil disinkronkan ke Firebase.",
            });
            setTimeout(() => setImportNotice(null), 6000);
          }
        })
        .catch(() => {});
      return;
    }

    const hasFullMdtuNotes = state.additionalNotes.some((n) => n.id === 'an-mdtu-4');
    let alreadyBackfilledMdtu = false;
    try {
      alreadyBackfilledMdtu = localStorage.getItem('yalesen_mdtu_des2026_notes_v1') === '1';
    } catch {
      alreadyBackfilledMdtu = false;
    }

    if (!hasFullMdtuNotes && !alreadyBackfilledMdtu) {
      mdtuAutoSyncedRef.current = true;
      const defaultMdtuNotes = INITIAL_MONITORING_STATE.additionalNotes.filter(
        (n) => n.institutionId === 'MDTU'
      );
      const customMdtuNotes = state.additionalNotes.filter(
        (n) =>
          n.institutionId === 'MDTU' &&
          !defaultMdtuNotes.some((def) => def.id === n.id)
      );
      const otherInstNotes = state.additionalNotes.filter((n) => n.institutionId !== 'MDTU');
      const mergedNotes = [...defaultMdtuNotes, ...customMdtuNotes, ...otherInstNotes];

      void saveInstitutionLogsToFirestore(
        'MDTU',
        state.actionPlans,
        state.supportRequests,
        state.weeklyUpdates,
        user.uid,
        mergedNotes
      )
        .then(() => {
          try {
            localStorage.setItem('yalesen_mdtu_des2026_notes_v1', '1');
          } catch {
            // ignore storage errors
          }
          setImportNotice({
            type: 'success',
            text: "Seluruh catatan & lampiran lengkap MDTU (Bagian I, III, & kendala fasilitas) berhasil diperbarui ke Firebase.",
          });
          setTimeout(() => setImportNotice(null), 6000);
        })
        .catch(() => {});
    }
  }, [
    user,
    member,
    cloudReady,
    state.institutions.MDTU?.headName,
    state.additionalNotes,
    state.actionPlans,
    state.supportRequests,
    state.weeklyUpdates,
  ]);

  if (syncError) {
    throw syncError;
  }

  const runCloudWrite = async (fn: () => Promise<void>) => {
    try {
      await fn();
    } catch (err) {
      setSyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const isCloudAuthorized = Boolean(user && member);
  const isBootstrapAdmin = isBootstrapAdminEmail(user?.email);
  const isAdminIt =
    isCloudAuthorized && (member?.role === 'ketua' || isBootstrapAdmin);

  const editableScope: 'ALL' | 'NONE' | InstitutionId = isCloudAuthorized
    ? isAdminIt || member?.role === 'ketua'
      ? 'ALL'
      : member!.role
    : 'NONE';

  const canEditInstitution = (instId: InstitutionId) => {
    if (!isCloudAuthorized) return false;
    return isAdminIt || member?.role === instId;
  };

  const roleLabel = !user
    ? 'Mode Baca · Tidak Perlu Login'
    : !member
      ? 'Akun Google Belum Diaktivasi'
      : member.role === 'ketua'
        ? 'Admin IT · Sinkron Cloud'
        : `Kepala ${member.role} · Sinkron Cloud`;

  const handleGoogleLogin = async () => {
    setAuthActionLoading(true);
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const fetched = await fetchCurrentMember(cred.user);
      setMember(fetched);
      if (fetched) {
        setAuthModalOpen(false);
        if (fetched.role !== 'ketua') {
          setSelectedInstitution(fetched.role);
        }
      } else {
        setAuthModalOpen(true);
      }
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError(null);
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          'Domain ini belum terdaftar di Firebase Console (Authentication -> Authorized domains).'
        );
        setAuthModalOpen(true);
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Popup login diblokir browser. Izinkan popup untuk menyinkronkan ke cloud.');
        setAuthModalOpen(true);
      } else {
        setAuthError('Gagal masuk dengan Google. Anda tetap dapat menggunakan mode lokal.');
        setAuthModalOpen(true);
      }
    } finally {
      setAuthActionLoading(false);
    }
  };

  const handleRedeemCode = async (code: string): Promise<string | null> => {
    if (!user) return 'Silakan masuk dengan Google terlebih dahulu.';
    const result = await redeemInviteCode(user, code);
    if (result.ok) {
      setMember(result.member);
      setAuthModalOpen(false);
      if (result.member.role !== 'ketua') {
        setSelectedInstitution(result.member.role);
      }
      return null;
    }
    return result.message;
  };

  const handleLogout = async () => {
    setTeamModalOpen(false);
    setConfirmReset(false);
    setAuthModalOpen(false);
    await signOut(auth);
  };

  const handleSelectCell = (institutionId: InstitutionId, indicatorId: string) => {
    setActiveCellKey(makeCellKey(institutionId, indicatorId));
  };

  const handleSaveCell = async (updated: CellRecord) => {
    if (!canEditInstitution(updated.institutionId)) return;
    const key = makeCellKey(updated.institutionId, updated.indicatorId);
    setState((prev) => ({
      ...prev,
      cells: {
        ...prev.cells,
        [key]: updated,
      },
    }));
    if (isCloudAuthorized && user) {
      await runCloudWrite(() => saveCellToFirestore(updated, user.uid, isAdminIt));
    }
  };

  const handleQuickStatusChange = async (
    institutionId: InstitutionId,
    indicatorId: string,
    status: IndicatorStatus
  ) => {
    if (!canEditInstitution(institutionId)) return;
    const key = makeCellKey(institutionId, indicatorId);
    const existing = state.cells[key];
    if (!existing) return;

    const todayFormatted = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date());

    const nextCell: CellRecord = {
      ...existing,
      status,
      lastUpdated: todayFormatted,
    };

    setState((prev) => ({
      ...prev,
      cells: {
        ...prev.cells,
        [key]: nextCell,
      },
    }));

    if (isCloudAuthorized && user) {
      await runCloudWrite(() => saveCellToFirestore(nextCell, user.uid, isAdminIt));
    }
  };

  const handleSwitchTab = (tab: NavTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenInstitution = (institutionId: InstitutionId) => {
    setSelectedInstitution(institutionId);
    handleSwitchTab('institution');
  };

  const handleUpdateInstitutionInfo = async (id: InstitutionId, updated: InstitutionInfo) => {
    if (!canEditInstitution(id)) return;
    setState((prev) => ({
      ...prev,
      institutions: {
        ...prev.institutions,
        [id]: updated,
      },
    }));
    if (isCloudAuthorized && user) {
      await runCloudWrite(() => saveInstitutionInfoToFirestore(id, updated, user.uid));
    }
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
      additionalNotes: state.additionalNotes.filter((n) => n.institutionId === institutionId),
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
      if (!canEditInstitution(instId)) {
        setImportNotice({
          type: 'error',
          text: `Anda login sebagai Kepala ${member?.role}. Anda hanya dapat mengimpor berkas untuk lembaga ${member?.role}.`,
        });
        return;
      }

      const nextCells = { ...state.cells };
      const cellsToPersist: CellRecord[] = [];
      for (const cell of parsed.cells) {
        if (cell.institutionId === instId && cell.indicatorId) {
          nextCells[makeCellKey(instId, cell.indicatorId)] = cell;
          cellsToPersist.push(cell);
        }
      }

      const nextInstitution = parsed.institution ?? state.institutions[instId];
      const otherActions = state.actionPlans.filter((a) => a.institutionId !== instId);
      const importedActions = (parsed.actionPlans ?? []).filter(
        (a) => a.institutionId === instId
      );
      const otherSupports = state.supportRequests.filter((s) => s.institutionId !== instId);
      const importedSupports = (parsed.supportRequests ?? []).filter(
        (s) => s.institutionId === instId
      );
      const otherWeekly = state.weeklyUpdates.filter((w) => w.institutionId !== instId);
      const importedWeekly = (parsed.weeklyUpdates ?? []).filter(
        (w) => w.institutionId === instId
      );
      const otherNotes = state.additionalNotes.filter((n) => n.institutionId !== instId);
      const importedNotes = (parsed.additionalNotes ?? []).filter(
        (n) => n.institutionId === instId
      );

      const nextActionPlans = [...importedActions, ...otherActions];
      const nextSupportRequests = [...importedSupports, ...otherSupports];
      const nextWeeklyUpdates = [...importedWeekly, ...otherWeekly];
      const nextAdditionalNotes = [...importedNotes, ...otherNotes];

      setState((prev) => ({
        ...prev,
        institutions: {
          ...prev.institutions,
          [instId]: nextInstitution,
        },
        cells: nextCells,
        actionPlans: nextActionPlans,
        supportRequests: nextSupportRequests,
        additionalNotes: nextAdditionalNotes,
        weeklyUpdates: nextWeeklyUpdates,
      }));

      if (isCloudAuthorized && user) {
        await Promise.all([
          saveInstitutionInfoToFirestore(instId, nextInstitution, user.uid),
          ...cellsToPersist.map((cell) => saveCellToFirestore(cell, user.uid, isAdminIt)),
          saveInstitutionLogsToFirestore(
            instId,
            nextActionPlans,
            nextSupportRequests,
            nextWeeklyUpdates,
            user.uid,
            nextAdditionalNotes
          ),
        ]);
      }

      setImportNotice({
        type: 'success',
        text: isCloudAuthorized
          ? `Laporan ${instId} berhasil digabungkan dan disimpan ke Firebase.`
          : `Laporan ${instId} berhasil digabungkan ke dashboard.`,
      });
      setTimeout(() => setImportNotice(null), 5000);
    } catch {
      setImportNotice({
        type: 'error',
        text: 'Gagal membaca berkas JSON. Pastikan file tidak rusak.',
      });
    }
  };

  const handleAddActionPlan = async (item: Omit<ActionPlanItem, 'id'>) => {
    if (!canEditInstitution(item.institutionId)) return;
    const newItem: ActionPlanItem = {
      ...item,
      id: `ap-${Date.now()}`,
    };
    const nextActionPlans = [newItem, ...state.actionPlans];
    setState((prev) => ({
      ...prev,
      actionPlans: nextActionPlans,
    }));
    if (isCloudAuthorized && user) {
      await saveInstitutionLogsToFirestore(
        item.institutionId,
        nextActionPlans,
        state.supportRequests,
        state.weeklyUpdates,
        user.uid,
        state.additionalNotes
      );
    }
  };

  const handleUpdateActionPlan = async (updated: ActionPlanItem) => {
    if (!canEditInstitution(updated.institutionId)) return;
    const nextActionPlans = state.actionPlans.map((p) => (p.id === updated.id ? updated : p));
    setState((prev) => ({
      ...prev,
      actionPlans: nextActionPlans,
    }));
    if (isCloudAuthorized && user) {
      await saveInstitutionLogsToFirestore(
        updated.institutionId,
        nextActionPlans,
        state.supportRequests,
        state.weeklyUpdates,
        user.uid,
        state.additionalNotes
      );
    }
  };

  const handleUpdateActionStatus = async (id: string, status: IndicatorStatus) => {
    const target = state.actionPlans.find((p) => p.id === id);
    if (!target || !canEditInstitution(target.institutionId)) return;
    const nextActionPlans = state.actionPlans.map((p) => (p.id === id ? { ...p, status } : p));
    setState((prev) => ({
      ...prev,
      actionPlans: nextActionPlans,
    }));
    if (isCloudAuthorized && user) {
      await saveInstitutionLogsToFirestore(
        target.institutionId,
        nextActionPlans,
        state.supportRequests,
        state.weeklyUpdates,
        user.uid,
        state.additionalNotes
      );
    }
  };

  const handleDeleteActionPlan = async (id: string) => {
    const target = state.actionPlans.find((p) => p.id === id);
    if (!target || !canEditInstitution(target.institutionId)) return;
    const nextActionPlans = state.actionPlans.filter((p) => p.id !== id);
    setState((prev) => ({
      ...prev,
      actionPlans: nextActionPlans,
    }));
    if (isCloudAuthorized && user) {
      await saveInstitutionLogsToFirestore(
        target.institutionId,
        nextActionPlans,
        state.supportRequests,
        state.weeklyUpdates,
        user.uid,
        state.additionalNotes
      );
    }
  };

  const handleToggleSupportResolved = async (id: string) => {
    if (!isAdminIt) return;
    const target = state.supportRequests.find((s) => s.id === id);
    if (!target) return;
    const nextSupports = state.supportRequests.map((s) =>
      s.id === id ? { ...s, resolved: !s.resolved } : s
    );
    setState((prev) => ({
      ...prev,
      supportRequests: nextSupports,
    }));
    if (isCloudAuthorized && user) {
      await saveInstitutionLogsToFirestore(
        target.institutionId,
        state.actionPlans,
        nextSupports,
        state.weeklyUpdates,
        user.uid,
        state.additionalNotes
      );
    }
  };

  const handleAddSupportRequest = async (item: Omit<SupportRequestItem, 'id'>) => {
    if (!canEditInstitution(item.institutionId)) return;
    const newItem: SupportRequestItem = {
      ...item,
      id: `sr-${Date.now()}`,
    };
    const nextSupports = [newItem, ...state.supportRequests];
    setState((prev) => ({
      ...prev,
      supportRequests: nextSupports,
    }));
    if (isCloudAuthorized && user) {
      await saveInstitutionLogsToFirestore(
        item.institutionId,
        state.actionPlans,
        nextSupports,
        state.weeklyUpdates,
        user.uid,
        state.additionalNotes
      );
    }
  };

  const handleUpdateSupportRequest = async (updated: SupportRequestItem) => {
    if (!canEditInstitution(updated.institutionId)) return;
    const nextSupports = state.supportRequests.map((s) => (s.id === updated.id ? updated : s));
    setState((prev) => ({
      ...prev,
      supportRequests: nextSupports,
    }));
    if (isCloudAuthorized && user) {
      await saveInstitutionLogsToFirestore(
        updated.institutionId,
        state.actionPlans,
        nextSupports,
        state.weeklyUpdates,
        user.uid,
        state.additionalNotes
      );
    }
  };

  const handleDeleteSupportRequest = async (id: string) => {
    const target = state.supportRequests.find((s) => s.id === id);
    if (!target || !canEditInstitution(target.institutionId)) return;
    const nextSupports = state.supportRequests.filter((s) => s.id !== id);
    setState((prev) => ({
      ...prev,
      supportRequests: nextSupports,
    }));
    if (isCloudAuthorized && user) {
      await saveInstitutionLogsToFirestore(
        target.institutionId,
        state.actionPlans,
        nextSupports,
        state.weeklyUpdates,
        user.uid,
        state.additionalNotes
      );
    }
  };

  const handleAddAdditionalNote = async (
    item: Omit<AdditionalNoteItem, 'id' | 'updatedAt'>
  ) => {
    if (!canEditInstitution(item.institutionId)) return;
    const todayFormatted = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date());
    const newItem: AdditionalNoteItem = {
      ...item,
      id: `an-${Date.now()}`,
      updatedAt: todayFormatted,
    };
    const nextNotes = [newItem, ...state.additionalNotes];
    setState((prev) => ({
      ...prev,
      additionalNotes: nextNotes,
    }));
    if (isCloudAuthorized && user) {
      await saveInstitutionLogsToFirestore(
        item.institutionId,
        state.actionPlans,
        state.supportRequests,
        state.weeklyUpdates,
        user.uid,
        nextNotes
      );
    }
  };

  const handleUpdateAdditionalNote = async (updated: AdditionalNoteItem) => {
    if (!canEditInstitution(updated.institutionId)) return;
    const nextNotes = state.additionalNotes.map((n) => (n.id === updated.id ? updated : n));
    setState((prev) => ({
      ...prev,
      additionalNotes: nextNotes,
    }));
    if (isCloudAuthorized && user) {
      await saveInstitutionLogsToFirestore(
        updated.institutionId,
        state.actionPlans,
        state.supportRequests,
        state.weeklyUpdates,
        user.uid,
        nextNotes
      );
    }
  };

  const handleDeleteAdditionalNote = async (id: string) => {
    const target = state.additionalNotes.find((n) => n.id === id);
    if (!target || !canEditInstitution(target.institutionId)) return;
    const nextNotes = state.additionalNotes.filter((n) => n.id !== id);
    setState((prev) => ({
      ...prev,
      additionalNotes: nextNotes,
    }));
    if (isCloudAuthorized && user) {
      await saveInstitutionLogsToFirestore(
        target.institutionId,
        state.actionPlans,
        state.supportRequests,
        state.weeklyUpdates,
        user.uid,
        nextNotes
      );
    }
  };

  const handleToggleDeliverable = async (stageId: string, deliverableId: string) => {
    if (!isAdminIt) return;
    const nextStages = state.stages.map((stage) => {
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
    });
    setState((prev) => ({ ...prev, stages: nextStages }));
    if (isCloudAuthorized && user) {
      await saveTimelineToFirestore(nextStages, user.uid);
    }
  };

  const handleToggleStageCompleted = async (stageId: string) => {
    if (!isAdminIt) return;
    const nextStages = state.stages.map((stage) => {
      if (stage.id !== stageId) return stage;
      const nextCompleted = !stage.completed;
      return {
        ...stage,
        completed: nextCompleted,
        deliverables: stage.deliverables.map((d) => ({ ...d, done: nextCompleted })),
      };
    });
    setState((prev) => ({ ...prev, stages: nextStages }));
    if (isCloudAuthorized && user) {
      await saveTimelineToFirestore(nextStages, user.uid);
    }
  };

  const handleAddWeeklyUpdate = async (update: {
    date: string;
    institutionId: InstitutionId;
    author: string;
    progress: string;
    blocker: string;
  }) => {
    if (!canEditInstitution(update.institutionId)) return;
    const nextWeekly = [
      {
        id: `wu-${Date.now()}`,
        ...update,
      },
      ...state.weeklyUpdates,
    ];
    setState((prev) => ({
      ...prev,
      weeklyUpdates: nextWeekly,
    }));
    if (isCloudAuthorized && user) {
      await saveInstitutionLogsToFirestore(
        update.institutionId,
        state.actionPlans,
        state.supportRequests,
        nextWeekly,
        user.uid,
        state.additionalNotes
      );
    }
  };

  const handleExportCsv = () => {
    exportMatrixToCsv(state);
  };

  const handleExportExcel = async () => {
    await exportMatrixToExcel(state);
  };

  const handleResetData = async () => {
    if (!isAdminIt || !isCloudAuthorized || !user) return;
    setResetting(true);
    try {
      await seedInitialDatabaseIfNeeded(user.uid, true);
      setState(INITIAL_MONITORING_STATE);
      setConfirmReset(false);
      setActiveCellKey(null);
    } finally {
      setResetting(false);
    }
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
        return `Ringkasan Lembaga / ${selectedInstitution}`;
      case 'institution':
        return `Evaluasi & Rencana Aksi / ${selectedInstitution}`;
      case 'timeline':
        return 'Jadwal & Progres Mingguan';
      case 'report':
        return `Laporan Siap Cetak / ${selectedInstitution}`;
      case 'guidelines':
        return 'Panduan Yayasan';
    }
  })();

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        {/* Brand Block */}
        <div className="border-b border-slate-200/80 px-5 py-5">
          <div className="font-display text-base font-bold tracking-tight text-slate-900">
            YALESEN Monitor
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Yayasan Lebah Sentolo</div>
        </div>

        {/* Navigation */}
        <nav className="space-y-1.5 px-3 py-5" aria-label="Menu utama">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSwitchTab(item.id)}
                className={`flex min-h-[44px] w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-[14px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-teal-50/90 text-teal-950 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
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

        {isCloudAuthorized && (
          <div className="border-t border-slate-200/80 px-5 py-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Upload className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Impor Laporan (.json)</span>
            </button>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
              {isAdminIt
                ? 'Gabungkan berkas kiriman Kepala TKQ, SDIT, atau MDTU.'
                : `Muat berkas cadangan lembaga ${member?.role ?? ''}.`}
            </p>
          </div>
        )}
      </div>

      {/* Footer Utility: Identity, Optional Cloud Sync & Reset */}
      <div className="border-t border-slate-200/80 px-5 py-4">
        <div className="truncate text-[13px] font-semibold text-slate-900">
          {member
            ? member.role === 'ketua' && member.displayName === 'Ketua Yayasan'
              ? 'Admin IT'
              : member.displayName
            : user?.displayName ?? 'Ibu Ketua Yayasan'}
        </div>
        <div className="mt-0.5 text-xs font-medium text-teal-800">{roleLabel}</div>
        {user?.email && <div className="mt-0.5 truncate text-[11px] text-slate-500">{user.email}</div>}

        <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
          {!user && (
            <button
              type="button"
              disabled={authActionLoading}
              onClick={handleGoogleLogin}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 disabled:opacity-60"
            >
              <LogIn className="h-3 w-3 text-slate-500" aria-hidden="true" />
              <span>
                {authActionLoading ? 'Menghubungkan...' : 'Login Admin IT / Kepala Sekolah'}
              </span>
            </button>
          )}

          {user && !member && (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-teal-700 bg-teal-50 px-2.5 py-2 text-xs font-medium text-teal-900 transition-colors hover:bg-teal-100"
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Aktifkan Kode Lembaga</span>
            </button>
          )}

          {isCloudAuthorized && isBootstrapAdmin && (
            <button
              type="button"
              onClick={() => {
                setTeamModalOpen(true);
                setMobileMenuOpen(false);
              }}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Users className="h-3.5 w-3.5 text-teal-800" aria-hidden="true" />
              <span>Kelola Akses Tim</span>
            </button>
          )}

          {isAdminIt && (
            <>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 pt-0.5 text-xs text-slate-500 transition-colors hover:text-slate-900"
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
                      disabled={resetting}
                      onClick={handleResetData}
                      className="rounded bg-red-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-red-700 disabled:opacity-60"
                    >
                      {resetting ? 'Mereset...' : 'Ya, Reset'}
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
            </>
          )}

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex w-full items-center gap-1.5 pt-1 text-xs text-slate-500 transition-colors hover:text-red-700"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Keluar Akun</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="no-print hidden w-60 shrink-0 border-r border-slate-200/80 bg-white lg:block">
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
          <header className="no-print sticky top-0 z-20 flex h-13 items-center justify-between gap-2.5 border-b border-slate-200/80 bg-white/95 px-3.5 backdrop-blur-xs sm:h-auto sm:gap-4 sm:px-8 sm:py-3.5">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka menu navigasi"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
              >
                <Menu className="h-4.5 w-4.5" />
              </button>

              <div className="flex min-w-0 items-center gap-2 text-[13px] text-slate-500 sm:text-xs">
                <span className="hidden font-medium text-slate-600 sm:inline whitespace-nowrap shrink-0">
                  RAKOR 5 Desember 2026
                </span>
                <span className="hidden sm:inline" aria-hidden="true">
                  /
                </span>
                <span className="truncate font-semibold text-slate-900">{currentBreadcrumb}</span>
              </div>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={handleExportExcel}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-teal-800 px-3 py-2 text-[13px] font-medium text-white transition-colors hover:bg-teal-900 whitespace-nowrap shrink-0 sm:px-3.5"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="sm:hidden">Excel 3 Sheet</span>
                <span className="hidden sm:inline">Unduh Excel (3 Sheet)</span>
              </button>
            </div>
          </header>

          {/* Main Viewport */}
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 pb-24 sm:px-8 sm:py-7 lg:px-10 lg:py-8 lg:pb-10">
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
                selectedInstitution={selectedInstitution}
                onSelectInstitution={setSelectedInstitution}
                institutions={state.institutions}
                cells={state.cells}
                stages={state.stages}
                supportRequests={state.supportRequests}
                editableScope={editableScope}
                onSelectCell={handleSelectCell}
                onQuickStatusChange={handleQuickStatusChange}
                onOpenInstitution={handleOpenInstitution}
                onOpenTimeline={() => handleSwitchTab('timeline')}
                onExportCsv={handleExportCsv}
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
                additionalNotes={state.additionalNotes}
                canEditInstitution={canEditInstitution(selectedInstitution)}
                canResolveSupport={isAdminIt}
                onOpenIndicators={() => handleSwitchTab('matrix')}
                onUpdateInstitutionInfo={handleUpdateInstitutionInfo}
                onAddActionPlan={handleAddActionPlan}
                onUpdateActionPlan={handleUpdateActionPlan}
                onUpdateActionStatus={handleUpdateActionStatus}
                onDeleteActionPlan={handleDeleteActionPlan}
                onToggleSupportResolved={handleToggleSupportResolved}
                onAddSupportRequest={handleAddSupportRequest}
                onUpdateSupportRequest={handleUpdateSupportRequest}
                onDeleteSupportRequest={handleDeleteSupportRequest}
                onAddAdditionalNote={handleAddAdditionalNote}
                onUpdateAdditionalNote={handleUpdateAdditionalNote}
                onDeleteAdditionalNote={handleDeleteAdditionalNote}
                onExportInstitutionJson={handleExportInstitutionJson}
                onOpenReportForInstitution={(id) => {
                  setSelectedInstitution(id);
                  handleSwitchTab('report');
                }}
              />
            )}

            {activeTab === 'timeline' && (
              <TimelineMonitoringView
                stages={state.stages}
                weeklyUpdates={state.weeklyUpdates}
                canEditStages={isAdminIt}
                allowedInstitutionForWeekly={editableScope}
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
                additionalNotes={state.additionalNotes}
                showTechnicalExports={isCloudAuthorized}
                onExportCsv={handleExportCsv}
                onExportExcel={handleExportExcel}
                onExportInstitutionJson={handleExportInstitutionJson}
              />
            )}

            {activeTab === 'guidelines' && <GuidelinesView />}
          </main>
        </div>
      </div>

      {/* Fixed Mobile Bottom Navigation Bar (Thumb Zone) */}
      <nav
        aria-label="Navigasi cepat ponsel"
        className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200/90 bg-white/95 backdrop-blur-md pb-safe lg:hidden"
      >
        <div className="grid grid-cols-5 items-stretch">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSwitchTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-1.5 transition-colors ${
                  active
                    ? 'text-teal-800 font-semibold'
                    : 'text-slate-500 hover:text-slate-900 font-medium'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-3 h-0.5 rounded-full bg-teal-700"
                  />
                )}
                <Icon
                  className={`h-5 w-5 shrink-0 ${active ? 'text-teal-800' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span className="max-w-full truncate text-[11px] leading-none">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Cell Detail & Status Editor Drawer */}
      <CellInspectorDrawer
        cell={activeCell}
        indicator={activeIndicator}
        institution={activeInstitution}
        canEditCell={activeCell ? canEditInstitution(activeCell.institutionId) : false}
        canEditReviewerNote={isAdminIt}
        onClose={() => setActiveCellKey(null)}
        onSave={handleSaveCell}
      />

      {/* Optional Cloud Sign-In / Invite Code Modal */}
      {authModalOpen && (
        <AuthGate
          mode={user ? 'activate' : 'login'}
          user={user}
          loading={authActionLoading}
          authError={authError}
          onGoogleLogin={handleGoogleLogin}
          onRedeemCode={handleRedeemCode}
          onLogout={handleLogout}
          onClose={() => setAuthModalOpen(false)}
        />
      )}

      {/* Team Access & Invite Code Modal (Admin only) */}
      {isCloudAuthorized && isBootstrapAdmin && user && (
        <TeamAccessModal
          open={teamModalOpen}
          currentUid={user.uid}
          onClose={() => setTeamModalOpen(false)}
        />
      )}
    </div>
  );
}
