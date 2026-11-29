// Shapes for CE-46 (estimate and work documentation).
// Everything here is saved on the technician's phone for now. The Firestore
// rules don't let technicians write to serviceRequests yet, so syncing this
// to dispatch is planned for CSC 191.

export type LineItem = {
  id: string;
  label: string;
  quantity: number;
  unitPrice: number;
};

export type EstimateStatus = 'draft' | 'approved';

export type PhotoKind = 'before' | 'after';

export type JobPhoto = {
  id: string;
  uri: string;
  kind: PhotoKind;
  takenAt: string;
};

export type SignaturePoint = { x: number; y: number };
export type SignatureStroke = SignaturePoint[];

export type SafetyCheckId = 'power-off' | 'lockout' | 'tested' | 'cleaned';

export type WorkDocDraft = {
  jobId: string;
  estimate: LineItem[];
  taxPercent: number;
  estimateStatus: EstimateStatus;
  approvedAt?: string;
  materials: LineItem[];
  laborMinutes: number;
  // set while the labor timer is running, cleared when it's paused
  timerStartedAt?: string;
  notes: string;
  safety: SafetyCheckId[];
  photos: JobPhoto[];
  customerName: string;
  signature: SignatureStroke[];
  workConfirmed: boolean;
  completedAt?: string;
  updatedAt?: string;
};

export type WorkDocStep = 'estimate' | 'work' | 'photos' | 'signoff';

export const WORK_DOC_STEPS: { id: WorkDocStep; title: string; short: string }[] = [
  { id: 'estimate', title: 'Estimate', short: 'Estimate' },
  { id: 'work', title: 'Materials & Labor', short: 'Work' },
  { id: 'photos', title: 'Before & After Photos', short: 'Photos' },
  { id: 'signoff', title: 'Customer Sign-off', short: 'Sign-off' },
];
