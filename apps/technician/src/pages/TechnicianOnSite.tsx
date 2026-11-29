import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import TechnicianScreen from '../components/TechnicianScreen';
import {
  ON_SITE_LINKS,
  buildOnSiteHref,
  normalizeRequestId,
  type OnSiteRoute,
} from './onSite/onSiteLinks';

export default function TechnicianOnSite() {
  const params = useLocalSearchParams<{ requestId?: string | string[] }>();
  const requestId = normalizeRequestId(params.requestId);

  function openSection(route: OnSiteRoute) {
    router.push(buildOnSiteHref(route, requestId));
  }

  return (
    <TechnicianScreen
      eyebrow="ON-SITE WORKSPACE"
      title="On-Site Job"
      subtitle="Manage every step of your on-site visit from customer review to final completion."
    >
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusEyebrow}>ACTIVE WORKFLOW</Text>
          <View style={styles.statusPill}>
            <Text style={styles.statusPillText}>ON SITE</Text>
          </View>
        </View>
        <Text style={styles.statusTitle}>
          {requestId ? `Service Request #${requestId}` : 'Current On-Site Assignment'}
        </Text>
        <Text style={styles.statusDetail}>
          Select a section below to review customer information, document work performed, capture sign-off, and complete the job.
        </Text>
      </View>

      <Text style={styles.sectionLabel}>ON-SITE TOOLS</Text>

      <View style={styles.links}>
        {ON_SITE_LINKS.map((item, index) => {
          const isLast = index === ON_SITE_LINKS.length - 1;
          return (
            <Pressable
              key={item.key}
              accessibilityRole="button"
              accessibilityLabel={item.title}
              accessibilityHint={item.detail}
              onPress={() => openSection(item.route)}
              style={({ pressed }) => [
                styles.link,
                isLast && styles.lastLink,
                item.isFinalStep && styles.finalStepLink,
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.iconBadge,
                  { borderColor: `${item.color}55` },
                  item.isFinalStep && styles.finalStepBadge,
                ]}
              >
                <Text style={[styles.iconText, { color: item.color }]}>
                  {item.icon}
                </Text>
              </View>

              <View style={styles.linkBody}>
                <View style={styles.titleRow}>
                  <Text style={styles.step}>{item.step}</Text>
                  <Text style={styles.linkTitle}>{item.title}</Text>
                </View>
                <Text style={styles.linkDetail}>{item.detail}</Text>
              </View>

              <Text
                style={[
                  styles.chevron,
                  item.isFinalStep && { color: item.color },
                ]}
              >
                ›
              </Text>
            </Pressable>
          );
        })}
      </View>
    </TechnicianScreen>
  );
}

const styles = StyleSheet.create({
  statusCard: {
    backgroundColor: '#101827',
    borderColor: '#293244',
    borderWidth: 1,
    borderRadius: 22,
    padding: 20,
    gap: 10,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  statusEyebrow: {
    color: '#F5B900',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  statusPill: {
    backgroundColor: '#142B23',
    borderColor: '#20CC79',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusPillText: {
    color: '#53E49A',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  statusTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  statusDetail: {
    color: '#94A2B8',
    fontSize: 13,
    lineHeight: 20,
  },
  sectionLabel: {
    color: '#74839B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginTop: 4,
  },
  links: {
    backgroundColor: '#101827',
    borderColor: '#293244',
    borderWidth: 1,
    borderRadius: 22,
    overflow: 'hidden',
  },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 20,
    minHeight: 92,
    borderBottomColor: '#293244',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  lastLink: {
    borderBottomWidth: 0,
  },
  finalStepLink: {
    backgroundColor: '#0E1F21',
  },
  iconBadge: {
    width: 48,
    height: 48,
    backgroundColor: '#142139',
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finalStepBadge: {
    backgroundColor: '#122923',
  },
  iconText: {
    fontSize: 24,
    fontWeight: '800',
  },
  linkBody: {
    flex: 1,
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  step: {
    color: '#74839B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  linkTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
    flexShrink: 1,
  },
  linkDetail: {
    color: '#94A2B8',
    fontSize: 13,
    lineHeight: 19,
  },
  chevron: {
    color: '#FFFFFF',
    fontSize: 30,
    lineHeight: 32,
  },
  pressed: {
    opacity: 0.65,
  },
});
