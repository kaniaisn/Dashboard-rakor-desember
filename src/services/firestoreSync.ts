import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  INDICATORS,
  INITIAL_MONITORING_STATE,
  makeCellKey,
} from '../data/monitoringData';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  ActionPlanItem,
  AdditionalNoteItem,
  CellRecord,
  InstitutionId,
  InstitutionInfo,
  MonitoringStage,
  MonitoringState,
  SupportRequestItem,
} from '../types/monitoring';

export type MemberRole = 'ketua' | 'TKQ' | 'SDIT' | 'MDTU';

export interface WorkspaceMember {
  uid: string;
  email: string;
  displayName: string;
  role: MemberRole;
  inviteCode: string;
}

export interface InviteCodeRecord {
  code: string;
  role: MemberRole;
  label: string;
  emailHint: string;
  active: boolean;
  createdBy: string;
}

export const BOOTSTRAP_ADMIN_EMAIL = 'kaniaisnaeni723@gmail.com';
const INSTITUTION_IDS: InstitutionId[] = ['TKQ', 'SDIT', 'MDTU'];

function clip(val: string | undefined, max: number, fallback = ''): string {
  const clean = (val ?? fallback).trim();
  return clean.length > max ? clean.slice(0, max) : clean;
}

function clipRequired(val: string | undefined, max: number, fallback: string): string {
  const clean = (val ?? '').trim() || fallback;
  return clean.length > max ? clean.slice(0, max) : clean;
}

