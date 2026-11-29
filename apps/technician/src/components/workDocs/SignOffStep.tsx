import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  SAFETY_CHECKS,
  estimateTotals,
  formatDuration,
  formatMoney,
  hasSignature,
  itemCount,
  jobTotal,
  laborMinutesAt,
  photosOf,
  sumItems,
} from '../../workDocs/workDocMath';
import type { SignatureStroke, WorkDocDraft, WorkDocStep } from '../../workDocs/workDocTypes';
import SignaturePad from './SignaturePad';
import { Button, C, CheckRow, Panel } from './ui';

type Props = {
  draft: WorkDocDraft;
  update: (change: (current: WorkDocDraft) => WorkDocDraft) => void;
  now: number;
  suggestedName?: string;
  missing: Record<WorkDocStep, string[]>;
  onJump: (step: WorkDocStep) => void;
  onDrawingChange: (drawing: boolean) => void;
};

const STEP_NAMES: Record<WorkDocStep, string> = {
  estimate: 'Estimate',
  work: 'Materials & Labor',
  photos: 'Photos',
  signoff: 'Sign-off',
};

type SummaryItem = { label: string; value: string; ok: boolean; step: WorkDocStep };

// One summary line: status badge, label, value, and a chevron that opens the step
function StatusRow({ row, onPress }: { row: SummaryItem; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${row.label}, ${row.value}, ${row.ok ? 'done' : 'needs attention'}`}
      accessibilityHint={`Opens the ${STEP_NAMES[row.step]} step`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
    >
      <View style={[styles.badge, row.ok ? styles.badgeOk : styles.badgeWarn]}>
        <Text style={[styles.badgeText, { color: row.ok ? C.greenText : C.yellow }]}>{row.ok ? '✓' : '!'}</Text>
      </View>
      <Text style={styles.rowLabel}>{row.label}</Text>
      <Text style={styles.rowValue}>{row.value}</Text>
      <Text style={styles.chevron}>›</Text>
    </Pressable>
  );
}

export default function SignOffStep({ draft, update, now, suggestedName, missing, onJump, onDrawingChange }: Props) {
  const totals = estimateTotals(draft);
  const requiredSafety = SAFETY_CHECKS.filter((check) => check.required);
  const safetyDone = requiredSafety.every((check) => draft.safety.includes(check.id));
  const signed = hasSignature(draft.signature);

  const onStrokeEnd = useCallback(
    (stroke: SignatureStroke) => update((current) => ({ ...current, signature: [...current.signature, stroke] })),
    [update],
  );

  // jobs from other steps that still need attention, each one tappable
  const otherSteps = (Object.keys(missing) as WorkDocStep[]).filter(
    (step) => step !== 'signoff' && missing[step].length > 0,
  );

  const approved = draft.estimateStatus === 'approved';
  const laborMinutes = laborMinutesAt(draft, new Date(now));
  const parts = itemCount(draft.materials);
  const notes = draft.notes.trim();

  // ! only marks things that block completing the job; optional rows stay ✓
  const rows: SummaryItem[] = [
    {
      label: approved ? 'Approved estimate' : 'Estimate (not approved yet)',
      value: formatMoney(totals.total),
      ok: approved && missing.estimate.length === 0,
      step: 'estimate',
    },
    {
      label: 'Labor time',
      value: formatDuration(laborMinutes),
      ok: laborMinutes >= 1 && !draft.timerStartedAt,
      step: 'work',
    },
    {
      label: 'Materials',
      value: `${parts} ${parts === 1 ? 'item' : 'items'} · ${formatMoney(sumItems(draft.materials))}`,
      ok: true,
      step: 'work',
    },
    {
      label: 'Photos',
      value: `${photosOf(draft.photos, 'before').length} before · ${photosOf(draft.photos, 'after').length} after`,
      ok: missing.photos.length === 0,
      step: 'photos',
    },
    { label: 'Safety checks', value: safetyDone ? 'Done' : 'Not finished', ok: safetyDone, step: 'work' },
    { label: 'Work notes', value: notes ? 'Added' : 'None', ok: true, step: 'work' },
  ];

  return (
    <View style={{ gap: 16 }}>
      {otherSteps.length > 0 && (
        <View style={styles.todo}>
          <Text style={styles.todoTitle}>Finish these first</Text>
          {otherSteps.map((step) => (
            <Pressable
              key={step}
              accessibilityRole="button"
              accessibilityHint={`Opens the ${STEP_NAMES[step]} step`}
              onPress={() => onJump(step)}
              style={({ pressed }) => [styles.todoRow, pressed && { opacity: 0.7 }]}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.todoStep}>{STEP_NAMES[step]}</Text>
                {missing[step].map((item) => (
                  <Text key={item} style={styles.todoItem}>• {item}</Text>
                ))}
              </View>
              <Text style={styles.todoGo}>Go ›</Text>
            </Pressable>
          ))}
        </View>
      )}

      <Panel title="Job summary" hint="Read this back to the customer before they sign. Tap a row to open it.">
        <View>
          {rows.map((row) => (
            <StatusRow key={row.label} row={row} onPress={() => onJump(row.step)} />
          ))}
        </View>
        {!!notes && <Text style={styles.notes}>“{notes}”</Text>}
        <View style={styles.totalBox}>
          <View style={{ flex: 1 }}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalHint}>Estimate + materials</Text>
          </View>
          <Text accessibilityLabel={`Total ${formatMoney(jobTotal(draft))}`} style={styles.totalValue}>
            {formatMoney(jobTotal(draft))}
          </Text>
        </View>
      </Panel>

      <Panel title="Customer signature">
        <Text style={styles.fieldLabel}>Customer name</Text>
        <TextInput
          accessibilityLabel="Customer name"
          value={draft.customerName}
          maxLength={80}
          placeholder="Full name"
          placeholderTextColor={C.faint}
          autoCapitalize="words"
          onChangeText={(customerName) => update((current) => ({ ...current, customerName }))}
          style={styles.input}
        />
        {!!suggestedName && !draft.customerName && (
          <Pressable
            accessibilityRole="button"
            onPress={() => update((current) => ({ ...current, customerName: suggestedName }))}
            style={styles.suggest}
          >
            <Text style={styles.suggestText}>Use name on the job: {suggestedName}</Text>
          </Pressable>
        )}
        <SignaturePad strokes={draft.signature} onStrokeEnd={onStrokeEnd} onDrawingChange={onDrawingChange} />
        <View style={styles.signRow}>
          <Text style={[styles.signState, signed && { color: C.greenText }]}>
            {signed ? '✓ Signed' : 'Waiting for signature'}
          </Text>
          <View style={{ width: 110 }}>
            <Button
              kind="ghost"
              label="CLEAR"
              disabled={draft.signature.length === 0}
              onPress={() => update((current) => ({ ...current, signature: [] }))}
            />
          </View>
        </View>
        <CheckRow
          checked={draft.workConfirmed}
          label="The work is finished and I explained it to the customer."
          onToggle={() => update((current) => ({ ...current, workConfirmed: !current.workConfirmed }))}
        />
      </Panel>
    </View>
  );
}

const styles = StyleSheet.create({
  notes: { color: C.text, fontSize: 13, fontStyle: 'italic', lineHeight: 19 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 48,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.border,
  },
  badge: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  badgeOk: { borderColor: '#1E6B4C', backgroundColor: '#0F2A22' },
  badgeWarn: { borderColor: '#886B0B', backgroundColor: C.yellowSoft },
  badgeText: { fontSize: 13, fontWeight: '900' },
  rowLabel: { flex: 1, color: C.muted, fontSize: 15 },
  rowValue: { color: C.white, fontSize: 15, fontWeight: '700', textAlign: 'right', flexShrink: 1 },
  chevron: { color: C.faint, fontSize: 22, marginLeft: 2 },
  totalBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  totalLabel: { color: C.white, fontSize: 17, fontWeight: '800' },
  totalHint: { color: C.faint, fontSize: 12, marginTop: 2 },
  totalValue: { color: C.yellow, fontSize: 30, fontWeight: '900', letterSpacing: -0.5 },
  todo: {
    backgroundColor: '#2A1F05',
    borderColor: '#886B0B',
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 10,
  },
  todoTitle: { color: C.yellow, fontSize: 15, fontWeight: '800' },
  todoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  todoStep: { color: C.white, fontSize: 14, fontWeight: '800', marginBottom: 2 },
  todoItem: { color: C.text, fontSize: 13, lineHeight: 19 },
  todoGo: { color: C.yellow, fontSize: 14, fontWeight: '800' },
  fieldLabel: { color: C.muted, fontSize: 13, fontWeight: '700' },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    color: C.white,
    fontSize: 16,
    backgroundColor: C.bg,
  },
  suggest: { alignSelf: 'flex-start', paddingVertical: 4 },
  suggestText: { color: C.blue, fontSize: 13, fontWeight: '700' },
  signRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  signState: { color: C.muted, fontSize: 14, fontWeight: '700' },
});
