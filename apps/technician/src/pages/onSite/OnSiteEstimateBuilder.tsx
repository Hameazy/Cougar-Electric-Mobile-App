import { Text, View } from 'react-native';
import OnSiteSubScreen, { subScreenStyles } from './OnSiteSubScreen';

export default function OnSiteEstimateBuilder() {
  return (
    <OnSiteSubScreen
      step="02"
      title="Estimate Builder"
      subtitle="Build and review the itemized work estimate before starting repairs."
      accentColor="#F5B900"
    >
      <View style={subScreenStyles.card}>
        <Text style={subScreenStyles.cardTitle}>Estimate Summary</Text>
        <View style={subScreenStyles.row}>
          <Text style={subScreenStyles.rowLabel}>DIAGNOSTIC FEE</Text>
          <Text style={subScreenStyles.rowValue}>Included in scope</Text>
        </View>
        <View style={subScreenStyles.row}>
          <Text style={subScreenStyles.rowLabel}>LABOR & PARTS</Text>
          <Text style={subScreenStyles.rowValue}>Pending line items</Text>
        </View>
        <View style={[subScreenStyles.row, subScreenStyles.lastRow]}>
          <Text style={subScreenStyles.rowLabel}>APPROVAL STATUS</Text>
          <Text style={subScreenStyles.rowValue}>Awaiting customer review</Text>
        </View>
      </View>

      <View style={subScreenStyles.card}>
        <Text style={subScreenStyles.cardTitle}>Scope of Work</Text>
        <Text style={subScreenStyles.cardBody}>
          Add scope descriptions, flat-rate or itemized tasks, and pricing totals here for customer approval on site.
        </Text>
      </View>
    </OnSiteSubScreen>
  );
}
