// Plain helper functions for CE-46. No React in here, so they're easy to test
// with `node --test` (see workDocMath.test.mjs).
// Only types are imported, so Node's test runner can load this file directly.
import type {
  JobPhoto,
  LineItem,
  SafetyCheckId,
  SignatureStroke,
  WorkDocDraft,
  WorkDocStep,
} from './workDocTypes';

// Required checks first, then the optional ones
export const SAFETY_CHECKS: { id: SafetyCheckId; label: string; required: boolean }[] = [
  { id: 'power-off', label: 'Power shut off and verified with a tester', required: true },
  { id: 'tested', label: 'Circuit tested after the repair', required: true },
  { id: 'lockout', label: 'Breaker locked out and tagged', required: false },
  { id: 'cleaned', label: 'Work area cleaned up', required: false },
];

export function emptyDraft(jobId: string): WorkDocDraft {
  return {
    jobId,
    estimate: [],
    taxPercent: 0,
    estimateStatus: 'draft',
    materials: [],
    laborMinutes: 0,
    notes: '',
    safety: [],
    photos: [],
    customerName: '',
    signature: [],
    workConfirmed: false,
  };
}

export const MAX_QUANTITY = 999;
export const MAX_PRICE = 100000;
export const MAX_TAX_PERCENT = 15;
export const MAX_LABOR_HOURS = 24;
export const MAX_LABOR_MINUTES = MAX_LABOR_HOURS * 60;

// Keeps only digits from a typed hours/minutes value (2 at most)
export function laborDigits(text: string): string {
  return text.replace(/\D/g, '').slice(0, 2);
}

// Hours 0–24 and minutes 0–59, capped at 24h total
export function laborMinutesFromParts(hours: number, minutes: number): number {
  const h = Math.min(MAX_LABOR_HOURS, Math.max(0, Math.floor(hours) || 0));
  const m = Math.min(59, Math.max(0, Math.floor(minutes) || 0));
  return Math.min(MAX_LABOR_MINUTES, h * 60 + m);
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function lineTotal(item: LineItem): number {
  return roundMoney(item.quantity * item.unitPrice);
}

export function sumItems(items: LineItem[]): number {
  return roundMoney(items.reduce((total, item) => total + lineTotal(item), 0));
}

export function estimateTotals(draft: Pick<WorkDocDraft, 'estimate' | 'taxPercent'>) {
  const subtotal = sumItems(draft.estimate);
  const tax = roundMoney(subtotal * (draft.taxPercent / 100));
  return { subtotal, tax, total: roundMoney(subtotal + tax) };
}

// "$1,234.50" without relying on Intl, which isn't complete on every phone
export function formatMoney(value: number): string {
  const sign = value < 0 ? '-' : '';
  const [whole, cents] = Math.abs(roundMoney(value)).toFixed(2).split('.');
  return `${sign}$${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${cents}`;
}

// Accepts what people actually type: "189", "189.5", "$1,200"
export function parseMoneyInput(text: string): number | null {
  const cleaned = text.replace(/[$,\s]/g, '');
  if (!/^\d*\.?\d{0,2}$/.test(cleaned) || cleaned === '' || cleaned === '.') return null;
  const value = Number(cleaned);
  return Number.isFinite(value) && value <= MAX_PRICE ? value : null;
}

export function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.min(MAX_QUANTITY, Math.max(1, Math.round(value)));
}

export function clampTaxPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(MAX_TAX_PERCENT, Math.max(0, Math.round(value * 100) / 100));
}

// Total number of parts used, counting quantities (2 outlets = 2 items)
export function itemCount(items: LineItem[]): number {
  return items.reduce((count, item) => count + item.quantity, 0);
}

// What the customer sees on sign-off: estimate (with tax) plus materials
export function jobTotal(draft: Pick<WorkDocDraft, 'estimate' | 'taxPercent' | 'materials'>): number {
  return roundMoney(estimateTotals(draft).total + sumItems(draft.materials));
}

// Labor time including a timer that's still running
export function laborMinutesAt(
  draft: Pick<WorkDocDraft, 'laborMinutes' | 'timerStartedAt'>,
  now: Date,
): number {
  if (!draft.timerStartedAt) return draft.laborMinutes;
  const started = new Date(draft.timerStartedAt).getTime();
  if (Number.isNaN(started)) return draft.laborMinutes;
  const running = Math.max(0, (now.getTime() - started) / 60000);
  return draft.laborMinutes + running;
}

