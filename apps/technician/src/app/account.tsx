import { onAuthStateChanged } from 'firebase/auth';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TechnicianSignIn from '../pages/TechnicianSignIn';
import { signOutTechnician, technicianAuth } from '../auth/technicianAuth';

export default function TechnicianAccount() {
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => onAuthStateChanged(technicianAuth(), (user) => setSignedIn(!!user)), []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.body}>
        {signedIn ? (
          <View style={styles.accountCard}>
            <Text style={styles.eyebrow}>ACCOUNT</Text>
            <Text accessibilityRole="header" style={styles.title}>Your account</Text>
            <Text style={styles.subtitle}>Your technician account is signed in.</Text>
            <Pressable accessibilityRole="button" onPress={() => void signOutTechnician()} style={styles.signOutButton}>
              <Text style={styles.signOutText}>SIGN OUT</Text>
            </Pressable>
          </View>
        ) : <TechnicianSignIn />}
      </View>
      <View style={styles.bottom}>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/')} style={styles.tab}><Text style={styles.tabIcon}>⌂</Text><Text style={styles.tabText}>Home</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/jobs')} style={styles.tab}><Text style={styles.tabIcon}>▤</Text><Text style={styles.tabText}>Jobs</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={() => router.replace('/navigation')} style={styles.tab}><Text style={styles.tabIcon}>◫</Text><Text style={styles.tabText}>Map</Text></Pressable>
        <Pressable accessibilityRole="button" style={styles.tab}><Text style={[styles.tabIcon, styles.active]}>●</Text><Text style={[styles.tabText, styles.active]}>Account</Text></Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#07101F' },
  body: { flex: 1 },
  accountCard: { backgroundColor: '#101827', borderColor: '#293244', borderWidth: 1, borderRadius: 22, margin: 28, padding: 22, gap: 14 },
  eyebrow: { color: '#F5B900', fontSize: 11, fontWeight: '800', letterSpacing: 1.7 },
  title: { color: '#FFFFFF', fontSize: 40, fontWeight: '900' },
  subtitle: { color: '#94A2B8', fontSize: 15, lineHeight: 23 },
  signOutButton: { alignItems: 'center', backgroundColor: '#B83B50', borderRadius: 14, marginTop: 18, minHeight: 54, justifyContent: 'center' },
  signOutText: { color: '#FFFFFF', fontSize: 14, fontWeight: '900', letterSpacing: 1 },
  bottom: { borderTopColor: '#263044', borderTopWidth: 1, flexDirection: 'row', paddingBottom: 14, paddingTop: 12 },
  tab: { alignItems: 'center', flex: 1, gap: 5, minHeight: 48 },
  tabIcon: { color: '#697991', fontSize: 25 },
  tabText: { color: '#697991', fontSize: 11, fontWeight: '700' },
  active: { color: '#F5B900' },
});
