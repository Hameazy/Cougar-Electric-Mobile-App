import { useLocalSearchParams } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import TechnicianScreen from '../../components/TechnicianScreen';
import { goBackToOnSite, normalizeRequestId } from './onSiteLinks';

type OnSiteSubScreenProps = {
  title: string;
  subtitle: string;
  step: string;
  accentColor?: string;
  children: ReactNode;
};

export default function OnSiteSubScreen({
  title,
  subtitle,
  step,
  accentColor = '#F5B900',
  children,
}: OnSiteSubScreenProps) {
  const params = useLocalSearchParams<{ requestId?: string | string[] }>();
  const requestId = normalizeRequestId(params.requestId);

  return (
    <TechnicianScreen
      eyebrow={`ON-SITE JOB · STEP ${step}`}
      title={title}
      subtitle={subtitle}
      backLabel="‹ Back to On-Site"
      backAccessibilityLabel="Back to On-Site Job"
      onBack={() => goBackToOnSite(requestId)}
    >
      <View style={styles.contextBar}>
        <Text style={[styles.contextLabel, { color: accentColor }]}>
          {requestId ? `REQUEST #${requestId}` : 'ON-SITE WORKFLOW'}
        </Text>
        <Text style={styles.contextNote}>
          Connected to the On-Site Job checklist.
        </Text>
      </View>
      {children}
    </TechnicianScreen>
  );
}

export const subScreenStyles = StyleSheet.create({
  card: {
    backgroundColor: '#101827',
    borderColor: '#293244',
    borderWidth: 1,
    borderRadius: 22,
    padding: 20,
    gap: 14,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  cardBody: {
    color: '#94A2B8',
    fontSize: 14,
    lineHeight: 21,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomColor: '#293244',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  lastRow: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  rowLabel: {
    color: '#74839B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  rowValue: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    flexShrink: 1,
    textAlign: 'right',
  },
});

const styles = StyleSheet.create({
  contextBar: {
    backgroundColor: '#142139',
    borderColor: '#293244',
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    gap: 4,
  },
  contextLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  contextNote: {
    color: '#94A2B8',
    fontSize: 13,
    lineHeight: 19,
  },
});