export function formatDuration(minutes: number): string {
  const total = Math.max(0, Math.floor(minutes));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

export function hasSignature(strokes: SignatureStroke[]): boolean {
  // a single tap isn't a signature, so ask for a few points in total
  return strokes.reduce((count, stroke) => count + stroke.length, 0) >= 6;
}

export function photosOf(photos: JobPhoto[], kind: JobPhoto['kind']): JobPhoto[] {
  return photos.filter((photo) => photo.kind === kind);
}

const requiredSafety = SAFETY_CHECKS.filter((check) => check.required).map((check) => check.id);

// What's still missing in each step. An empty list means the step is done.
export function missingByStep(draft: WorkDocDraft, now: Date): Record<WorkDocStep, string[]> {
  const estimate: string[] = [];
  if (draft.estimate.length === 0) estimate.push('Add at least one estimate item');
  if (draft.estimateStatus !== 'approved') estimate.push('Get the customer to approve the estimate');

  const work: string[] = [];
  if (laborMinutesAt(draft, now) < 1) work.push('Log your labor time');
  if (draft.timerStartedAt) work.push('Stop the labor timer');
  requiredSafety.forEach((id) => {
    if (!draft.safety.includes(id)) {
      const label = SAFETY_CHECKS.find((check) => check.id === id)?.label ?? id;
      work.push(`Safety: ${label.toLowerCase()}`);
    }
  });

  const photos: string[] = [];
  if (photosOf(draft.photos, 'before').length === 0) photos.push('Add a before photo');
  if (photosOf(draft.photos, 'after').length === 0) photos.push('Add an after photo');

  const signoff: string[] = [];
  if (!draft.customerName.trim()) signoff.push("Enter the customer's name");
  if (!hasSignature(draft.signature)) signoff.push('Get the customer signature');
  if (!draft.workConfirmed) signoff.push('Confirm the work is complete');

  return { estimate, work, photos, signoff };
}

export function missingForCompletion(draft: WorkDocDraft, now: Date): string[] {
  const missing = missingByStep(draft, now);
  return [...missing.estimate, ...missing.work, ...missing.photos, ...missing.signoff];
}

// Adds a price-book item, or bumps the quantity if it's already on the list
export function addOrIncrease(items: LineItem[], label: string, unitPrice: number): LineItem[] {
  const existing = items.find((item) => item.label === label && item.unitPrice === unitPrice);
  if (existing) {
    return items.map((item) => (
      item === existing ? { ...item, quantity: clampQuantity(item.quantity + 1) } : item
    ));
  }
  return [...items, { id: makeId(), label, quantity: 1, unitPrice }];
}

export function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// ---- reading a saved draft back safely ----
// Anything saved on the phone could be old or broken, so check every field.

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readLineItems(value: unknown): LineItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!isRecord(item)) return [];
    const { id, label, quantity, unitPrice } = item;
    if (typeof id !== 'string' || typeof label !== 'string') return [];
    if (typeof quantity !== 'number' || typeof unitPrice !== 'number') return [];
    if (!Number.isFinite(unitPrice) || unitPrice < 0 || unitPrice > MAX_PRICE) return [];
    return [{ id, label: label.slice(0, 80), quantity: clampQuantity(quantity), unitPrice: roundMoney(unitPrice) }];
  });
}

function readPhotos(value: unknown): JobPhoto[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((photo) => {
    if (!isRecord(photo)) return [];
    const { id, uri, kind, takenAt } = photo;
    if (typeof id !== 'string' || typeof uri !== 'string' || typeof takenAt !== 'string') return [];
    if (kind !== 'before' && kind !== 'after') return [];
    return [{ id, uri, kind, takenAt }];
  });
}

function readSignature(value: unknown): SignatureStroke[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter(Array.isArray)
    .map((stroke: unknown[]) => stroke.flatMap((point) => (
      isRecord(point) && Number.isFinite(point.x) && Number.isFinite(point.y)
        ? [{ x: point.x as number, y: point.y as number }]
        : []
    )))
    .filter((stroke) => stroke.length > 0);
}

const SAFETY_IDS = SAFETY_CHECKS.map((check) => check.id);

function readOptionalText(value: unknown): string | undefined {
  return typeof value === 'string' && value ? value : undefined;
}

export function readSavedDraft(value: unknown, jobId: string): WorkDocDraft {
  const fresh = emptyDraft(jobId);
  if (!isRecord(value) || value.jobId !== jobId) return fresh;
  return {
    jobId,
    estimate: readLineItems(value.estimate),
    taxPercent: typeof value.taxPercent === 'number' ? clampTaxPercent(value.taxPercent) : 0,
    estimateStatus: value.estimateStatus === 'approved' ? 'approved' : 'draft',
    approvedAt: readOptionalText(value.approvedAt),
    materials: readLineItems(value.materials),
    laborMinutes: typeof value.laborMinutes === 'number' && value.laborMinutes >= 0
      ? Math.min(value.laborMinutes, MAX_LABOR_MINUTES)
      : 0,
    timerStartedAt: readOptionalText(value.timerStartedAt),
    notes: typeof value.notes === 'string' ? value.notes.slice(0, 1000) : '',
    safety: Array.isArray(value.safety)
      ? value.safety.filter((id): id is SafetyCheckId => SAFETY_IDS.includes(id as SafetyCheckId))
      : [],
    photos: readPhotos(value.photos),
    customerName: typeof value.customerName === 'string' ? value.customerName.slice(0, 80) : '',
    signature: readSignature(value.signature),
    workConfirmed: value.workConfirmed === true,
    completedAt: readOptionalText(value.completedAt),
    updatedAt: readOptionalText(value.updatedAt),
  };
}