function clipList(items: string[] | undefined, maxItems: number, maxLen: number): string[] {
  return (items ?? [])
    .map((s) => clip(s, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function isBootstrapAdminEmail(email: string | null | undefined): boolean {
  return (email ?? '').toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;
}

export async function fetchCurrentMember(user: User): Promise<WorkspaceMember | null> {
  const path = `members/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'members', user.uid));
    if (snap.exists()) {
      const data = snap.data() as WorkspaceMember;
      return data;
    }

    // If bootstrapped admin signs in for the first time, create their member profile automatically
    if (isBootstrapAdminEmail(user.email) && user.emailVerified) {
      const profile = {
        uid: user.uid,
        email: clipRequired(user.email ?? '', 160, BOOTSTRAP_ADMIN_EMAIL),
        displayName: clipRequired(user.displayName ?? '', 120, 'Admin IT'),
        role: 'ketua' as MemberRole,
        inviteCode: 'ADMIN-BOOTSTRAP',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'members', user.uid), profile);
      return {
        uid: profile.uid,
        email: profile.email,
        displayName: profile.displayName,
        role: profile.role,
        inviteCode: profile.inviteCode,
      };
    }

    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function redeemInviteCode(
  user: User,
  rawCode: string
): Promise<{ ok: true; member: WorkspaceMember } | { ok: false; message: string }> {
  const code = rawCode.trim();
  if (!/^[a-zA-Z0-9_-]{4,64}$/.test(code)) {
    return {
      ok: false,
      message: 'Format kode akses tidak valid. Gunakan huruf, angka, tanda hubung, atau garis bawah.',
    };
  }

  try {
    const inviteSnap = await getDoc(doc(db, 'invites', code));
    if (!inviteSnap.exists()) {
      return {
        ok: false,
        message: 'Kode akses tidak ditemukan atau tidak berlaku untuk email Anda.',
      };
    }

    const invite = inviteSnap.data() as InviteCodeRecord;
    if (!invite.active) {
      return { ok: false, message: 'Kode akses ini sudah dinonaktifkan oleh Admin IT.' };
    }
    if (invite.role === 'ketua') {
      return {
        ok: false,
        message: 'Kode Admin IT hanya dapat ditetapkan langsung oleh Admin.',
      };
    }
    if (invite.emailHint && invite.emailHint.toLowerCase() !== (user.email ?? '').toLowerCase()) {
      return {
        ok: false,
        message: `Kode akses ini khusus untuk akun ${invite.emailHint}.`,
      };
    }

    const memberDoc = {
      uid: user.uid,
      email: clipRequired(user.email ?? '', 160, 'user@yalesen.org'),
      displayName: clipRequired(user.displayName ?? '', 120, `Kepala ${invite.role}`),
      role: invite.role,
      inviteCode: code,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(doc(db, 'members', user.uid), memberDoc);
    return {
      ok: true,
      member: {
        uid: memberDoc.uid,
        email: memberDoc.email,
        displayName: memberDoc.displayName,
        role: memberDoc.role,
        inviteCode: memberDoc.inviteCode,
      },
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('Missing or insufficient permissions')) {
      return {
        ok: false,
        message: 'Kode akses tidak valid, sudah nonaktif, atau tidak sesuai dengan email akun Google Anda.',
      };
    }
    handleFirestoreError(error, OperationType.CREATE, `members/${user.uid}`);
  }
}

export async function seedInitialDatabaseIfNeeded(uid: string, forceReset = false): Promise<void> {
  try {
    if (!forceReset) {
      const tkqSnap = await getDoc(doc(db, 'institutions', 'TKQ'));
      if (tkqSnap.exists()) return;
    }

    const batch = writeBatch(db);

    for (const instId of INSTITUTION_IDS) {
      const info = INITIAL_MONITORING_STATE.institutions[instId];
      batch.set(doc(db, 'institutions', instId), {
        id: instId,
        shortName: clipRequired(info.shortName, 20, instId),
        fullName: clipRequired(info.fullName, 120, instId),
        focusSpmb: clipRequired(info.focusSpmb, 400, '-'),
        headName: clipRequired(info.headName, 120, `Kepala ${instId}`),
        rakorAttendance: clipRequired(info.rakorAttendance, 120, `Pegawai ${instId}`),
        reportDate: clipRequired(info.reportDate, 60, '14 Desember 2026'),
        strengths: clipList(info.strengths, 5, 300),
        challenges: clipList(info.challenges, 5, 300),
        priorities: clipList(info.priorities, 5, 300),
        advantagesForSpmb: clipList(info.advantagesForSpmb, 5, 300),
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });

      const actionPlans = INITIAL_MONITORING_STATE.actionPlans.filter(
        (a) => a.institutionId === instId
      );
      const supportRequests = INITIAL_MONITORING_STATE.supportRequests.filter(
        (s) => s.institutionId === instId
      );
      const weeklyUpdates = INITIAL_MONITORING_STATE.weeklyUpdates.filter(
        (w) => w.institutionId === instId
      );
      const additionalNotes = INITIAL_MONITORING_STATE.additionalNotes.filter(
        (n) => n.institutionId === instId
      );

      batch.set(doc(db, 'institutionLogs', instId), {
        institutionId: instId,
        actionPlans: actionPlans.slice(0, 30),
        supportRequests: supportRequests.slice(0, 20),
        weeklyUpdates: weeklyUpdates.slice(0, 30),
        additionalNotes: additionalNotes.slice(0, 20),
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    }

    for (const instId of INSTITUTION_IDS) {
      for (const ind of INDICATORS) {
        const cell = INITIAL_MONITORING_STATE.cells[makeCellKey(instId, ind.id)];
        if (!cell) continue;
        const cellId = `${instId}_${ind.id}`;
        batch.set(doc(db, 'cells', cellId), {
          institutionId: cell.institutionId,
          indicatorId: cell.indicatorId,
          status: cell.status,
          summary: clip(cell.summary, 1000),
          actionRequired: clip(cell.actionRequired, 1000),
          pic: clip(cell.pic, 120),
          deadline: clip(cell.deadline, 80),
          evidence: clip(cell.evidence, 500),
          lastUpdated: clip(cell.lastUpdated, 60),
          reviewerNote: clip(cell.reviewerNote, 1000),
          updatedBy: uid,
          updatedAt: serverTimestamp(),
        });
      }
    }

    batch.set(doc(db, 'monitoring', 'timeline'), {
      stages: INITIAL_MONITORING_STATE.stages.slice(0, 10),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });

    if (!forceReset) {
      const defaultInvites: { code: string; role: MemberRole; label: string }[] = [
        { code: 'TKQ-2026', role: 'TKQ', label: "Akses Kepala KB-TKQ Rumah Qur'an Temi" },
        { code: 'SDIT-2026', role: 'SDIT', label: 'Akses Kepala SDIT H. Maksudi Temi' },
        { code: 'MDTU-2026', role: 'MDTU', label: "Akses Kepala MDTU Qur'ani Temi" },
      ];
      for (const inv of defaultInvites) {
        batch.set(doc(db, 'invites', inv.code), {
          code: inv.code,
          role: inv.role,
          label: inv.label,
          emailHint: '',
          active: true,
          createdBy: uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'institutions/seed');
  }
}

export async function syncSingleInstitutionToFirestore(
  instId: InstitutionId,
  sourceState: MonitoringState,
  uid: string
): Promise<boolean> {
  const path = `institutions/${instId}`;
  try {
    const instSnap = await getDoc(doc(db, 'institutions', instId));
    if (!instSnap.exists()) return false;

    const info = sourceState.institutions[instId];
    const batch = writeBatch(db);

    batch.update(doc(db, 'institutions', instId), {
      shortName: clipRequired(info.shortName, 20, instId),
      fullName: clipRequired(info.fullName, 120, instId),
      focusSpmb: clipRequired(info.focusSpmb, 400, '-'),
      headName: clipRequired(info.headName, 120, `Kepala ${instId}`),
      rakorAttendance: clipRequired(info.rakorAttendance, 120, `Pegawai ${instId}`),
      reportDate: clipRequired(info.reportDate, 60, '14 Desember 2026'),
      strengths: clipList(info.strengths, 5, 300),
      challenges: clipList(info.challenges, 5, 300),
      priorities: clipList(info.priorities, 5, 300),
      advantagesForSpmb: clipList(info.advantagesForSpmb, 5, 300),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });

    const actionPlans = sourceState.actionPlans.filter((a) => a.institutionId === instId);
    const supportRequests = sourceState.supportRequests.filter((s) => s.institutionId === instId);
    const weeklyUpdates = sourceState.weeklyUpdates.filter((w) => w.institutionId === instId);
    const additionalNotes = (sourceState.additionalNotes ?? []).filter(
      (n) => n.institutionId === instId
    );

    batch.update(doc(db, 'institutionLogs', instId), {
      actionPlans: actionPlans.slice(0, 30),
      supportRequests: supportRequests.slice(0, 20),
      weeklyUpdates: weeklyUpdates.slice(0, 30),
      additionalNotes: additionalNotes.slice(0, 20),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });

    for (const ind of INDICATORS) {
      const cell = sourceState.cells[makeCellKey(instId, ind.id)];
      if (!cell) continue;
      const cellId = `${instId}_${ind.id}`;
      batch.update(doc(db, 'cells', cellId), {
        status: cell.status,
        summary: clip(cell.summary, 1000),
        actionRequired: clip(cell.actionRequired, 1000),
        pic: clip(cell.pic, 120),
        deadline: clip(cell.deadline, 80),
        evidence: clip(cell.evidence, 500),
        lastUpdated: clip(cell.lastUpdated, 60),
        reviewerNote: clip(cell.reviewerNote, 1000),
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return false;
  }
}

export function subscribeToMonitoringState(
  onUpdate: (updater: (prev: MonitoringState) => MonitoringState) => void,
  onReady: () => void,
  onError: (err: Error) => void
): () => void {
  const unsubs: (() => void)[] = [];
  let loadedCount = 0;
  const expectedInitialDocs = 3 + 3 + 24 + 1; // 3 institutions + 3 logs + 24 cells + 1 timeline
  const seenDocs = new Set<string>();

  const markSeen = (key: string) => {
    if (!seenDocs.has(key)) {
      seenDocs.add(key);
      loadedCount += 1;
      if (loadedCount >= expectedInitialDocs) {
        onReady();
      }
    }
  };

  const handleListenerError = (path: string) => (error: unknown) => {
    try {
      handleFirestoreError(error, OperationType.GET, path);
    } catch (wrapped) {
      onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
    }
  };

  for (const instId of INSTITUTION_IDS) {
    // 1. Institution profile
    const instPath = `institutions/${instId}`;
    unsubs.push(
      onSnapshot(
        doc(db, 'institutions', instId),
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as InstitutionInfo;
            onUpdate((prev) => ({
              ...prev,
              institutions: {
                ...prev.institutions,
                [instId]: {
                  id: instId,
                  shortName: data.shortName,
                  fullName: data.fullName,
                  focusSpmb: data.focusSpmb,
                  headName: data.headName,
                  rakorAttendance: data.rakorAttendance,
                  reportDate: data.reportDate,
                  strengths: data.strengths ?? [],
                  challenges: data.challenges ?? [],
                  priorities: data.priorities ?? [],
                  advantagesForSpmb: data.advantagesForSpmb ?? [],
                },
              },
            }));
          }
          markSeen(instPath);
        },
        handleListenerError(instPath)
      )
    );

    // 2. Institution logs (actionPlans, supportRequests, weeklyUpdates)
    const logPath = `institutionLogs/${instId}`;
    unsubs.push(
      onSnapshot(
        doc(db, 'institutionLogs', instId),
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as {
              actionPlans?: ActionPlanItem[];
              supportRequests?: SupportRequestItem[];
              weeklyUpdates?: MonitoringState['weeklyUpdates'];
              additionalNotes?: AdditionalNoteItem[];
            };
            onUpdate((prev) => ({
              ...prev,
              actionPlans: [
                ...(data.actionPlans ?? []),
                ...prev.actionPlans.filter((a) => a.institutionId !== instId),
              ],
              supportRequests: [
                ...(data.supportRequests ?? []),
                ...prev.supportRequests.filter((s) => s.institutionId !== instId),
              ],
              weeklyUpdates: [
                ...(data.weeklyUpdates ?? []),
                ...prev.weeklyUpdates.filter((w) => w.institutionId !== instId),
              ],
              additionalNotes: [
                ...(data.additionalNotes ?? []),
                ...(prev.additionalNotes ?? []).filter((n) => n.institutionId !== instId),
              ],
            }));
          }
          markSeen(logPath);
        },
        handleListenerError(logPath)
      )
    );

    // 3. Cells (8 per institution)
    for (const ind of INDICATORS) {
      const cellId = `${instId}_${ind.id}`;
      const cellPath = `cells/${cellId}`;
      unsubs.push(
        onSnapshot(
          doc(db, 'cells', cellId),
          (snap) => {
            if (snap.exists()) {
              const data = snap.data() as CellRecord;
              onUpdate((prev) => ({
                ...prev,
                cells: {
                  ...prev.cells,
                  [makeCellKey(instId, ind.id)]: {
                    institutionId: data.institutionId,
                    indicatorId: data.indicatorId,
                    status: data.status,
                    summary: data.summary,
                    actionRequired: data.actionRequired,
                    pic: data.pic,
                    deadline: data.deadline,
                    evidence: data.evidence,
                    lastUpdated: data.lastUpdated,
                    reviewerNote: data.reviewerNote,
                  },
                },
              }));
            }
            markSeen(cellPath);
          },
          handleListenerError(cellPath)
        )
      );
    }
  }

  // 4. Timeline
  unsubs.push(
    onSnapshot(
      doc(db, 'monitoring', 'timeline'),
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as { stages?: MonitoringStage[] };
          if (Array.isArray(data.stages)) {
            onUpdate((prev) => ({
              ...prev,
              stages: data.stages!,
            }));
          }
        }
        markSeen('monitoring/timeline');
      },
      handleListenerError('monitoring/timeline')
    )
  );

  return () => {
    for (const unsub of unsubs) {
      unsub();
    }
  };
}

export async function saveCellToFirestore(
  cell: CellRecord,
  uid: string,
  canEditReviewerNote: boolean
): Promise<void> {
  const cellId = `${cell.institutionId}_${cell.indicatorId}`;
  const path = `cells/${cellId}`;
  try {
    const payload: Record<string, unknown> = {
      status: cell.status,
      summary: clip(cell.summary, 1000),
      actionRequired: clip(cell.actionRequired, 1000),
      pic: clip(cell.pic, 120),
      deadline: clip(cell.deadline, 80),
      evidence: clip(cell.evidence, 500),
      lastUpdated: clip(cell.lastUpdated, 60),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    };
    if (canEditReviewerNote) {
      payload.reviewerNote = clip(cell.reviewerNote, 1000);
    }
    await updateDoc(doc(db, 'cells', cellId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveInstitutionInfoToFirestore(
  institutionId: InstitutionId,
  info: InstitutionInfo,
  uid: string
): Promise<void> {
  const path = `institutions/${institutionId}`;
  try {
    await updateDoc(doc(db, 'institutions', institutionId), {
      focusSpmb: clipRequired(info.focusSpmb, 400, '-'),
      headName: clipRequired(info.headName, 120, `Kepala ${institutionId}`),
      rakorAttendance: clipRequired(info.rakorAttendance, 120, `Pegawai ${institutionId}`),
      reportDate: clipRequired(info.reportDate, 60, '14 Desember 2026'),
      strengths: clipList(info.strengths, 5, 300),
      challenges: clipList(info.challenges, 5, 300),
      priorities: clipList(info.priorities, 5, 300),
      advantagesForSpmb: clipList(info.advantagesForSpmb, 5, 300),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveInstitutionLogsToFirestore(
  institutionId: InstitutionId,
  actionPlans: ActionPlanItem[],
  supportRequests: SupportRequestItem[],
  weeklyUpdates: MonitoringState['weeklyUpdates'],
  uid: string,
  additionalNotes: AdditionalNoteItem[] = []
): Promise<void> {
  const path = `institutionLogs/${institutionId}`;
  try {
    await updateDoc(doc(db, 'institutionLogs', institutionId), {
      actionPlans: actionPlans.filter((a) => a.institutionId === institutionId).slice(0, 30),
      supportRequests: supportRequests
        .filter((s) => s.institutionId === institutionId)
        .slice(0, 20),
      weeklyUpdates: weeklyUpdates
        .filter((w) => w.institutionId === institutionId)
        .slice(0, 30),
      additionalNotes: additionalNotes
        .filter((n) => n.institutionId === institutionId)
        .slice(0, 20),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveTimelineToFirestore(
  stages: MonitoringStage[],
  uid: string
): Promise<void> {
  const path = 'monitoring/timeline';
  try {
    await updateDoc(doc(db, 'monitoring', 'timeline'), {
      stages: stages.slice(0, 10),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllInvitesAndMembers(): Promise<{
  invites: InviteCodeRecord[];
  members: WorkspaceMember[];
}> {
  try {
    const [invitesSnap, membersSnap] = await Promise.all([
      getDocs(collection(db, 'invites')),
      getDocs(collection(db, 'members')),
    ]);
    return {
      invites: invitesSnap.docs.map((d) => d.data() as InviteCodeRecord),
      members: membersSnap.docs.map((d) => d.data() as WorkspaceMember),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'invites|members');
  }
}

export async function upsertInviteCode(
  invite: Omit<InviteCodeRecord, 'createdBy'>,
  uid: string,
  isNew: boolean
): Promise<void> {
  const code = clipRequired(invite.code, 64, 'KODE-2026').replace(/[^a-zA-Z0-9_-]/g, '-');
  const path = `invites/${code}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'invites', code), {
        code,
        role: invite.role,
        label: clipRequired(invite.label, 120, `Akses ${invite.role}`),
        emailHint: clip(invite.emailHint, 120),
        active: invite.active,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'invites', code), {
        role: invite.role,
        label: clipRequired(invite.label, 120, `Akses ${invite.role}`),
        emailHint: clip(invite.emailHint, 120),
        active: invite.active,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateMemberRole(
  targetUid: string,
  role: MemberRole,
  displayName: string
): Promise<void> {
  const path = `members/${targetUid}`;
  try {
    await updateDoc(doc(db, 'members', targetUid), {
      role,
      displayName: clipRequired(displayName, 120, 'Anggota Tim'),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeMember(targetUid: string): Promise<void> {
  const path = `members/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'members', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
