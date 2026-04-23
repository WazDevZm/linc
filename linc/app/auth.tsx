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

export default function AuthScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.root}>
      {/* Logo + branding */}
      <View style={styles.hero}>
        <Image
          source={require('../assets/images/linc.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.appName}>Welcome</Text>
        <Text style={styles.tagline}>Trusted campus gigs for verified students</Text>
      </View>

      {/* CTA */}
      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
          onPress={() => router.push('/sign-up')}
        >
          <Text style={styles.btnText}>Get Started</Text>
        </Pressable>

        
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'space-between',
    paddingHorizontal: 28,
    paddingBottom: 40,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 8,
  },
  appName: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0B2540',
    letterSpacing: -0.3,
  },
  tagline: {
    fontSize: 15,
    color: '#7A94AD',
    textAlign: 'center',
    lineHeight: 22,
  },
  footer: {
    gap: 16,
    alignItems: 'center',
  },
  
  signinText: {
    fontSize: 14,
    color: '#7A94AD',
  },
  signinLink: {
    color: '#2A6DB5',
    fontWeight: '700',
  },

  btn: {
  width: '70%',        // reduced from 100%
  height: 50,          // slightly smaller and cleaner
  borderRadius: 20,
  backgroundColor: '#0B2540',
  alignItems: 'center',
  justifyContent: 'center',
},
pressed: {
  opacity: 0.8,
},
btnText: {
  color: '#FFFFFF',
  fontSize: 20,
  fontWeight: '700',
  letterSpacing: 0.3,
}
});
