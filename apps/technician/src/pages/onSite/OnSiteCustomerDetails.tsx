import { Text, View } from 'react-native';
import OnSiteSubScreen, { subScreenStyles } from './OnSiteSubScreen';

export default function OnSiteCustomerDetails() {
  return (
    <OnSiteSubScreen
      step="01"
      title="Customer Details"
      subtitle="Review customer contact information, service location, and reported electrical issue."
      accentColor="#65ABFF"
    >
      <View style={subScreenStyles.card}>
        <Text style={subScreenStyles.cardTitle}>Customer & Service Site</Text>
        <View style={subScreenStyles.row}>
          <Text style={subScreenStyles.rowLabel}>CUSTOMER</Text>
          <Text style={subScreenStyles.rowValue}>Assigned customer profile</Text>
        </View>
        <View style={subScreenStyles.row}>
          <Text style={subScreenStyles.rowLabel}>ADDRESS</Text>
          <Text style={subScreenStyles.rowValue}>Service location on file</Text>
        </View>
        <View style={[subScreenStyles.row, subScreenStyles.lastRow]}>
          <Text style={subScreenStyles.rowLabel}>ISSUE TYPE</Text>
          <Text style={subScreenStyles.rowValue}>Reported electrical issue</Text>
        </View>
      </View>

      <View style={subScreenStyles.card}>
        <Text style={subScreenStyles.cardTitle}>Site Notes</Text>
        <Text style={subScreenStyles.cardBody}>
          Customer details, access instructions, and submitted problem descriptions from the active service request will appear here once connected to the live job record.
        </Text>
      </View>
    </OnSiteSubScreen>
  );
}
