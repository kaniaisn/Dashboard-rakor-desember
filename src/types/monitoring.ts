export type InstitutionId = 'TKQ' | 'SDIT' | 'MDTU';

export type IndicatorStatus = 'hijau' | 'kuning' | 'merah';

export type IndicatorId =
  | 'tupoksi'
  | 'kedisiplinan'
  | 'administrasi_spj'
  | 'mutu_pembelajaran'
  | 'dokumentasi_portofolio'
  | 'persiapan_spmb'
  | 'rencana_aksi'
  | 'laporan_yayasan';

export interface IndicatorDefinition {
  id: IndicatorId;
  order: number;
  label: string;
  description: string;
  expectedEvidence: string;
}

export interface InstitutionInfo {
  id: InstitutionId;
  shortName: string;
  fullName: string;
  focusSpmb: string;
  headName: string;
  rakorAttendance: string;
  reportDate?: string;
  strengths: string[];
  challenges: string[];
  priorities: string[];
  advantagesForSpmb: string[];
}

export interface CellRecord {
  institutionId: InstitutionId;
  indicatorId: IndicatorId;
  status: IndicatorStatus;
  summary: string;
  actionRequired: string;
  pic: string;
  deadline: string;
  evidence: string;
  lastUpdated: string;
  reviewerNote: string;
}

export interface ActionPlanItem {
  id: string;
  institutionId: InstitutionId;
  program: string;
  steps: string;
  pic: string;
  deadline: string;
  evidenceTarget: string;
  status: IndicatorStatus;
}

export interface SupportRequestItem {
  id: string;
  institutionId: InstitutionId;
  issue: string;
  impact: string;
  proposedSolution: string;
  foundationSupport: string;
  resolved: boolean;
}

export interface AdditionalNoteItem {
  id: string;
  institutionId: InstitutionId;
  title: string;
  content: string;
  updatedAt: string;
}

export interface MonitoringStage {
  id: string;
  stepNumber: number;
  dateLabel: string;
  title: string;
  description: string;
  completed: boolean;
  deliverables: {
    id: string;
    label: string;
    done: boolean;
  }[];
}

export interface MonitoringState {
  cells: Record<string, CellRecord>; // key: `${institutionId}:${indicatorId}`
  institutions: Record<InstitutionId, InstitutionInfo>;
  actionPlans: ActionPlanItem[];
  supportRequests: SupportRequestItem[];
  additionalNotes: AdditionalNoteItem[];
  stages: MonitoringStage[];
  weeklyUpdates: {
    id: string;
    date: string;
    institutionId: InstitutionId;
    author: string;
    progress: string;
    blocker: string;
  }[];
}

export interface InstitutionSubmissionPayload {
  schemaVersion: 1;
  exportedAt: string;
  institutionId: InstitutionId;
  institution: InstitutionInfo;
  cells: CellRecord[];
  actionPlans: ActionPlanItem[];
  supportRequests: SupportRequestItem[];
  additionalNotes?: AdditionalNoteItem[];
  weeklyUpdates: MonitoringState['weeklyUpdates'];
}
