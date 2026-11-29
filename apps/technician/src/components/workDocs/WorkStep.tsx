import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { MATERIAL_PRESETS } from '../../workDocs/priceBook';
import {
  MAX_LABOR_MINUTES,
  SAFETY_CHECKS,
  addOrIncrease,
  formatDuration,
  formatMoney,
  laborDigits,
  laborMinutesAt,
  laborMinutesFromParts,
  makeId,
  sumItems,
} from '../../workDocs/workDocMath';
import type { LineItem, WorkDocDraft } from '../../workDocs/workDocTypes';
import { Button, C, CheckRow, CustomItemChip, LineItemList, Panel, QuickAddChips } from './ui';

type Props = {
  draft: WorkDocDraft;
  update: (change: (current: WorkDocDraft) => WorkDocDraft) => void;
  now: number;
};

const NOTES_LIMIT = 1000;

export default function WorkStep({ draft, update, now }: Props) {
  const running = !!draft.timerStartedAt;
  const minutes = laborMinutesAt(draft, new Date(now));
  const setMaterials = (materials: LineItem[]) => update((current) => ({ ...current, materials }));

  const startTimer = () => update((current) => ({ ...current, timerStartedAt: new Date().toISOString() }));
  const pauseTimer = () =>
    update((current) => ({
      ...current,
      laborMinutes: laborMinutesAt(current, new Date()),
      timerStartedAt: undefined,
    }));
  const adjust = (delta: number) =>
    update((current) => ({
      ...current,
      laborMinutes: Math.max(0, Math.min(MAX_LABOR_MINUTES, current.laborMinutes + delta)),
    }));

  // The field being typed in keeps its own text, so clearing it doesn't snap back to "0"
  const [typing, setTyping] = useState<{ part: 'hours' | 'minutes'; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const shownHours = Math.floor(minutes / 60);
  const shownMinutes = Math.floor(minutes % 60);

  const typePart = (part: 'hours' | 'minutes', text: string) => {
    const digits = laborDigits(text);
    const value = Number(digits || 0);
    const total = part === 'hours'
      ? laborMinutesFromParts(value, shownMinutes)
      : laborMinutesFromParts(shownHours, value);
    update((current) => ({ ...current, laborMinutes: total }));
    // show the clamped value, e.g. 75 minutes becomes 59
    const clamped = part === 'hours' ? Math.floor(total / 60) : total % 60;
    setTyping({ part, text: digits === '' ? '' : String(clamped) });
  };

  const partInput = (part: 'hours' | 'minutes', label: string, value: number) => (
    <View style={styles.partField}>
      <TextInput
        accessibilityLabel={`Labor ${part}`}
        accessibilityHint={running ? 'Pause the timer to edit' : undefined}
        editable={!running}
        value={typing?.part === part ? typing.text : String(value)}
        onFocus={() => setTyping({ part, text: String(value) })}
        onBlur={() => setTyping(null)}
        onChangeText={(text) => typePart(part, text)}
        keyboardType="number-pad"
        maxLength={2}
        selectTextOnFocus
        placeholder="0"
        placeholderTextColor={C.faint}
        style={[styles.partInput, running && styles.partInputLocked]}
      />
      <Text style={styles.partLabel}>{label}</Text>
    </View>
  );

  return (
    <View style={{ gap: 16 }}>
      <Panel title="Labor time" hint="Start the timer when you begin work, or type the hours and minutes yourself.">
        <View style={styles.timerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.timerValue}>{formatDuration(minutes)}</Text>
            <Text style={[styles.timerState, running && { color: C.greenText }]}>
              {running ? '● Timer running' : minutes > 0 ? 'Timer paused' : 'Not started'}
            </Text>
          </View>
          <View style={{ width: 132 }}>
            <Button label={running ? 'PAUSE' : minutes > 0 ? 'RESUME' : 'START'} onPress={running ? pauseTimer : startTimer} />
          </View>
        </View>

        <View style={styles.partsRow}>
          {partInput('hours', 'Hours', shownHours)}
          {partInput('minutes', 'Minutes', shownMinutes)}
        </View>
        {running && <Text style={styles.lockedHint}>Pause the timer to edit</Text>}

        <View style={styles.adjustRow}>
          {[-15, 15, 30].map((delta) => (
            <View key={delta} style={{ flex: 1 }}>
              <Button
                kind="ghost"
                label={`${delta > 0 ? '+' : '−'}${Math.abs(delta)}m`}
                accessibilityLabel={`${delta > 0 ? 'Add' : 'Subtract'} ${Math.abs(delta)} minutes`}
                disabled={running || (delta < 0 && draft.laborMinutes <= 0)}
                onPress={() => adjust(delta)}
              />
            </View>
          ))}
        </View>

        {/* Inline confirm, since Alert buttons don't work on web */}
        {confirmReset ? (
          <View style={styles.confirmCard}>
            <Text style={styles.confirmText}>Reset labor time to 0? This can’t be undone.</Text>
            <View style={styles.confirmRow}>
              <Button kind="ghost" compact label="CANCEL" onPress={() => setConfirmReset(false)} />
              <Button
                kind="danger"
                compact
                label="RESET"
                accessibilityLabel="Confirm reset labor time to zero"
                onPress={() => {
                  update((current) => ({ ...current, laborMinutes: 0 }));
                  setConfirmReset(false);
                }}
              />
            </View>
          </View>
        ) : (
          <View style={styles.resetRow}>
            <Button
              kind="ghost"
              compact
              label="Reset"
              accessibilityLabel="Reset labor time"
              accessibilityHint="Asks to confirm before setting the time to 0"
              disabled={running || draft.laborMinutes <= 0}
              onPress={() => setConfirmReset(true)}
            />
          </View>
        )}
      </Panel>

      <Panel
        title="Materials used"
        hint="Parts you installed. This helps the office restock the truck and bill correctly."
        right={<Text style={styles.total}>{formatMoney(sumItems(draft.materials))}</Text>}
      >
        {/* Same layout as the estimate: presets, then the dashed custom chip */}
        <View style={styles.addGroup}>
          <QuickAddChips
            items={MATERIAL_PRESETS}
            onAdd={(preset) => setMaterials(addOrIncrease(draft.materials, preset.label, preset.unitPrice))}
          />
          <CustomItemChip
            label="Other part"
            onPress={() => setMaterials([...draft.materials, { id: makeId(), label: '', quantity: 1, unitPrice: 0 }])}
          />
        </View>
        <LineItemList
          items={draft.materials}
          onChange={setMaterials}
          emptyText="No materials yet. Tap a part or + Other part above."
        />
      </Panel>

      <Panel title="Safety checklist" hint="Required items must be checked before the job can be completed.">
        {SAFETY_CHECKS.map((check) => {
          const checked = draft.safety.includes(check.id);
          return (
            <CheckRow
              key={check.id}
              checked={checked}
              label={check.label}
              badge={check.required ? 'REQUIRED' : undefined}
              onToggle={() =>
                update((current) => ({
                  ...current,
                  safety: checked
                    ? current.safety.filter((id) => id !== check.id)
                    : [...current.safety, check.id],
                }))
              }
            />
          );
        })}
      </Panel>

      <Panel title="Work notes" hint="What you found, what you fixed, and anything the customer should watch for.">
        <TextInput
          accessibilityLabel="Work notes"
          multiline
          value={draft.notes}
          maxLength={NOTES_LIMIT}
          placeholder="e.g. Kitchen GFCI was tripped by a failed outlet. Replaced outlet and tested the circuit."
          placeholderTextColor={C.faint}
          onChangeText={(notes) => update((current) => ({ ...current, notes }))}
          style={styles.notes}
        />
        <Text style={styles.count}>{draft.notes.length}/{NOTES_LIMIT}</Text>
      </Panel>
    </View>
  );
}

const styles = StyleSheet.create({
  addGroup: { gap: 10, paddingBottom: 4 },
  timerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  timerValue: { color: C.white, fontSize: 34, fontWeight: '900', letterSpacing: -1 },
  timerState: { color: C.muted, fontSize: 13, fontWeight: '700' },
  adjustRow: { flexDirection: 'row', gap: 8 },
  partsRow: { flexDirection: 'row', gap: 12 },
  partField: { flex: 1, gap: 6 },
  partInput: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    color: C.white,
    fontSize: 22,
    fontWeight: '800',
    backgroundColor: C.bg,
  },
  partInputLocked: { opacity: 0.5 },
  partLabel: { color: C.muted, fontSize: 12, fontWeight: '700' },
  lockedHint: { color: C.yellow, fontSize: 12, fontWeight: '700' },
  resetRow: { flexDirection: 'row', justifyContent: 'flex-end' },
  confirmCard: {
    borderWidth: 1,
    borderColor: '#FF6B6B66',
    borderRadius: 14,
    padding: 12,
    gap: 10,
  },
  confirmText: { color: C.text, fontSize: 13 },
  confirmRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  total: { color: C.white, fontSize: 16, fontWeight: '800' },
  notes: {
    minHeight: 110,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 14,
    padding: 12,
    color: C.white,
    fontSize: 15,
    lineHeight: 21,
    textAlignVertical: 'top',
    backgroundColor: C.bg,
  },
  count: { color: C.faint, fontSize: 12, textAlign: 'right' },
});
