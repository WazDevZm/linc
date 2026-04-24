import React from 'react';
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

export default function AuthScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.root}>
      {/* Hero */}
      <View style={styles.hero}>
        <Image
          source={require('../assets/images/linc.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.appName}>Welcome to Linc</Text>
        <Text style={styles.tagline}>Trusted campus gigs{'\n'}for verified students</Text>
      </View>

      {/* Role cards */}
      <View style={styles.footer}>
        <Text style={styles.roleLabel}>Join as</Text>

        <Pressable
          style={({ pressed }) => [styles.roleCard, pressed && styles.pressed]}
          onPress={() => router.push({ pathname: '/sign-up', params: { role: 'customer' } })}
        >
          <View style={styles.roleIconWrap}>
            <MaterialIcons name="search" size={20} color="#0B2540" />
          </View>
          <View style={styles.roleText}>
            <Text style={styles.roleTitle}>I need a service</Text>
            <Text style={styles.roleSub}>Browse and book campus services</Text>
          </View>
          <MaterialIcons name="chevron-right" size={18} color="#C0D4E4" />
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.roleCard, styles.roleCardProvider, pressed && styles.pressed]}
          onPress={() => router.push({ pathname: '/sign-up', params: { role: 'provider' } })}
        >
          <View style={[styles.roleIconWrap, styles.roleIconProvider]}>
            <MaterialIcons name="work-outline" size={20} color="#FFFFFF" />
          </View>
          <View style={styles.roleText}>
            <Text style={[styles.roleTitle, styles.roleTitleProvider]}>I provide a service</Text>
            <Text style={[styles.roleSub, styles.roleSubProvider]}>List your skills and earn on campus</Text>
          </View>
          <MaterialIcons name="chevron-right" size={18} color="rgba(255,255,255,0.4)" />
        </Pressable>

        <View style={styles.dividerRow}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>already have an account?</Text>
          <View style={styles.divider} />
        </View>

        <Pressable
          style={({ pressed }) => [styles.signInBtn, pressed && styles.pressed]}
          onPress={() => router.push('/sign-in')}
        >
          <Text style={styles.signInText}>Sign In</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingBottom: 36,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  logo: { width: 80, height: 80, marginBottom: 4 },
  appName: { fontSize: 24, fontWeight: '800', color: '#0B2540', letterSpacing: -0.3 },
  tagline: { fontSize: 14, color: '#7A94AD', textAlign: 'center', lineHeight: 21 },
  footer: { gap: 10 },
  roleLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#A0B4C5',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7FBFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2EDF6',
    gap: 12,
  },
  roleCardProvider: {
    backgroundColor: '#0B2540',
    borderColor: '#0B2540',
  },
  pressed: { opacity: 0.82 },
  roleIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#EAF0F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleIconProvider: { backgroundColor: 'rgba(255,255,255,0.15)' },
  roleText: { flex: 1 },
  roleTitle: { fontSize: 14, fontWeight: '700', color: '#0B2540' },
  roleTitleProvider: { color: '#FFFFFF' },
  roleSub: { fontSize: 12, color: '#7A94AD', marginTop: 2 },
  roleSubProvider: { color: 'rgba(255,255,255,0.55)' },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
  },
  divider: { flex: 1, height: 1, backgroundColor: '#EAF0F6' },
  dividerText: { fontSize: 11, color: '#A0B4C5' },
  signInBtn: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#D0E0EE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInText: { fontSize: 14, fontWeight: '700', color: '#0B2540' },
});
