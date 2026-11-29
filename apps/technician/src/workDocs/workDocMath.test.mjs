import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addOrIncrease,
  clampQuantity,
  emptyDraft,
  estimateTotals,
  formatDuration,
  formatMoney,
  hasSignature,
  itemCount,
  jobTotal,
  laborDigits,
  laborMinutesAt,
  laborMinutesFromParts,
  missingByStep,
  missingForCompletion,
  parseMoneyInput,
  readSavedDraft,
} from './workDocMath.ts';

const item = (label, quantity, unitPrice) => ({ id: label, label, quantity, unitPrice });

test('estimate totals add line items and tax', () => {
  const totals = estimateTotals({
    estimate: [item('Outlet replacement', 2, 189), item('Diagnostic fee', 1, 89.5)],
    taxPercent: 7.75,
  });
  assert.equal(totals.subtotal, 467.5);
  assert.equal(totals.tax, 36.23);
  assert.equal(totals.total, 503.73);
});

test('sign-off total adds materials to the estimate', () => {
  const draft = {
    estimate: [item('Outlet replacement', 2, 189)],
    taxPercent: 10,
    materials: [item('Wire nuts', 3, 0.5), item('GFCI outlet', 1, 24)],
  };
  assert.equal(itemCount(draft.materials), 4);
  assert.equal(jobTotal(draft), 441.3);
});

test('money formatting and parsing', () => {
  assert.equal(formatMoney(1234.5), '$1,234.50');
  assert.equal(formatMoney(0), '$0.00');
  assert.equal(parseMoneyInput('$1,200'), 1200);
  assert.equal(parseMoneyInput('189.5'), 189.5);
  assert.equal(parseMoneyInput('abc'), null);
  assert.equal(parseMoneyInput('1.234'), null);
  assert.equal(parseMoneyInput(''), null);
});

test('quantities stay between 1 and 999', () => {
  assert.equal(clampQuantity(0), 1);
  assert.equal(clampQuantity(2.6), 3);
  assert.equal(clampQuantity(5000), 999);
  assert.equal(clampQuantity(Number.NaN), 1);
});

test('labor time includes a running timer', () => {
  const now = new Date('2026-11-30T18:30:00Z');
  assert.equal(laborMinutesAt({ laborMinutes: 15 }, now), 15);
  assert.equal(
    laborMinutesAt({ laborMinutes: 15, timerStartedAt: '2026-11-30T18:00:00Z' }, now),
    45,
  );
  assert.equal(formatDuration(45), '45 min');
  assert.equal(formatDuration(75), '1 h 15 min');
  assert.equal(formatDuration(120), '2 h');
});

test('typed labor time stays within 0–59 min and 24 h', () => {
  assert.equal(laborDigits('1a5'), '15');
  assert.equal(laborDigits('-123'), '12');
  assert.equal(laborMinutesFromParts(2, 30), 150);
  assert.equal(laborMinutesFromParts(1, 75), 119);
  assert.equal(laborMinutesFromParts(30, 0), 1440);
  assert.equal(laborMinutesFromParts(24, 45), 1440);
  assert.equal(laborMinutesFromParts(Number.NaN, -5), 0);
});

test('a single tap is not a signature', () => {
  assert.equal(hasSignature([[{ x: 1, y: 1 }]]), false);
  assert.equal(hasSignature([[1, 2, 3, 4, 5, 6].map((n) => ({ x: n, y: n }))]), true);
});

test('a new draft lists everything that is missing', () => {
  const missing = missingByStep(emptyDraft('job-1'), new Date());
  assert.equal(missing.estimate.length, 2);
  assert.ok(missing.work.some((text) => text.includes('labor')));
  assert.equal(missing.photos.length, 2);
  assert.equal(missing.signoff.length, 3);
});

test('a finished draft has nothing missing', () => {
  const draft = {
    ...emptyDraft('job-1'),
    estimate: [item('Outlet replacement', 1, 189)],
    estimateStatus: 'approved',
    laborMinutes: 50,
    safety: ['power-off', 'tested'],
    photos: [
      { id: 'a', uri: 'file://a.jpg', kind: 'before', takenAt: '2026-11-30T18:00:00Z' },
      { id: 'b', uri: 'file://b.jpg', kind: 'after', takenAt: '2026-11-30T19:00:00Z' },
    ],
    customerName: 'Sarah M.',
    signature: [[1, 2, 3, 4, 5, 6].map((n) => ({ x: n * 4, y: n }))],
    workConfirmed: true,
  };
  assert.deepEqual(missingForCompletion(draft, new Date()), []);
});

test('a running timer blocks completion', () => {
  const draft = { ...emptyDraft('job-1'), laborMinutes: 30, timerStartedAt: new Date().toISOString() };
  assert.ok(missingByStep(draft, new Date()).work.includes('Stop the labor timer'));
});

test('saved drafts are checked before use', () => {
  assert.deepEqual(readSavedDraft(null, 'job-1'), emptyDraft('job-1'));
  // a draft saved for a different job is ignored
  assert.deepEqual(readSavedDraft({ jobId: 'other' }, 'job-1'), emptyDraft('job-1'));

  const restored = readSavedDraft({
    jobId: 'job-1',
    estimate: [item('Outlet', 2, 189), { id: 'bad', label: 'Broken', quantity: 'x', unitPrice: 5 }],
    taxPercent: 99,
    estimateStatus: 'approved',
    safety: ['power-off', 'made-up'],
    photos: [{ id: 'p', uri: 'file://p.jpg', kind: 'sideways', takenAt: 'now' }],
    signature: [[{ x: 1, y: 2 }, { x: 'no', y: 3 }]],
    workConfirmed: 'yes',
  }, 'job-1');
  assert.equal(restored.estimate.length, 1);
  assert.equal(restored.taxPercent, 15);
  assert.equal(restored.estimateStatus, 'approved');
  assert.deepEqual(restored.safety, ['power-off']);
  assert.deepEqual(restored.photos, []);
  assert.deepEqual(restored.signature, [[{ x: 1, y: 2 }]]);
  assert.equal(restored.workConfirmed, false);
});

test('tapping the same price-book item twice raises the quantity', () => {
  const once = addOrIncrease([], 'Outlet replacement', 189);
  const twice = addOrIncrease(once, 'Outlet replacement', 189);
  assert.equal(twice.length, 1);
  assert.equal(twice[0].quantity, 2);
  assert.equal(addOrIncrease(twice, 'Diagnostic fee', 89).length, 2);
});
