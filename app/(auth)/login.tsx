import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AuthHeader } from '@/components/auth/AuthHeader';
import {
  AUTH_COMMON_STYLES as common,
  COLORS,
  LOGIN_STYLES as styles,
} from '@/constants/theme';
import { login } from '@/services/auth.service';

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Missing details', 'Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);
      await login({ email, password });
      router.replace('/(tabs)');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Something went wrong.';
      Alert.alert('Login failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" />

      <KeyboardAvoidingView
        style={common.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AuthHeader />

          <View style={styles.body}>
            <Text style={styles.heading}>Welcome back</Text>
            <Text style={styles.subtitle}>
              Your pets have been waiting for you.
            </Text>

            <View style={common.card}>
              <View style={common.fieldContainer}>
                <Text style={common.label}>Email address</Text>
                <TextInput
                  style={common.input}
                  placeholder="alex@example.com"
                  placeholderTextColor={COLORS.placeholder}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
              </View>

              <View style={common.fieldContainer}>
                <Text style={common.label}>Password</Text>
                <View style={common.passwordContainer}>
                  <TextInput
                    style={common.passwordInput}
                    placeholder="Enter your password"
                    placeholderTextColor={COLORS.placeholder}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoComplete="current-password"
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      showPassword ? 'Hide password' : 'Show password'
                    }
                    onPress={() => setShowPassword((prev) => !prev)}
                    style={({ pressed }) => [
                      common.eyeButton,
                      pressed && styles.pressed,
                    ]}
                  >
                    <SymbolView
                      name={
                        showPassword
                          ? {
                              ios: 'eye.slash',
                              android: 'visibility_off',
                              web: 'visibility_off',
                            }
                          : {
                              ios: 'eye',
                              android: 'visibility',
                              web: 'visibility',
                            }
                      }
                      size={20}
                      tintColor={COLORS.textSecondary}
                    />
                  </Pressable>
                </View>
              </View>

              <Pressable
                style={styles.forgotPassword}
                onPress={() => {
                  Alert.alert(
                    'Forgot password',
                    'Password recovery will be available soon.'
                  );
                }}
              >
                <Text style={styles.forgotPasswordText}>Forgot password?</Text>
              </Pressable>
            </View>

            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [
                common.primaryButton,
                styles.submitButton,
                loading && common.primaryButtonDisabled,
                pressed && !loading && styles.pressed,
              ]}
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={common.primaryButtonText}>
                {loading ? 'Logging in...' : 'Log in'}
              </Text>
            </Pressable>

            <View style={common.dividerRow}>
              <View style={common.dividerLine} />
              <Text style={common.dividerText}>or</Text>
              <View style={common.dividerLine} />
            </View>

            <View style={[common.footerRow, styles.signupRow]}>
              <Text style={common.footerText}>Don&apos;t have an account?</Text>
              <Pressable onPress={() => router.push('/(auth)/signup')}>
                <Text style={common.footerLink}>Sign up</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
