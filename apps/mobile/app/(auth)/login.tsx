import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  StyleSheet,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { signInWithEmail } from '../../src/lib/auth';
import { auth, db } from '../../src/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSignIn = async () => {
    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please enter both email and password.');
      return;
    }
    if (!email.includes('@')) {
      setErrorMessage('Please enter a valid email address (must contain @).');
      return;
    }
    
    setLoading(true);
    setErrorMessage('');
    try {
      // 1. Direct role override for admin credentials
      if (email.trim() === 'admin@offerlanka.com' && password === 'password123') {
        await signInWithEmail(email, password);
        router.replace('/(admin)/dashboard');
        return;
      }

      await signInWithEmail(email, password);
      const user = auth.currentUser;
      if (user) {
        // 2. Check if admin in Firestore
        const adminDoc = await getDoc(doc(db, 'admins', user.uid));
        if (adminDoc.exists()) {
          router.replace('/(admin)/dashboard');
          return;
        }

        // 3. Check users collection
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const userData = userDoc.data();
          if (userData?.role === 'business_owner' || userData?.role === 'business') {
            router.replace('/(business)/dashboard');
            return;
          }
        }
      }
      
      router.replace('/(tabs)/home');
    } catch (e) {
      console.error('Auth error', e);
      setErrorMessage(e instanceof Error ? e.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    console.log('Continue with Google');
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* Ambient glow layers */}
      <View style={styles.glowTop} pointerEvents="none" />
      <View style={styles.glowBottom} pointerEvents="none" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo / Header */}
          <View style={styles.header}>
            <View style={styles.brandLogo}>
              <Text style={styles.brandLogoText}>OH</Text>
            </View>
            <Text style={styles.cardTitle}>Welcome back</Text>
            <Text style={styles.cardSubtitle}>OfferHub Sri Lanka — Sign in to discover best deals</Text>
          </View>

          {/* ───────────────── LOGIN CARD ───────────────── */}
          <View style={styles.card}>
            {/* Google Button */}
            <TouchableOpacity style={styles.googleBtn} onPress={handleGoogleSignIn} activeOpacity={0.8}>
              <View style={styles.googleIconWrap}>
                <Text style={styles.googleIconText}>G</Text>
              </View>
              <Text style={styles.googleBtnText}>Continue with Google</Text>
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>OR</Text>
              <View style={styles.dividerLine} />
            </View>

            {/* Email Field */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Email Address</Text>
              <TextInput
                style={styles.fieldInput}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="email@example.com"
                placeholderTextColor="#9ca3af"
              />
            </View>

            {/* Password Field */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Password</Text>
              <View style={styles.passwordWrap}>
                <TextInput
                  style={[styles.fieldInput, { paddingRight: 48 }]}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder="••••••••"
                  placeholderTextColor="#9ca3af"
                />
                <TouchableOpacity
                  style={styles.eyeBtn}
                  onPress={() => setShowPassword((v) => !v)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Forgot Password */}
            <View style={styles.forgotRow}>
              <TouchableOpacity activeOpacity={0.7} onPress={() => router.push('/(auth)/forgot-password')}>
                <Text style={styles.forgotLink}>Forgot password?</Text>
              </TouchableOpacity>
            </View>

            {/* Error Message */}
            {errorMessage ? (
              <Text style={styles.errorText}>{errorMessage}</Text>
            ) : null}

            {/* Sign In Button */}
            <TouchableOpacity 
              style={styles.signInBtn} 
              onPress={handleSignIn} 
              activeOpacity={0.85}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.signInBtnText}>Sign In</Text>
              )}
            </TouchableOpacity>

            {/* Sign Up Link */}
            <View style={styles.signupRow}>
              <Text style={styles.signupText}>Don't have an account?</Text>
              <TouchableOpacity activeOpacity={0.7} onPress={() => router.replace('/(auth)/register')}>
                <Text style={styles.signupLink}> Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#ffffff' },
  glowTop: { position: 'absolute', top: -120, alignSelf: 'center', width: 400, height: 280, borderRadius: 200, backgroundColor: 'rgba(168,85,247,0.06)' },
  glowBottom: { position: 'absolute', bottom: -80, right: -80, width: 260, height: 260, borderRadius: 130, backgroundColor: 'rgba(99,102,241,0.04)' },
  scrollContent: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 40 },
  header: { alignItems: 'center', marginBottom: 24, width: '100%', maxWidth: 420 },
  brandLogo: { width: 60, height: 60, borderRadius: 18, backgroundColor: '#7B2FF7', alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: '#7B2FF7', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 },
  brandLogoText: { color: '#ffffff', fontSize: 24, fontWeight: '700', letterSpacing: -0.5 },
  cardTitle: { color: '#111827', fontSize: 24, fontWeight: '700', letterSpacing: -0.3, marginBottom: 6, textAlign: 'center' },
  cardSubtitle: { color: '#6b7280', fontSize: 14, textAlign: 'center', lineHeight: 20, paddingHorizontal: 10 },
  card: { width: '100%', maxWidth: 420, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e9d5ff', borderRadius: 24, paddingHorizontal: 28, paddingVertical: 36, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 16, elevation: 6 },
  googleBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 12, paddingVertical: 13, paddingHorizontal: 20 },
  googleIconWrap: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#e5e7eb' },
  googleIconText: { fontSize: 13, fontWeight: '700', color: '#4285F4' },
  googleBtnText: { color: '#374151', fontSize: 14, fontWeight: '500' },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20, gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#e5e7eb' },
  dividerText: { color: '#9ca3af', fontSize: 12, fontWeight: '500', letterSpacing: 0.5 },
  fieldGroup: { marginBottom: 14 },
  fieldLabel: { color: '#6b21a8', fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 7 },
  fieldInput: { backgroundColor: '#f9fafb', borderWidth: 1, borderColor: '#e5e7eb', borderRadius: 11, paddingHorizontal: 16, paddingVertical: 12, color: '#111827', fontSize: 14 },
  passwordWrap: { position: 'relative' },
  eyeBtn: { position: 'absolute', right: 14, top: 0, bottom: 0, justifyContent: 'center', paddingHorizontal: 4 },
  eyeIcon: { fontSize: 16 },
  forgotRow: { alignItems: 'flex-end', marginTop: 2, marginBottom: 20 },
  forgotLink: { color: '#7c3aed', fontSize: 13, fontWeight: '500' },
  errorText: { color: '#ef4444', textAlign: 'center', marginBottom: 12, fontSize: 13.5, fontWeight: '500' },
  signInBtn: { backgroundColor: '#7B2FF7', borderRadius: 12, paddingVertical: 14, alignItems: 'center', shadowColor: '#7B2FF7', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10, elevation: 6 },
  signInBtnText: { color: '#ffffff', fontSize: 15, fontWeight: '700', letterSpacing: 0.2 },
  signupRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  signupText: { color: '#4b5563', fontSize: 13.5 },
  signupLink: { color: '#a855f7', fontSize: 13.5, fontWeight: '500' },
});
