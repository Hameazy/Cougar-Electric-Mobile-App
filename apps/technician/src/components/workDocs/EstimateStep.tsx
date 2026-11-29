import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { ESTIMATE_PRESETS } from '../../workDocs/priceBook';
import {
  addOrIncrease,
  clampTaxPercent,
  estimateTotals,
  formatMoney,
  makeId,
} from '../../workDocs/workDocMath';
import type { LineItem, WorkDocDraft } from '../../workDocs/workDocTypes';
import { Button, C, CustomItemChip, LineItemList, Panel, QuickAddChips, SummaryRow } from './ui';

type Props = {
  draft: WorkDocDraft;
  update: (change: (current: WorkDocDraft) => WorkDocDraft) => void;
};

function formatTime(iso?: string) {
  if (!iso) return '';
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

export default function EstimateStep({ draft, update }: Props) {
  const approved = draft.estimateStatus === 'approved';
  const totals = estimateTotals(draft);
  const [taxText, setTaxText] = useState(draft.taxPercent ? String(draft.taxPercent) : '');
  const setItems = (estimate: LineItem[]) => update((current) => ({ ...current, estimate }));

  return (
    <View style={{ gap: 16 }}>
      <Panel
        title="Build the estimate"
        hint={approved
          ? 'The customer approved this estimate, so it is locked. Unlock it if the job changes.'
          : 'Tap a common job to add it, then adjust the quantity or price.'}
        right={
          <Text style={[styles.status, approved ? styles.statusApproved : styles.statusDraft]}>
            {approved ? 'APPROVED' : 'DRAFT'}
          </Text>
        }
      >
        {!approved && (
          // Custom item sits right under the presets so it's easy to spot
          <View style={styles.addGroup}>
            <QuickAddChips
              items={ESTIMATE_PRESETS}
              onAdd={(preset) => setItems(addOrIncrease(draft.estimate, preset.label, preset.unitPrice))}
            />
            <CustomItemChip
              onPress={() => setItems([...draft.estimate, { id: makeId(), label: '', quantity: 1, unitPrice: 0 }])}
            />
          </View>
        )}
        <LineItemList
          items={draft.estimate}
          locked={approved}
          onChange={setItems}
          emptyText="No items yet. Tap a common job or + Custom item above."
        />
      </Panel>

      <Panel title="Totals">
        <View style={styles.taxRow}>
          <Text style={styles.taxLabel}>Tax %</Text>
          <TextInput
            accessibilityLabel="Tax percent"
            editable={!approved}
            value={taxText}
            placeholder="0"
            placeholderTextColor={C.faint}
            keyboardType="decimal-pad"
            onChangeText={(text) => {
              setTaxText(text);
              const value = Number(text);
              if (text === '' || Number.isFinite(value)) {
                update((current) => ({ ...current, taxPercent: clampTaxPercent(text === '' ? 0 : value) }));
              }
            }}
            style={styles.taxInput}
          />
          <Text style={styles.taxHint}>Leave at 0 if your manager adds tax on the invoice.</Text>
        </View>
        <SummaryRow label="Subtotal" value={formatMoney(totals.subtotal)} />
        <SummaryRow label={`Tax (${draft.taxPercent}%)`} value={formatMoney(totals.tax)} />
        <View style={styles.divider} />
        <SummaryRow label="Estimate total" value={formatMoney(totals.total)} strong />
      </Panel>

      {approved ? (
        <View style={styles.approvedCard}>
          <Text style={styles.approvedTitle}>✓ Customer approved {formatTime(draft.approvedAt)}</Text>
          <Text style={styles.approvedText}>You can start the work. The approved estimate is saved with this job.</Text>
          <Button
            kind="ghost"
            label="UNLOCK TO EDIT"
            accessibilityHint="Clears the approval so you can change the estimate"
            onPress={() => update((current) => ({ ...current, estimateStatus: 'draft', approvedAt: undefined }))}
          />
        </View>
      ) : (
        <Panel title="Customer approval" hint="Walk the customer through the total, then tap once they agree.">
          <Button
            label="CUSTOMER APPROVED ESTIMATE"
            disabled={draft.estimate.length === 0 || totals.total <= 0}
            onPress={() =>
              update((current) => ({
                ...current,
                // drop empty custom rows so the approved estimate is clean
                estimate: current.estimate.filter((item) => item.label.trim() !== ''),
                estimateStatus: 'approved',
                approvedAt: new Date().toISOString(),
              }))
            }
          />
        </Panel>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  status: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    overflow: 'hidden',
  },
  statusDraft: { color: C.yellow, backgroundColor: C.yellowSoft },
  statusApproved: { color: C.bg, backgroundColor: C.green },
  addGroup: { gap: 10, paddingBottom: 4 },
  taxRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10 },
  taxLabel: { color: C.muted, fontSize: 15 },
  taxInput: {
    width: 72,
    minHeight: 40,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 10,
    color: C.white,
    fontSize: 15,
    backgroundColor: C.bg,
  },
  taxHint: { color: C.faint, fontSize: 12, flexBasis: '100%' },
  divider: { height: 1, backgroundColor: C.border },
  approvedCard: {
    backgroundColor: '#0F2A22',
    borderColor: '#1E6B4C',
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 10,
  },
  approvedTitle: { color: C.greenText, fontSize: 17, fontWeight: '800' },
  approvedText: { color: C.text, fontSize: 13, lineHeight: 19 },
});
