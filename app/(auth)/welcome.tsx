import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React from 'react';
import { Image, Pressable, StatusBar, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS, WELCOME_STYLES as styles } from '@/constants/theme';

const WELCOME_HERO_IMAGE = require('../../assets/images/welcome-hero.jpg');

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.content}>
        <View style={styles.brand}>
          <View style={styles.brandLeft}>
            <View style={styles.logoCircle}>
              <SymbolView
                name={{ ios: 'pawprint.fill', android: 'pets', web: 'pets' }}
                size={20}
                tintColor={COLORS.surface}
              />
            </View>
            <Text style={styles.brandName}>PetPal</Text>
          </View>

          <View style={styles.accentDot} />
        </View>

        <View style={styles.hero}>
          <View style={styles.imageCard}>
            <Image
              source={WELCOME_HERO_IMAGE}
              style={styles.heroImage}
              resizeMode="cover"
              accessibilityLabel="Golden retriever and grey cat resting together on a wooden deck"
            />
          </View>

          <View style={styles.copyBlock}>
            <Text style={styles.heading}>
              Every little paw{'\n'}deserves great care.
            </Text>
            <Text style={styles.description}>
              One thoughtful place to keep your pet healthy, happy, and cared
              for.
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push('/(auth)/signup')}
          >
            <Text style={styles.primaryButtonText}>Get started</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.secondaryLinkButton,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push('/(auth)/login')}
          >
            <Text style={styles.secondaryLinkText}>
              I already have an account
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
