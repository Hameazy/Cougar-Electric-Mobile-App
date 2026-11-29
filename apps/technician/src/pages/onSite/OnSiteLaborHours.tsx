import { Text, View } from 'react-native';
import OnSiteSubScreen, { subScreenStyles } from './OnSiteSubScreen';

export default function OnSiteLaborHours() {
  return (
    <OnSiteSubScreen
      step="04"
      title="Labor Hours"
      subtitle="Log on-site working hours and billable labor time for this job."
      accentColor="#65ABFF"
    >
      <View style={subScreenStyles.card}>
        <Text style={subScreenStyles.cardTitle}>Time Summary</Text>
        <View style={subScreenStyles.row}>
          <Text style={subScreenStyles.rowLabel}>LOGGED HOURS</Text>
          <Text style={subScreenStyles.rowValue}>0.0 hrs</Text>
        </View>
        <View style={[subScreenStyles.row, subScreenStyles.lastRow]}>
          <Text style={subScreenStyles.rowLabel}>BILLABLE STATUS</Text>
          <Text style={subScreenStyles.rowValue}>Ready to record</Text>
        </View>
      </View>

      <View style={subScreenStyles.card}>
        <Text style={subScreenStyles.cardTitle}>Labor Entries</Text>
        <Text style={subScreenStyles.cardBody}>
          Enter start/end times or total hours worked on site so your logged hours and earnings summary stay accurate.
        </Text>
      </View>
    </OnSiteSubScreen>
  );
}
