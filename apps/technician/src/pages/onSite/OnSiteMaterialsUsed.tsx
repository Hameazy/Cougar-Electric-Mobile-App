import { Text, View } from 'react-native';
import OnSiteSubScreen, { subScreenStyles } from './OnSiteSubScreen';

export default function OnSiteMaterialsUsed() {
  return (
    <OnSiteSubScreen
      step="03"
      title="Materials Used"
      subtitle="Track parts, breakers, wire, and consumables used during the job."
      accentColor="#F5B900"
    >
      <View style={subScreenStyles.card}>
        <Text style={subScreenStyles.cardTitle}>Materials Log</Text>
        <View style={subScreenStyles.row}>
          <Text style={subScreenStyles.rowLabel}>ITEMS LOGGED</Text>
          <Text style={subScreenStyles.rowValue}>0 items</Text>
        </View>
        <View style={[subScreenStyles.row, subScreenStyles.lastRow]}>
          <Text style={subScreenStyles.rowLabel}>ESTIMATED COST</Text>
          <Text style={subScreenStyles.rowValue}>$0.00</Text>
        </View>
      </View>

      <View style={subScreenStyles.card}>
        <Text style={subScreenStyles.cardTitle}>Parts & Supplies</Text>
        <Text style={subScreenStyles.cardBody}>
          Record part names, quantities, and unit costs used on site so they carry directly into the final job invoice.
        </Text>
      </View>
    </OnSiteSubScreen>
  );
}
