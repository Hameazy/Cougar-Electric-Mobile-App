import { router, useLocalSearchParams } from 'expo-router';
import { getAuth } from 'firebase/auth';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TechnicianScreen from '../../components/TechnicianScreen';
import { useAssignedServiceRequests } from '../../serviceRequests/useAssignedServiceRequests';
import {
  formatServiceAddress,
} from '../../serviceRequests/AssignedServiceRequestTypes';
import {
  acceptAssignedServiceRequest,
  declineAssignedServiceRequest,
} from '../../serviceRequests/assignedServiceRequestRepository';
import { app } from '../../../../../packages/backend/firebaseApp';

export default function ServiceRequestDetail() {
  const params = useLocalSearchParams<{ requestId?: string }>();
  const requestId = params.requestId;

  const assignments = useAssignedServiceRequests(requestId, !!requestId);
  const request =
    assignments.requests.length === 1 ? assignments.requests[0] : undefined;
  const [action, setAction] = useState<'accept' | 'decline' | null>(null);
  const [actionError, setActionError] = useState('');

  function handleNavigate() {
    if (!request) return;
    router.push(`/navigation?requestId=${request.id}`);
  }

  async function handleAccept() {
    if (!request || action) return;
    const technicianId = getAuth(app).currentUser?.uid;
    if (!technicianId) {
      setActionError('Please sign in again before accepting this job.');
      return;
    }
    setAction('accept');
    setActionError('');
    try {
      await acceptAssignedServiceRequest(request.id, technicianId);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to accept this job.');
    } finally {
      setAction(null);
    }
  }

  async function handleDecline() {
    if (!request || action) return;
    const technicianId = getAuth(app).currentUser?.uid;
    if (!technicianId) {
      setActionError('Please sign in again before declining this job.');
      return;
    }
    setAction('decline');
    setActionError('');
    try {
      await declineAssignedServiceRequest(request.id, technicianId);
      router.replace('/jobs');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to decline this job.');
      setAction(null);
    }
  }

  if (assignments.loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading job details&hellip;</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!request) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>Job Not Found</Text>
          <Text style={styles.emptySubtitle}>
            This service request is not available or not assigned to you.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/')}
            style={styles.backButton}
          >
            <Text style={styles.backText}>BACK TO HOME</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (assignments.errorMessage) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{assignments.errorMessage}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/')}
            style={styles.backButton}
          >
            <Text style={styles.backText}>BACK TO HOME</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <TechnicianScreen
      title="Job Details"
      subtitle={`Request #${request.id.slice(0, 8)}`}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.infoCard}>
          <Text style={styles.sectionTitle}>Service Address</Text>
          <Text style={styles.address}>{formatServiceAddress(request)}</Text>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Job Status</Text>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Status:</Text>
            <Text style={styles.statusValue}>{request.status}</Text>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Request ID:</Text>
            <Text style={styles.statusValue}>{request.id}</Text>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Customer ID:</Text>
            <Text style={styles.statusValue}>{request.customerId}</Text>
          </View>

          {request.updatedAt && (
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Last Updated:</Text>
              <Text style={styles.statusValue}>
                {request.updatedAt.toLocaleString()}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.actionsContainer}>
          {!!actionError && <Text accessibilityRole="alert" style={styles.actionError}>{actionError}</Text>}
          <Pressable
            accessibilityRole="button"
            onPress={handleNavigate}
            style={styles.navigateButton}
          >
            <Text style={styles.buttonText}>Navigate to Customer</Text>
          </Pressable>

          <View style={styles.buttonRow}>
            <Pressable
              accessibilityRole="button"
              onPress={handleAccept}
            disabled={!!action}
              style={styles.acceptButton}
            >
            {action === 'accept' ? <ActivityIndicator color="#07101F" /> : <Text style={styles.acceptText}>Accept Job</Text>}
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={handleDecline}
            disabled={!!action}
              style={styles.declineButton}
            >
            {action === 'decline' ? <ActivityIndicator color="#07101F" /> : <Text style={styles.declineText}>Decline Job</Text>}
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </TechnicianScreen>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#07101F' },
  content: { gap: 18 },
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  loadingText: {
    color: '#94A2B8',
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 8,
  },
  emptySubtitle: {
    color: '#94A2B8',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: '#F5B900',
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  backText: {
    color: '#07101F',
    fontWeight: '900',
  },
  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorText: {
    color: '#FF8585',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 16,
  },
  infoCard: {
    backgroundColor: '#101827',
    borderColor: '#293244',
    borderWidth: 1,
    borderRadius: 22,
    padding: 20,
    gap: 16,
  },
  sectionTitle: {
    color: '#F5B900',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  address: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 28,
  },
  divider: {
    height: 1,
    backgroundColor: '#293244',
    marginVertical: 8,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  statusLabel: {
    color: '#94A2B8',
    fontSize: 13,
  },
  statusValue: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  actionsContainer: {
    gap: 14,
  },
  actionError: {
    backgroundColor: '#301B20',
    borderColor: '#74313A',
    borderRadius: 12,
    borderWidth: 1,
    color: '#FFB1A8',
    padding: 14,
    textAlign: 'center',
  },
  navigateButton: {
    backgroundColor: '#F5B900',
    borderRadius: 16,
    padding: 19,
    alignItems: 'center',
  },
  buttonText: {
    color: '#07101F',
    fontSize: 15,
    fontWeight: '900',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  acceptButton: {
    flex: 1,
    backgroundColor: '#20CC79',
    borderRadius: 16,
    padding: 19,
    alignItems: 'center',
  },
  declineButton: {
    flex: 1,
    backgroundColor: '#FF8585',
    borderRadius: 16,
    padding: 19,
    alignItems: 'center',
  },
  acceptText: {
    color: '#07101F',
    fontSize: 15,
    fontWeight: '900',
  },
  declineText: {
    color: '#07101F',
    fontSize: 15,
    fontWeight: '900',
  },
});
