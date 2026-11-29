import { Text, View } from 'react-native';
import OnSiteSubScreen, { subScreenStyles } from './OnSiteSubScreen';

export default function OnSiteCustomerSignature() {
  return (
    <OnSiteSubScreen
      step="06"
      title="Customer Signature"
      subtitle="Collect customer approval and sign-off before closing out the service visit."
      accentColor="#F5B900"
    >
      <View style={subScreenStyles.card}>
        <Text style={subScreenStyles.cardTitle}>Sign-Off Status</Text>
        <View style={subScreenStyles.row}>
          <Text style={subScreenStyles.rowLabel}>SIGNATURE</Text>
          <Text style={subScreenStyles.rowValue}>Not captured yet</Text>
        </View>
        <View style={[subScreenStyles.row, subScreenStyles.lastRow]}>
          <Text style={subScreenStyles.rowLabel}>ACKNOWLEDGEMENT</Text>
          <Text style={subScreenStyles.rowValue}>Work completion confirmation</Text>
        </View>
      </View>

      <View style={subScreenStyles.card}>
        <Text style={subScreenStyles.cardTitle}>Signature Capture</Text>
        <Text style={subScreenStyles.cardBody}>
          Have the customer review the completed scope of work and sign on screen to confirm acceptance of the service.
        </Text>
      </View>
    </OnSiteSubScreen>
  );
}
