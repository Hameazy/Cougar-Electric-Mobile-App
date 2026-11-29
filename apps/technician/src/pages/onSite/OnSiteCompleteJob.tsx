import { Text, View } from 'react-native';
import OnSiteSubScreen, { subScreenStyles } from './OnSiteSubScreen';

export default function OnSiteCompleteJob() {
  return (
    <OnSiteSubScreen
      step="07"
      title="Complete Job"
      subtitle="Verify all on-site steps are finished before marking the job complete."
      accentColor="#20CC79"
    >
      <View style={subScreenStyles.card}>
        <Text style={subScreenStyles.cardTitle}>Completion Checklist</Text>
        <View style={subScreenStyles.row}>
          <Text style={subScreenStyles.rowLabel}>CUSTOMER & ESTIMATE</Text>
          <Text style={subScreenStyles.rowValue}>Reviewed</Text>
        </View>
        <View style={subScreenStyles.row}>
          <Text style={subScreenStyles.rowLabel}>MATERIALS & LABOR</Text>
          <Text style={subScreenStyles.rowValue}>Documented</Text>
        </View>
        <View style={[subScreenStyles.row, subScreenStyles.lastRow]}>
          <Text style={subScreenStyles.rowLabel}>PHOTOS & SIGNATURE</Text>
          <Text style={subScreenStyles.rowValue}>Verified</Text>
        </View>
      </View>

      <View style={subScreenStyles.card}>
        <Text style={subScreenStyles.cardTitle}>Final Submission</Text>
        <Text style={subScreenStyles.cardBody}>
          Once all work documentation and customer sign-off are confirmed, finalize and close out the active service request here.
        </Text>
      </View>
    </OnSiteSubScreen>
  );
}
