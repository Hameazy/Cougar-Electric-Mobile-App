// Small building blocks shared by the CE-46 form steps.
// Colors match the rest of the technician app (navy + Cougar yellow).
import { ReactNode, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { clampQuantity, formatMoney, lineTotal, parseMoneyInput } from '../../workDocs/workDocMath';
import type { LineItem } from '../../workDocs/workDocTypes';

export const C = {
  bg: '#07101F',
  card: '#101827',
  cardRaised: '#142139',
  border: '#293244',
  yellow: '#F5B900',
  yellowSoft: '#F5B90022',
  blue: '#65ABFF',
  green: '#20CC79',
  greenText: '#53E49A',
  red: '#FF6B6B',
  white: '#FFFFFF',
  text: '#D9E1EE',
  muted: '#94A2B8',
  faint: '#697991',
};

export function Panel({
  title,
  hint,
  right,
  children,
}: {
  title: string;
  hint?: string;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
    <View style={ui.panel}>
      <View style={ui.panelHeader}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text accessibilityRole="header" style={ui.panelTitle}>{title}</Text>
          {!!hint && <Text style={ui.hint}>{hint}</Text>}
        </View>
        {right}
      </View>
      {children}
    </View>
  );
}

export function QuickAddChips({
  items,
  onAdd,
}: {
  items: { label: string; unitPrice: number }[];
  onAdd: (item: { label: string; unitPrice: number }) => void;
}) {
  return (
    <View style={ui.chipWrap}>
      {items.map((item) => (
        <Pressable
          key={item.label}
          accessibilityRole="button"
          accessibilityLabel={`Add ${item.label}, ${formatMoney(item.unitPrice)}`}
          onPress={() => onAdd(item)}
          style={({ pressed }) => [ui.chip, pressed && ui.pressed]}
        >
          <Text style={ui.chipPlus}>+</Text>
          <Text style={ui.chipText}>{item.label}</Text>
          <Text style={ui.chipPrice}>{formatMoney(item.unitPrice)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

// Dashed chip so the custom option sits with the quick-add chips but reads as different
export function CustomItemChip({ onPress, label = 'Custom item' }: { onPress: () => void; label?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Add ${label.toLowerCase()}`}
      onPress={onPress}
      style={({ pressed }) => [ui.chip, ui.chipCustom, pressed && ui.pressed]}
    >
      <Text style={ui.chipPlus}>+</Text>
      <Text style={ui.chipText}>{label}</Text>
    </Pressable>
  );
}

function QtyStepper({ value, onChange, disabled }: { value: number; onChange: (n: number) => void; disabled?: boolean }) {
  return (
    <View style={ui.stepper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        disabled={disabled || value <= 1}
        onPress={() => onChange(clampQuantity(value - 1))}
        style={[ui.stepBtn, (disabled || value <= 1) && ui.disabled]}
      >
        <Text style={ui.stepText}>−</Text>
      </Pressable>
      <Text accessibilityLabel={`Quantity ${value}`} style={ui.qty}>{value}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        disabled={disabled}
        onPress={() => onChange(clampQuantity(value + 1))}
        style={[ui.stepBtn, disabled && ui.disabled]}
      >
        <Text style={ui.stepText}>+</Text>
      </Pressable>
    </View>
  );
}

// Keeps what the person typed (like "18.") while only saving valid prices.
function PriceField({ value, onChange, disabled }: { value: number; onChange: (n: number) => void; disabled?: boolean }) {
  const [text, setText] = useState(value ? String(value) : '');
  const valid = text === '' || parseMoneyInput(text) !== null;
  return (
    <View style={[ui.priceBox, !valid && { borderColor: C.red }]}>
      <Text style={ui.dollar}>$</Text>
      <TextInput
        accessibilityLabel="Price each"
        editable={!disabled}
        value={text}
        placeholder="0.00"
        placeholderTextColor={C.faint}
        keyboardType="decimal-pad"
        onChangeText={(next) => {
          setText(next);
          const parsed = parseMoneyInput(next);
          if (parsed !== null) onChange(parsed);
          else if (next === '') onChange(0);
        }}
        style={ui.priceInput}
      />
    </View>
  );
}

export function LineItemList({
  items,
  onChange,
  locked,
  emptyText,
}: {
  items: LineItem[];
  onChange: (items: LineItem[]) => void;
  locked?: boolean;
  emptyText: string;
}) {
  if (items.length === 0) {
    return <Text style={ui.empty}>{emptyText}</Text>;
  }
  const edit = (id: string, change: Partial<LineItem>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...change } : item)));

  return (
    <View style={{ gap: 10 }}>
      {items.map((item) => (
        <View key={item.id} style={ui.lineItem}>
          <View style={ui.lineTop}>
            <TextInput
              accessibilityLabel="Item description"
              editable={!locked}
              value={item.label}
              placeholder="Describe the work or part"
              placeholderTextColor={C.faint}
              maxLength={80}
              onChangeText={(label) => edit(item.id, { label })}
              style={ui.lineLabel}
            />
            {!locked && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item.label || 'item'}`}
                hitSlop={10}
                onPress={() => onChange(items.filter((other) => other.id !== item.id))}
                style={ui.remove}
              >
                <Text style={ui.removeText}>×</Text>
              </Pressable>
            )}
          </View>
          <View style={ui.lineBottom}>
            <QtyStepper value={item.quantity} disabled={locked} onChange={(quantity) => edit(item.id, { quantity })} />
            <PriceField value={item.unitPrice} disabled={locked} onChange={(unitPrice) => edit(item.id, { unitPrice })} />
            <Text style={ui.lineTotal}>{formatMoney(lineTotal(item))}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export function CheckRow({
  checked,
  label,
  badge,
  onToggle,
}: {
  checked: boolean;
  label: string;
  badge?: string;
  onToggle: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={({ pressed }) => [ui.checkRow, pressed && ui.pressed]}
    >
      <View style={[ui.checkBox, checked && ui.checkBoxOn]}>
        {checked && <Text style={ui.checkMark}>✓</Text>}
      </View>
      <Text style={[ui.checkLabel, checked && { color: C.white }]}>{label}</Text>
      {!!badge && <Text style={ui.badge}>{badge}</Text>}
    </Pressable>
  );
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled,
  accessibilityHint,
  accessibilityLabel,
  compact,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'ghost' | 'danger';
  disabled?: boolean;
  accessibilityHint?: string;
  accessibilityLabel?: string;
  // smaller button for secondary actions like Reset
  compact?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      accessibilityHint={accessibilityHint}
      accessibilityLabel={accessibilityLabel}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        ui.button,
        compact && ui.buttonCompact,
        kind === 'primary' && ui.buttonPrimary,
        kind === 'ghost' && ui.buttonGhost,
        kind === 'danger' && ui.buttonDanger,
        disabled && ui.disabled,
        pressed && ui.pressed,
      ]}
    >
      <Text style={[ui.buttonText, compact && ui.buttonTextCompact, kind === 'primary' ? { color: C.bg } : { color: kind === 'danger' ? C.red : C.yellow }]}>
        {label}
      </Text>
    </Pressable>
  );
}

export function SummaryRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <View style={ui.summaryRow}>
      <Text style={[ui.summaryLabel, strong && { color: C.white, fontWeight: '800' }]}>{label}</Text>
      <Text style={[ui.summaryValue, strong && { color: C.yellow, fontSize: 22 }]}>{value}</Text>
    </View>
  );
}

export const ui = StyleSheet.create({
  panel: {
    backgroundColor: C.card,
    borderColor: C.border,
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    gap: 14,
  },
  panelHeader: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  panelTitle: { color: C.white, fontSize: 18, fontWeight: '800' },
  hint: { color: C.muted, fontSize: 13, lineHeight: 19 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#886B0B',
    backgroundColor: C.yellowSoft,
  },
  chipCustom: { alignSelf: 'flex-start', borderStyle: 'dashed', borderColor: C.yellow, backgroundColor: 'transparent' },
  chipPlus: { color: C.yellow, fontSize: 16, fontWeight: '900' },
  chipText: { color: C.text, fontSize: 13, fontWeight: '700' },
  chipPrice: { color: C.muted, fontSize: 12 },
  empty: {
    color: C.muted,
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 18,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: C.border,
    borderRadius: 14,
  },
  lineItem: {
    backgroundColor: C.cardRaised,
    borderRadius: 14,
    padding: 12,
    gap: 10,
  },
  lineTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  lineLabel: { flex: 1, color: C.white, fontSize: 15, fontWeight: '700', paddingVertical: 6 },
  remove: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B6B22',
  },
  removeText: { color: C.red, fontSize: 20, fontWeight: '700', lineHeight: 22 },
  lineBottom: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.bg, borderRadius: 12 },
  stepBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  stepText: { color: C.yellow, fontSize: 22, fontWeight: '800' },
  qty: { color: C.white, minWidth: 26, textAlign: 'center', fontSize: 16, fontWeight: '800' },
  priceBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 10,
    minHeight: 40,
    backgroundColor: C.bg,
  },
  dollar: { color: C.muted, fontSize: 15, marginRight: 4 },
  priceInput: { flex: 1, color: C.white, fontSize: 15, paddingVertical: 8, minWidth: 40 },
  lineTotal: { color: C.white, fontSize: 15, fontWeight: '800', minWidth: 76, textAlign: 'right' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingVertical: 4 },
  checkBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: C.faint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxOn: { backgroundColor: C.green, borderColor: C.green },
  checkMark: { color: C.bg, fontSize: 16, fontWeight: '900' },
  checkLabel: { flex: 1, color: C.text, fontSize: 15, lineHeight: 21 },
  badge: {
    color: C.yellow,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    borderWidth: 1,
    borderColor: '#886B0B',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  button: {
    minHeight: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  buttonPrimary: { backgroundColor: C.yellow },
  buttonGhost: { borderWidth: 1, borderColor: '#886B0B' },
  buttonDanger: { borderWidth: 1, borderColor: '#FF6B6B66' },
  buttonText: { fontSize: 15, fontWeight: '900', letterSpacing: 0.5, textAlign: 'center' },
  buttonCompact: { minHeight: 40, paddingHorizontal: 16 },
  buttonTextCompact: { fontSize: 13 },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.7 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  summaryLabel: { color: C.muted, fontSize: 15 },
  summaryValue: { color: C.white, fontSize: 15, fontWeight: '700' },
});
