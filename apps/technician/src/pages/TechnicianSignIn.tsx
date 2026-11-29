import { useState } from 'react';
import { Link } from 'expo-router';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Logo } from '../../../customer/src/parts/Logo';
import { signInTechnician } from '../auth/technicianAuth';

export default function TechnicianSignIn({ onClose, onSignedIn }: { onClose?: () => void; onSignedIn?: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const emailError = !email.trim() ? 'Enter your technician email.' : !/^\S+@\S+\.\S+$/.test(email.trim()) ? 'Enter a valid email address.' : '';
  const passwordError = !password ? 'Enter your password.' : '';

  async function submit() {
    Keyboard.dismiss(); setAttempted(true); setError('');
    if (emailError || passwordError || loading) return;
    setLoading(true);
    try { await signInTechnician(email, password); onSignedIn?.(); }
    catch (signInError) {
      const code = signInError && typeof signInError === 'object' && 'code' in signInError ? String(signInError.code) : '';
      setError(code === 'auth/invalid-credential' || code === 'auth/user-not-found' || code === 'auth/wrong-password' ? 'The technician email or password is incorrect.' : 'We could not sign you in. Please try again.');
    } finally { setLoading(false); }
  }

  return <SafeAreaView style={styles.safe}><KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}><ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    {!!onClose && <Pressable accessibilityRole="button" accessibilityLabel="Close sign in" onPress={onClose} style={styles.closeButton}><Text style={styles.closeText}>CLOSE</Text></Pressable>}
    <Logo />
    <View style={styles.hero}><Text style={styles.eyebrow}>COUGAR ELECTRIC TECHNICIAN</Text><Text accessibilityRole="header" style={styles.title}>Technician sign in</Text><Text style={styles.subtitle}>Sign in to view assigned jobs, manage availability, and navigate to customers.</Text></View>
    <View style={styles.card}><Text style={styles.cardTitle}>Sign in</Text><Text style={styles.cardSubtitle}>Use the technician account created in Firebase Authentication.</Text>{!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      <Text style={styles.label}>Email address</Text><TextInput accessibilityLabel="Technician email" value={email} onChangeText={(value) => { setEmail(value); setError(''); }} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="technician@example.com" placeholderTextColor="#74839B" style={[styles.input, attempted && emailError && styles.invalid]} />
      {attempted && !!emailError && <Text style={styles.fieldError}>{emailError}</Text>}
      <Text style={styles.label}>Password</Text><TextInput accessibilityLabel="Technician password" value={password} onChangeText={(value) => { setPassword(value); setError(''); }} autoCapitalize="none" autoCorrect={false} secureTextEntry placeholder="Enter your password" placeholderTextColor="#74839B" onSubmitEditing={submit} style={[styles.input, attempted && passwordError && styles.invalid]} />
      {attempted && !!passwordError && <Text style={styles.fieldError}>{passwordError}</Text>}
      <Pressable accessibilityRole="button" disabled={loading} onPress={submit} style={({ pressed }) => [styles.button, pressed && { opacity: 0.7 }, loading && { opacity: 0.55 }]}><Text style={styles.buttonText}>{loading ? 'SIGNING IN...' : 'SIGN IN'}</Text></Pressable>
      <View style={styles.links}><Link href="/forgot-password" style={styles.link}>Forgot password?</Link><Link href="/register" style={styles.link}>Create technician account</Link></View>
    </View>
  </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}

const styles = StyleSheet.create({ flex:{flex:1}, safe:{flex:1,backgroundColor:'#07101F'}, content:{width:'100%',maxWidth:620,alignSelf:'center',padding:28,paddingBottom:40,flexGrow:1}, closeButton:{alignSelf:'flex-end',padding:8}, closeText:{color:'#F5B900',fontSize:12,fontWeight:'800'}, hero:{gap:10,paddingVertical:28}, eyebrow:{color:'#F5B900',fontSize:11,fontWeight:'800',letterSpacing:1.7}, title:{color:'#FFFFFF',fontSize:40,fontWeight:'900',letterSpacing:-1}, subtitle:{color:'#94A2B8',fontSize:15,lineHeight:23}, card:{backgroundColor:'#101827',borderColor:'#293244',borderWidth:1,borderRadius:22,padding:22,gap:10}, cardTitle:{color:'#FFFFFF',fontSize:24,fontWeight:'800'}, cardSubtitle:{color:'#94A2B8',fontSize:13,lineHeight:19,marginBottom:12}, label:{color:'#EAF1FA',fontSize:13,fontWeight:'700',marginTop:8}, input:{backgroundColor:'#07101F',borderColor:'#354157',borderWidth:1,borderRadius:12,color:'#FFFFFF',fontSize:16,minHeight:54,paddingHorizontal:14}, invalid:{borderColor:'#FF8585'}, fieldError:{color:'#FF8585',fontSize:12}, error:{backgroundColor:'#301B20',borderColor:'#74313A',borderWidth:1,borderRadius:12,color:'#FFB1A8',padding:12,lineHeight:19}, button:{alignItems:'center',backgroundColor:'#F5B900',borderRadius:16,marginTop:18,minHeight:58,justifyContent:'center'}, buttonText:{color:'#07101F',fontSize:15,fontWeight:'900',letterSpacing:1}, links:{alignItems:'center',gap:8,marginTop:12}, link:{color:'#F5B900',fontSize:13,fontWeight:'700',padding:4}});
