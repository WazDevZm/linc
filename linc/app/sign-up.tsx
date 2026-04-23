import React, { useState } from 'react';
import {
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

export default function SignUpScreen() {
  const router = useRouter();
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const inputStyle = (name: string) => [
    styles.input,
    focusedField === name && styles.inputFocused,
  ];

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={22} color="#0B2540" />
          </Pressable>

          <Image
            source={require('../assets/images/linc.png')}
            style={styles.logo}
            resizeMode="contain"
          />

          <Text style={styles.title}>Create an account</Text>
          <Text style={styles.subtitle}>
            Please enter your details to create your trusted campus profile.
          </Text>

          <Text style={styles.label}>Name</Text>
          <TextInput
            style={inputStyle('name')}
            placeholder="Enter your full name"
            placeholderTextColor="#B0C4D4"
            autoCapitalize="words"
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
            onFocus={() => setFocusedField('email')}
            onBlur={() => setFocusedField(null)}
          />

          <Text style={styles.label}>Student ID</Text>
          <TextInput
            style={inputStyle('studentId')}
            placeholder="Enter your student ID"
            placeholderTextColor="#B0C4D4"
            keyboardType="numeric"
            onFocus={() => setFocusedField('studentId')}
            onBlur={() => setFocusedField(null)}
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordWrap}>
            <TextInput
              style={[
                styles.input,
                styles.passwordInput,
                focusedField === 'password' && styles.inputFocused,
              ]}
              placeholder="Enter password"
              placeholderTextColor="#B0C4D4"
              secureTextEntry={!showPassword}
              onFocus={() => setFocusedField('password')}
              onBlur={() => setFocusedField(null)}
            />
            <Pressable style={styles.eyeBtn} onPress={() => setShowPassword(v => !v)}>
              <MaterialIcons
                name={showPassword ? 'visibility-off' : 'visibility'}
                size={20}
                color="#A0B4C5"
              />
            </Pressable>
          </View>
          <Text style={styles.hint}>Must be at least 8 characters.</Text>

          <Pressable style={styles.checkRow} onPress={() => setAgreed(v => !v)}>
            <View style={[styles.checkbox, agreed && styles.checkboxChecked]}>
              {agreed && <MaterialIcons name="check" size={12} color="#FFFFFF" />}
            </View>
            <Text style={styles.checkLabel}>
              I agree with <Text style={styles.checkLink}>Terms And Conditions.</Text>
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
            onPress={() => router.replace('/(tabs)')}
          >
            <Text style={styles.btnText}>Sign Up</Text>
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>Or continue with</Text>
            <View style={styles.divider} />
          </View>

          <Pressable style={({ pressed }) => [styles.altBtn, pressed && styles.pressed]}>
            <MaterialIcons name="school" size={20} color="#0B2540" />
            <Text style={styles.altBtnText}>Continue with CBU SSO</Text>
          </Pressable>

          <Text style={styles.footerText}>
            Already have an account?{' '}
            <Text style={styles.footerLink} onPress={() => router.push('/sign-in')}>
              Sign In
            </Text>
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  scroll: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 40 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D0E0EE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  logo: { width: 48, height: 48, marginBottom: 24 },
  title: { fontSize: 22, fontWeight: '700', color: '#0B2540', marginBottom: 8 },
  subtitle: { fontSize: 13, color: '#7A94AD', lineHeight: 20, marginBottom: 28 },
  label: { fontSize: 13, fontWeight: '600', color: '#0B2540', marginBottom: 8 },
  input: {
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D0E0EE',
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#0B2540',
    backgroundColor: '#FFFFFF',
    marginBottom: 16,
  },
  inputFocused: { borderColor: '#0B2540' },
  passwordWrap: { position: 'relative' },
  passwordInput: { paddingRight: 48 },
  eyeBtn: { position: 'absolute', right: 14, top: 0, height: 50, justifyContent: 'center' },
  hint: { fontSize: 12, color: '#A0B4C5', marginTop: -10, marginBottom: 16 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 24 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#C0D4E4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: { backgroundColor: '#0B2540', borderColor: '#0B2540' },
  checkLabel: { fontSize: 13, color: '#7A94AD', flex: 1 },
  checkLink: { color: '#0B2540', fontWeight: '600' },
  btn: {
    height: 52,
    borderRadius: 10,
    backgroundColor: '#0B2540',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  pressed: { opacity: 0.82 },
  btnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  divider: { flex: 1, height: 1, backgroundColor: '#E4EEF6' },
  dividerText: { fontSize: 12, color: '#A0B4C5', fontWeight: '500' },
  altBtn: {
    height: 50,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D0E0EE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 32,
  },
  altBtnText: { fontSize: 14, color: '#0B2540', fontWeight: '600' },
  footerText: { textAlign: 'center', fontSize: 13, color: '#7A94AD' },
  footerLink: { color: '#2A6DB5', fontWeight: '700' },
});
