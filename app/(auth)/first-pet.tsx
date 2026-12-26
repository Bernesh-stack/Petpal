import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import React, { useState } from 'react';
import {
  Image,
  type ImageSourcePropType,
  Pressable,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS, FIRST_PET_STYLES as styles } from '@/constants/theme';
import type { PetSpecies } from '@/types/pet';

type StarterPetOption = {
  id: Extract<PetSpecies, 'dog' | 'cat'>;
  label: string;
  image: ImageSourcePropType;
  accessibilityLabel: string;
};

const STARTER_PET_OPTIONS: readonly StarterPetOption[] = [
  {
    id: 'dog',
    label: 'Dog',
    image: require('../../assets/images/first-pet-dog.jpg'),
    accessibilityLabel: 'Golden retriever portrait',
  },
  {
    id: 'cat',
    label: 'Cat',
    image: require('../../assets/images/first-pet-cat.jpg'),
    accessibilityLabel: 'Grey cat portrait',
  },
];

export default function FirstPetScreen() {
  const router = useRouter();
  const [selectedSpecies, setSelectedSpecies] = useState<'dog' | 'cat'>('dog');

  const handleContinue = () => {
    router.push({
      pathname: '/pets/new',
      params: { animalType: selectedSpecies },
    });
  };

  const handleSkip = () => {
    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.content}>
        <View>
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

          <Text style={styles.heading}>
            Who&apos;s joining your{'\n'}PetPal family?
          </Text>

          <Text style={styles.subtitle}>
            Let&apos;s create a little profile for the friend who makes your
            days happier.
          </Text>

          <View style={styles.cardsRow}>
            {STARTER_PET_OPTIONS.map((option) => {
              const isSelected = selectedSpecies === option.id;

              return (
                <TouchableOpacity
                  key={option.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={option.label}
                  activeOpacity={0.85}
                  onPress={() => setSelectedSpecies(option.id)}
                  style={[
                    styles.petCard,
                    isSelected && styles.petCardSelected,
                  ]}
                >
                  <View style={styles.imageWrapper}>
                    <Image
                      source={option.image}
                      style={styles.petImage}
                      resizeMode="cover"
                      accessibilityLabel={option.accessibilityLabel}
                    />
                    <View
                      style={[
                        styles.selectionBadge,
                        isSelected && styles.selectionBadgeSelected,
                      ]}
                    >
                      {isSelected ? (
                        <SymbolView
                          name={{
                            ios: 'checkmark',
                            android: 'check',
                            web: 'check',
                          }}
                          size={16}
                          tintColor={COLORS.surface}
                        />
                      ) : null}
                    </View>
                  </View>

                  <View style={styles.cardFooter}>
                    <Text style={styles.cardLabel}>{option.label}</Text>
                    <View
                      style={[
                        styles.statusDot,
                        isSelected && styles.statusDotSelected,
                      ]}
                    />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.helperNote}>
            Don&apos;t worry, you can add more pets anytime.
          </Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.82}
            style={styles.primaryButton}
            onPress={handleContinue}
          >
            <Text style={styles.primaryButtonText}>Continue</Text>
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.7}
            style={styles.secondaryLinkButton}
            onPress={handleSkip}
          >
            <Text style={styles.secondaryLinkText}>Add a pet later</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
