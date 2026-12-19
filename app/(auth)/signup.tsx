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
  SIGNUP_STYLES as styles,
} from '@/constants/theme';
import { signUp } from '@/services/auth.service';

export default function SignUpScreen() {
  const router = useRouter();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSignUp = async () => {
    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert('Missing details', 'Please complete all fields.');
      return;
    }

    if (password.length < 8) {
      Alert.alert(
        'Invalid password',
        'Password must contain at least 8 characters.'
      );
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Password mismatch', 'Your passwords do not match.');
      return;
    }

    if (!agreedToTerms) {
      Alert.alert(
        'Terms required',
        "Please agree to PetPal's Terms of Service and Privacy Policy."
      );
      return;
    }

    try {
      setLoading(true);

      const data = await signUp({
        fullName,
        email,
        password,
      });

      if (data.session) {
        Alert.alert('Welcome to PetPal!', 'Your account has been created.');
        router.replace('/(auth)/first-pet');
      } else {
        Alert.alert(
          'Verify your email',
          'Your account has been created. Please check your email to confirm your account before logging in.'
        );
        router.replace('/(auth)/login');
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Something went wrong.';
      Alert.alert('Sign up failed', message);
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
          <View style={styles.headerSpacer}>
            <AuthHeader />
          </View>

          <Text style={styles.heading}>Create your account</Text>
          <Text style={styles.subtitle}>
            Join PetPal and make every little paw count.
          </Text>

          <View style={common.card}>
            <View style={common.fieldContainer}>
              <Text style={common.label}>Full name</Text>
              <TextInput
                style={common.input}
                placeholder="e.g. Alex Morgan"
                placeholderTextColor={COLORS.placeholder}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
                autoComplete="name"
              />
            </View>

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
                  placeholder="At least 8 characters"
                  placeholderTextColor={COLORS.placeholder}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoComplete="new-password"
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

            <View style={common.fieldContainer}>
              <Text style={common.label}>Confirm password</Text>
              <View style={common.passwordContainer}>
                <TextInput
                  style={common.passwordInput}
                  placeholder="Re-enter your password"
                  placeholderTextColor={COLORS.placeholder}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoComplete="new-password"
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    showConfirmPassword
                      ? 'Hide confirm password'
                      : 'Show confirm password'
                  }
                  onPress={() => setShowConfirmPassword((prev) => !prev)}
                  style={({ pressed }) => [
                    common.eyeButton,
                    pressed && styles.pressed,
                  ]}
                >
                  <SymbolView
                    name={
                      showConfirmPassword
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
          </View>

          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: agreedToTerms }}
            onPress={() => setAgreedToTerms((prev) => !prev)}
            style={styles.termsRow}
          >
            <View
              style={[styles.checkbox, agreedToTerms && styles.checkboxChecked]}
            >
              {agreedToTerms ? (
                <SymbolView
                  name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                  size={14}
                  tintColor={COLORS.surface}
                />
              ) : null}
            </View>
            <Text style={styles.termsText}>
              I agree to PetPal&apos;s{' '}
              <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
              <Text style={styles.termsLink}>Privacy Policy</Text>.
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [
              common.primaryButton,
              loading && common.primaryButtonDisabled,
              pressed && !loading && styles.pressed,
            ]}
            onPress={handleSignUp}
            disabled={loading}
          >
            <Text style={common.primaryButtonText}>
              {loading ? 'Creating account...' : 'Create account'}
            </Text>
          </Pressable>

          <View style={common.dividerRow}>
            <View style={common.dividerLine} />
            <Text style={common.dividerText}>or</Text>
            <View style={common.dividerLine} />
          </View>

          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.googleButton,
              pressed && styles.pressed,
            ]}
            onPress={() =>
              Alert.alert(
                'Google Sign-In',
                'Google sign-in will be available soon.'
              )
            }
          >
            <View style={styles.googleBadge}>
              <Text style={styles.googleBadgeText}>G</Text>
            </View>
            <Text style={styles.googleButtonText}>Continue with Google</Text>
          </Pressable>

          <View style={[common.footerRow, styles.loginRow]}>
            <Text style={common.footerText}>Already have an account?</Text>
            <Pressable onPress={() => router.push('/(auth)/login')}>
              <Text style={common.footerLink}>Log in</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
