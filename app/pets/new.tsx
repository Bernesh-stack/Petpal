import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ADD_PET_STYLES as styles, COLORS } from '@/constants/theme';
import { createPet } from '@/services/pet.service';
import type { CreatePetInput, PetGender, WeightUnit } from '@/types/pet';
import { type PetFormErrors, validatePetForm } from '@/utils/validation';

export default function AddPetScreen() {
  const router = useRouter();
  const { animalType } = useLocalSearchParams<{ animalType?: string }>();
  const initialType: 'dog' | 'cat' =
    animalType === 'cat' ? 'cat' : 'dog';

  const [name, setName] = useState('');
  const [petType, setPetType] = useState<'dog' | 'cat'>(initialType);
  const [breed, setBreed] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState<Extract<PetGender, 'male' | 'female'>>(
    'male'
  );
  const [weight, setWeight] = useState('');
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg');

  const [color, setColor] = useState('');
  const [microchipNumber, setMicrochipNumber] = useState('');
  const [adoptionDate, setAdoptionDate] = useState('');
  const [identificationDetails, setIdentificationDetails] = useState('');

  const [errors, setErrors] = useState<PetFormErrors>({});
  const [isSaving, setIsSaving] = useState(false);

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(tabs)/pets');
  };

  const handleSave = async () => {
    const trimmedWeight = weight.trim();
    const parsedWeight = trimmedWeight === '' ? Number.NaN : Number(trimmedWeight);

    const payload: CreatePetInput = {
      name: name.trim(),
      animal_type: petType,
      breed: breed.trim(),
      date_of_birth: dateOfBirth.trim(),
      gender,
      current_weight: parsedWeight,
      weight_unit: weightUnit,
      color: color.trim() || null,
      microchip_number: microchipNumber.trim() || null,
      adoption_date: adoptionDate.trim() || null,
      identification_details: identificationDetails.trim() || null,
    };

    const validation = validatePetForm(payload);
    if (!validation.isValid) {
      setErrors(validation.errors);
      Alert.alert(
        'Check your details',
        Object.values(validation.errors).join('\n')
      );
      return;
    }

    setErrors({});
    setIsSaving(true);

    try {
      const created = await createPet(payload);
      router.replace({
        pathname: '/pets/[id]',
        params: { id: created.id },
      });
    } catch (error) {
      Alert.alert(
        'Could not save pet',
        error instanceof Error ? error.message : 'Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.topBar}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Go back"
          activeOpacity={0.75}
          style={styles.backButton}
          onPress={handleBack}
        >
          <SymbolView
            name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
            size={18}
            tintColor={COLORS.text}
          />
        </TouchableOpacity>
        <Text style={styles.topBarLabel}>New profile</Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.heading}>Add a new pet</Text>
          <Text style={styles.subtitle}>
            Every little detail helps us care better.
          </Text>

          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.8}
            style={styles.photoCard}
            onPress={() =>
              Alert.alert(
                'Photo Upload',
                'You can save this profile now and add a photo once image picker is configured.'
              )
            }
          >
            <View style={styles.photoIconCircle}>
              <SymbolView
                name={{
                  ios: 'camera',
                  android: 'photo_camera',
                  web: 'photo_camera',
                }}
                size={22}
                tintColor={COLORS.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.photoTitle}>Add a pet photo</Text>
              <Text style={styles.photoSub}>
                Optional — you can always add a photo later.
              </Text>
            </View>
            <SymbolView
              name={{
                ios: 'plus.circle',
                android: 'add_circle_outline',
                web: 'add_circle_outline',
              }}
              size={22}
              tintColor={COLORS.textSecondary}
            />
          </TouchableOpacity>

          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Basic information</Text>
            <Text style={styles.sectionTagRequired}>* Required</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.field}>
              <Text style={styles.label}>
                Pet name <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Bella"
                placeholderTextColor={COLORS.placeholder}
                value={name}
                onChangeText={setName}
              />
              {errors.name ? (
                <Text style={styles.errorText}>{errors.name}</Text>
              ) : null}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>
                Pet type <Text style={styles.requiredStar}>*</Text>
              </Text>
              <View style={styles.toggleRow}>
                {(['dog', 'cat'] as const).map((type) => {
                  const isActive = petType === type;
                  return (
                    <TouchableOpacity
                      key={type}
                      activeOpacity={0.8}
                      onPress={() => setPetType(type)}
                      style={[
                        styles.toggleButton,
                        isActive && styles.toggleButtonActive,
                      ]}
                    >
                      <SymbolView
                        name={{
                          ios: 'pawprint.fill',
                          android: 'pets',
                          web: 'pets',
                        }}
                        size={16}
                        tintColor={isActive ? COLORS.surface : COLORS.text}
                      />
                      <Text
                        style={[
                          styles.toggleText,
                          isActive && styles.toggleTextActive,
                        ]}
                      >
                        {type === 'dog' ? 'Dog' : 'Cat'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>
                Breed <Text style={styles.requiredStar}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Golden Retriever"
                placeholderTextColor={COLORS.placeholder}
                value={breed}
                onChangeText={setBreed}
              />
              {errors.breed ? (
                <Text style={styles.errorText}>{errors.breed}</Text>
              ) : null}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>
                Date of birth <Text style={styles.requiredStar}>*</Text>
              </Text>
              <View style={styles.inputWithIcon}>
                <TextInput
                  style={styles.inputInner}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={COLORS.placeholder}
                  value={dateOfBirth}
                  onChangeText={setDateOfBirth}
                  autoCapitalize="none"
                />
                <SymbolView
                  name={{
                    ios: 'calendar',
                    android: 'calendar_today',
                    web: 'calendar_today',
                  }}
                  size={18}
                  tintColor={COLORS.textSecondary}
                />
              </View>
              {errors.date_of_birth ? (
                <Text style={styles.errorText}>{errors.date_of_birth}</Text>
              ) : null}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>
                Gender <Text style={styles.requiredStar}>*</Text>
              </Text>
              <View style={styles.toggleRow}>
                {(['male', 'female'] as const).map((option) => {
                  const isActive = gender === option;
                  return (
                    <TouchableOpacity
                      key={option}
                      activeOpacity={0.8}
                      onPress={() => setGender(option)}
                      style={[
                        styles.toggleButton,
                        isActive && styles.toggleButtonActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.toggleText,
                          isActive && styles.toggleTextActive,
                        ]}
                      >
                        {option === 'male' ? 'Male' : 'Female'}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>
                Current weight <Text style={styles.requiredStar}>*</Text>
              </Text>
              <View style={styles.weightRow}>
                <TextInput
                  style={[styles.input, styles.weightInput]}
                  placeholder="0.0"
                  placeholderTextColor={COLORS.placeholder}
                  value={weight}
                  onChangeText={setWeight}
                  keyboardType="decimal-pad"
                />
                <View style={styles.unitToggleWrap}>
                  {(['kg', 'lb'] as const).map((unit) => {
                    const isActive = weightUnit === unit;
                    return (
                      <TouchableOpacity
                        key={unit}
                        activeOpacity={0.8}
                        onPress={() => setWeightUnit(unit)}
                        style={[
                          styles.unitPill,
                          isActive && styles.unitPillActive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.unitText,
                            isActive && styles.unitTextActive,
                          ]}
                        >
                          {unit === 'lb' ? 'lbs' : 'kg'}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
              {errors.current_weight ? (
                <Text style={styles.errorText}>{errors.current_weight}</Text>
              ) : null}
            </View>
          </View>

          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Additional details</Text>
            <Text style={styles.sectionTagOptional}>Optional</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.field}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Color</Text>
                <Text style={styles.optionalHint}>Optional</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="e.g. Golden, Tuxedo, Tri-color"
                placeholderTextColor={COLORS.placeholder}
                value={color}
                onChangeText={setColor}
              />
            </View>

            <View style={styles.field}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Microchip number</Text>
                <Text style={styles.optionalHint}>Optional</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="15-digit ISO number"
                placeholderTextColor={COLORS.placeholder}
                value={microchipNumber}
                onChangeText={setMicrochipNumber}
              />
            </View>

            <View style={styles.field}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Adoption date</Text>
                <Text style={styles.optionalHint}>Optional</Text>
              </View>
              <View style={styles.inputWithIcon}>
                <TextInput
                  style={styles.inputInner}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={COLORS.placeholder}
                  value={adoptionDate}
                  onChangeText={setAdoptionDate}
                  autoCapitalize="none"
                />
                <SymbolView
                  name={{
                    ios: 'calendar',
                    android: 'calendar_today',
                    web: 'calendar_today',
                  }}
                  size={18}
                  tintColor={COLORS.textSecondary}
                />
              </View>
              {errors.adoption_date ? (
                <Text style={styles.errorText}>{errors.adoption_date}</Text>
              ) : null}
            </View>

            <View style={styles.field}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>
                  Identification / collar-tag details
                </Text>
                <Text style={styles.optionalHint}>Optional</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Tag ID or collar note"
                placeholderTextColor={COLORS.placeholder}
                value={identificationDetails}
                onChangeText={setIdentificationDetails}
              />
            </View>
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.82}
            disabled={isSaving}
            onPress={handleSave}
            style={[
              styles.saveButton,
              isSaving && styles.saveButtonDisabled,
            ]}
          >
            {isSaving ? (
              <ActivityIndicator color={COLORS.surface} />
            ) : (
              <Text style={styles.saveButtonText}>Save pet profile</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
