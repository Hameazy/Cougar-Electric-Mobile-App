import { Text, View } from 'react-native';
import OnSiteSubScreen, { subScreenStyles } from './OnSiteSubScreen';

export default function OnSitePhotos() {
  return (
    <OnSiteSubScreen
      step="05"
      title="Photos"
      subtitle="Capture and review before, during, and after photos of the installation or repair."
      accentColor="#65ABFF"
    >
      <View style={subScreenStyles.card}>
        <Text style={subScreenStyles.cardTitle}>Photo Documentation</Text>
        <View style={subScreenStyles.row}>
          <Text style={subScreenStyles.rowLabel}>ATTACHED PHOTOS</Text>
          <Text style={subScreenStyles.rowValue}>0 photos</Text>
        </View>
        <View style={[subScreenStyles.row, subScreenStyles.lastRow]}>
          <Text style={subScreenStyles.rowLabel}>CATEGORIES</Text>
          <Text style={subScreenStyles.rowValue}>Before · In Progress · Completed</Text>
        </View>
      </View>

      <View style={subScreenStyles.card}>
        <Text style={subScreenStyles.cardTitle}>Site Gallery</Text>
        <Text style={subScreenStyles.cardBody}>
          Use your camera or photo library to attach visual documentation of panel conditions, wiring repairs, and finished work.
        </Text>
      </View>
    </OnSiteSubScreen>
  );
}
