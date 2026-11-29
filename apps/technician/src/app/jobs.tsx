import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TechnicianScreen from '../components/TechnicianScreen';
import { useAssignedServiceRequests } from '../serviceRequests/useAssignedServiceRequests';
import { formatServiceAddress } from '../serviceRequests/AssignedServiceRequestTypes';

export default function JobsScreen() {
  const assignments = useAssignedServiceRequests(undefined, true);

  if (assignments.loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.loading}>
          <Text style={styles.loadingText}>Loading your jobs&hellip;</Text>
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
      title="Incoming Jobs"
      subtitle="Review service requests assigned to you."
    >
      <ScrollView contentContainerStyle={styles.content}>
        {assignments.requests.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>No Incoming Jobs</Text>
            <Text style={styles.emptySubtitle}>
              Assigned service requests will appear here.
            </Text>
          </View>
        ) : (
          assignments.requests.map((request) => (
            <Pressable
              key={request.id}
              accessibilityRole="button"
              onPress={() => router.push(`/service-request/${request.id}`)}
              style={styles.jobCard}
            >
              <View style={styles.jobHeader}>
                <Text style={styles.jobTitle}>Service Request</Text>
                <Text style={styles.statusBadge}>{request.status}</Text>
              </View>
              <Text style={styles.address}>
                {formatServiceAddress(request)}
              </Text>
              <Text style={styles.detail}>
                Customer: {request.customerId}
              </Text>
              {request.updatedAt && (
                <Text style={styles.detail}>
                  Updated: {request.updatedAt.toLocaleString()}
                </Text>
              )}
            </Pressable>
          ))
        )}
      </ScrollView>
    </TechnicianScreen>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#07101F' },
  content: { gap: 12 },
  loading: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  loadingText: {
    color: '#94A2B8',
    fontSize: 14,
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
  },
  jobCard: {
    backgroundColor: '#101827',
    borderColor: '#293244',
    borderWidth: 1,
    borderRadius: 22,
    padding: 20,
    marginBottom: 12,
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  jobTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  statusBadge: {
    backgroundColor: '#F5B900',
    color: '#07101F',
    fontSize: 11,
    fontWeight: '900',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  address: {
    color: '#F8FAFC',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 8,
  },
  detail: {
    color: '#94A2B8',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 4,
  },
});
