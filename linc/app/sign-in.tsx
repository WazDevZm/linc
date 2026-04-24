import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { supabase } from '../lib/supabase';

export default function SignInScreen() {
  const router = useRouter();
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSignIn = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please enter your email and password.');
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (error) {
      Alert.alert('Sign in failed', error.message);
      return;
    }

    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={22} color="#0B2540" />
          </Pressable>

          <Image source={require('../assets/images/linc.png')} style={styles.logo} resizeMode="contain" />

          <Text style={styles.title}>Sign in to your account</Text>
          <Text style={styles.subtitle}>Please enter your email address and password to log in to your account.</Text>

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={[styles.input, focusedField === 'email' && styles.inputFocused]}
            placeholder="Enter email address"
            placeholderTextColor="#B0C4D4"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            onFocus={() => setFocusedField('email')}
            onBlur={() => setFocusedField(null)}
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordWrap}>
            <TextInput
              style={[styles.input, styles.passwordInput, focusedField === 'password' && styles.inputFocused]}
              placeholder="Enter password"
              placeholderTextColor="#B0C4D4"
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={setPassword}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
            />
            <Pressable style={styles.eyeBtn} onPress={() => setShowPassword(v => !v)}>
              <MaterialIcons name={showPassword ? 'visibility-off' : 'visibility'} size={20} color="#A0B4C5" />
            </Pressable>
          </View>

          <Pressable style={styles.forgotWrap} onPress={() => Alert.alert('Reset password', 'Enter your email above then tap here — feature coming soon.')}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.pressed, loading && styles.btnLoading]}
            onPress={handleSignIn}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#FFFFFF" />
              : <Text style={styles.btnText}>Sign In</Text>
            }
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>Or continue with</Text>
            <View style={styles.divider} />
          </View>

          <Pressable style={styles.altBtn}>
            <MaterialIcons name="school" size={20} color="#0B2540" />
            <Text style={styles.altBtnText}>Continue with CBU SSO</Text>
          </Pressable>

          <Text style={styles.footerText}>
            Don't have an account?{' '}
            <Text style={styles.footerLink} onPress={() => router.push('/sign-up')}>Sign Up</Text>
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  scroll: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 },
  backBtn: { width: 40, height: 40, borderRadius: 10, borderWidth: 1, borderColor: '#D0E0EE', alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  logo: { width: 48, height: 48, marginBottom: 24 },
  title: { fontSize: 22, fontWeight: '700', color: '#0B2540', marginBottom: 8 },
  subtitle: { fontSize: 13, color: '#7A94AD', lineHeight: 20, marginBottom: 28 },
  label: { fontSize: 13, fontWeight: '600', color: '#0B2540', marginBottom: 8 },
  input: { height: 50, borderRadius: 8, borderWidth: 1, borderColor: '#D0E0EE', paddingHorizontal: 14, fontSize: 14, color: '#0B2540', backgroundColor: '#FFFFFF', marginBottom: 16 },
  inputFocused: { borderColor: '#0B2540' },
  passwordWrap: { position: 'relative' },
  passwordInput: { paddingRight: 48 },
  eyeBtn: { position: 'absolute', right: 14, top: 0, height: 50, justifyContent: 'center' },
  forgotWrap: { alignSelf: 'flex-start', marginBottom: 24, marginTop: -8 },
  forgotText: { fontSize: 13, color: '#2A6DB5', fontWeight: '600' },
  btn: { height: 52, borderRadius: 10, backgroundColor: '#0B2540', alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  btnLoading: { opacity: 0.7 },
  pressed: { opacity: 0.82 },
  btnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  divider: { flex: 1, height: 1, backgroundColor: '#E4EEF6' },
  dividerText: { fontSize: 12, color: '#A0B4C5', fontWeight: '500' },
  altBtn: { height: 50, borderRadius: 8, borderWidth: 1, borderColor: '#D0E0EE', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 32 },
  altBtnText: { fontSize: 14, color: '#0B2540', fontWeight: '600' },
  footerText: { textAlign: 'center', fontSize: 13, color: '#7A94AD' },
  footerLink: { color: '#2A6DB5', fontWeight: '700' },
});
