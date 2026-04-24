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
import { useRouter, useLocalSearchParams } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { supabase } from '../lib/supabase';

export default function SignUpScreen() {
  const router = useRouter();
  const { role } = useLocalSearchParams<{ role: 'customer' | 'provider' }>();
  const isProvider = role === 'provider';

  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  // Provider-only fields
  const [serviceTitle, setServiceTitle] = useState('');
  const [serviceCategory, setServiceCategory] = useState('');

  const inputStyle = (field: string) => [
    styles.input,
    focusedField === field && styles.inputFocused,
  ];

  const handleSignUp = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Missing fields', 'Please fill in all required fields.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Weak password', 'Password must be at least 8 characters.');
      return;
    }
    if (!agreed) {
      Alert.alert('Terms', 'Please agree to the Terms and Conditions.');
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: name.trim(),
          student_id: studentId.trim(),
          role: role ?? 'customer',
          service_title: isProvider ? serviceTitle.trim() : null,
          service_category: isProvider ? serviceCategory.trim() : null,
        },
      },
    });
    setLoading(false);

    if (error) {
      Alert.alert('Sign up failed', error.message);
      return;
    }

    if (data.session) {
      router.replace('/(tabs)');
    } else {
      Alert.alert(
        'Check your email',
        `We sent a confirmation link to ${email.trim()}. Click it to activate your account, then sign in.`,
        [{ text: 'OK', onPress: () => router.replace('/sign-in') }],
      );
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>

          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={22} color="#0B2540" />
          </Pressable>

          <Image source={require('../assets/images/linc.png')} style={styles.logo} resizeMode="contain" />

          {/* Role badge */}
          <View style={[styles.roleBadge, isProvider && styles.roleBadgeProvider]}>
            <MaterialIcons
              name={isProvider ? 'work-outline' : 'search'}
              size={14}
              color={isProvider ? '#FFFFFF' : '#0B2540'}
            />
            <Text style={[styles.roleBadgeText, isProvider && styles.roleBadgeTextProvider]}>
              {isProvider ? 'Service Provider' : 'Customer'}
            </Text>
          </View>

          <Text style={styles.title}>Create an account</Text>
          <Text style={styles.subtitle}>
            {isProvider
              ? 'Set up your provider profile and start earning on campus.'
              : 'Please enter your details to create your trusted campus profile.'}
          </Text>

          {/* ── Common fields ── */}
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={inputStyle('name')}
            placeholder="Enter your full name"
            placeholderTextColor="#B0C4D4"
            autoCapitalize="words"
            value={name}
            onChangeText={setName}
            onFocus={() => setFocusedField('name')}
            onBlur={() => setFocusedField(null)}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={inputStyle('email')}
            placeholder="Enter email address"
            placeholderTextColor="#B0C4D4"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
            onFocus={() => setFocusedField('email')}
            onBlur={() => setFocusedField(null)}
          />

          <Text style={styles.label}>Student ID</Text>
          <TextInput
            style={inputStyle('studentId')}
            placeholder="Enter your student ID"
            placeholderTextColor="#B0C4D4"
            keyboardType="numeric"
            value={studentId}
            onChangeText={setStudentId}
            onFocus={() => setFocusedField('studentId')}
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
          <Text style={styles.hint}>Must be at least 8 characters.</Text>

          {/* ── Provider-only fields ── */}
          {isProvider && (
            <View style={styles.providerSection}>
              <View style={styles.providerSectionHeader}>
                <MaterialIcons name="work-outline" size={16} color="#2A6DB5" />
                <Text style={styles.providerSectionTitle}>Service Details</Text>
              </View>

              <Text style={styles.label}>Service Title</Text>
              <TextInput
                style={inputStyle('serviceTitle')}
                placeholder="e.g. Professional Haircut"
                placeholderTextColor="#B0C4D4"
                value={serviceTitle}
                onChangeText={setServiceTitle}
                onFocus={() => setFocusedField('serviceTitle')}
                onBlur={() => setFocusedField(null)}
              />

              <Text style={styles.label}>Category</Text>
              <TextInput
                style={inputStyle('serviceCategory')}
                placeholder="e.g. Barber, Tutoring, Design..."
                placeholderTextColor="#B0C4D4"
                value={serviceCategory}
                onChangeText={setServiceCategory}
                onFocus={() => setFocusedField('serviceCategory')}
                onBlur={() => setFocusedField(null)}
              />
              <Text style={styles.providerNote}>
                You can add full service details, pricing, and time slots after signing up.
              </Text>
            </View>
          )}

          {/* Terms */}
          <Pressable style={styles.checkRow} onPress={() => setAgreed(v => !v)}>
            <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
              {agreed && <MaterialIcons name="check" size={12} color="#FFFFFF" />}
            </View>
            <Text style={styles.checkLabel}>
              I agree with <Text style={styles.checkLink}>Terms And Conditions.</Text>
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.btn, isProvider && styles.btnProvider, pressed && styles.pressed, loading && styles.btnLoading]}
            onPress={handleSignUp}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color="#FFFFFF" />
              : <Text style={styles.btnText}>{isProvider ? 'Create Provider Account' : 'Sign Up'}</Text>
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
            Already have an account?{' '}
            <Text style={styles.footerLink} onPress={() => router.push('/sign-in')}>Sign In</Text>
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
  logo: { width: 44, height: 44, marginBottom: 16 },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#EAF0F6',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 16,
  },
  roleBadgeProvider: { backgroundColor: '#0B2540' },
  roleBadgeText: { fontSize: 12, fontWeight: '700', color: '#0B2540' },
  roleBadgeTextProvider: { color: '#FFFFFF' },
  title: { fontSize: 22, fontWeight: '700', color: '#0B2540', marginBottom: 6 },
  subtitle: { fontSize: 13, color: '#7A94AD', lineHeight: 20, marginBottom: 24 },
  label: { fontSize: 13, fontWeight: '600', color: '#0B2540', marginBottom: 8 },
  input: { height: 50, borderRadius: 8, borderWidth: 1, borderColor: '#D0E0EE', paddingHorizontal: 14, fontSize: 14, color: '#0B2540', backgroundColor: '#FFFFFF', marginBottom: 16 },
  inputFocused: { borderColor: '#0B2540' },
  passwordWrap: { position: 'relative' },
  passwordInput: { paddingRight: 48 },
  eyeBtn: { position: 'absolute', right: 14, top: 0, height: 50, justifyContent: 'center' },
  hint: { fontSize: 12, color: '#A0B4C5', marginTop: -10, marginBottom: 16 },
  providerSection: {
    backgroundColor: '#F7FBFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D8EAF8',
    marginBottom: 16,
  },
  providerSectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  providerSectionTitle: { fontSize: 14, fontWeight: '700', color: '#2A6DB5' },
  providerNote: { fontSize: 12, color: '#A0B4C5', lineHeight: 18, marginTop: -8 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 24 },
  checkbox: { width: 18, height: 18, borderRadius: 4, borderWidth: 1.5, borderColor: '#C0D4E4', alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: '#0B2540', borderColor: '#0B2540' },
  checkLabel: { fontSize: 13, color: '#7A94AD', flex: 1 },
  checkLink: { color: '#0B2540', fontWeight: '600' },
  btn: { height: 52, borderRadius: 10, backgroundColor: '#0B2540', alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  btnProvider: { backgroundColor: '#0B2540' },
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
