import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PetPhoto } from '@/components/pet/PetPhoto';
import {
  ADD_PET_STYLES as formStyles,
  COLORS,
  PET_PROFILE_STYLES as styles,
  SPACING,
} from '@/constants/theme';
import { deletePet, getPetById, updatePet } from '@/services/pet.service';
import { getVaccinations } from '@/services/vaccination.service';
import type {
  Pet,
  PetGender,
  PetSpecies,
  UpdatePetInput,
  WeightUnit,
} from '@/types/pet';
import {
  formatLabel,
  formatLongDate,
  formatPetAge,
  formatShortDate,
} from '@/utils/petDisplay';
import { supabase } from '@/utils/supabase';
import { type PetFormErrors, validatePetForm } from '@/utils/validation';

const SPECIES_OPTIONS: readonly PetSpecies[] = [
  'dog',
  'cat',
  'bird',
  'fish',
  'other',
];
const GENDER_OPTIONS: readonly PetGender[] = ['male', 'female', 'unknown'];
const WEIGHT_UNIT_OPTIONS: readonly WeightUnit[] = ['kg', 'lb'];

interface PetFormState {
  name: string;
  animal_type: PetSpecies;
  breed: string;
  date_of_birth: string;
  gender: PetGender;
  current_weight: string;
  weight_unit: WeightUnit;
  color: string;
  microchip_number: string;
  adoption_date: string;
  identification_details: string;
}

interface CareSummary {
  vaccination: string;
  medication: string;
  feeding: string;
  grooming: string;
  appointment: string;
  emergency: string;
}

const EMPTY_CARE_SUMMARY: CareSummary = {
  vaccination: 'No records yet',
  medication: 'No medications yet',
  feeding: 'No schedule yet',
  grooming: 'No routine yet',
  appointment: 'No appointments yet',
  emergency: 'Emergency contacts & critical care notes',
};

function petToFormState(pet: Pet): PetFormState {
  return {
    name: pet.name,
    animal_type: pet.animal_type,
    breed: pet.breed,
    date_of_birth: pet.date_of_birth,
    gender: pet.gender,
    current_weight: String(pet.current_weight),
    weight_unit: pet.weight_unit,
    color: pet.color ?? '',
    microchip_number: pet.microchip_number ?? '',
    adoption_date: pet.adoption_date ?? '',
    identification_details: pet.identification_details ?? '',
  };
}

function DetailRow({
  label,
  value,
  isLast = false,
}: {
  label: string;
  value: string | null | undefined;
  isLast?: boolean;
}) {
  const hasValue = Boolean(value && value.trim().length > 0);
  return (
    <View style={[styles.detailRow, isLast && styles.detailRowLast]}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text
        style={[
          styles.detailValue,
          !hasValue && styles.detailValueMuted,
        ]}
      >
        {hasValue ? value : 'Not added'}
      </Text>
    </View>
  );
}

export default function PetDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const petId = Array.isArray(id) ? id[0] : id;

  const isMountedRef = useRef(true);

  const [pet, setPet] = useState<Pet | null>(null);
  const [careSummary, setCareSummary] =
    useState<CareSummary>(EMPTY_CARE_SUMMARY);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<PetFormState | null>(null);
  const [formErrors, setFormErrors] = useState<PetFormErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadPet = useCallback(async () => {
    if (!petId) {
      setLoadError('Invalid pet ID.');
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadError(null);

    try {
      const fetched = await getPetById(petId);
      if (!isMountedRef.current) return;

      setPet(fetched);
      if (!fetched) {
        setIsLoading(false);
        return;
      }

      setForm(petToFormState(fetched));

      const [vacRes, medRes, careRes, apptRes, emergencyRes] =
        await Promise.allSettled([
          getVaccinations(fetched.id),
          supabase
            .from('medications')
            .select('name, frequency')
            .eq('pet_id', fetched.id)
            .order('start_date', { ascending: false })
            .limit(1),
          supabase
            .from('care_schedules')
            .select('care_type, title')
            .eq('pet_id', fetched.id)
            .order('scheduled_at', { ascending: true }),
          supabase
            .from('appointments')
            .select('title, clinic_name, appointment_at')
            .eq('pet_id', fetched.id)
            .order('appointment_at', { ascending: true })
            .limit(1),
          supabase
            .from('pet_emergency_info')
            .select('emergency_contact_name, emergency_clinic_name')
            .eq('pet_id', fetched.id)
            .maybeSingle(),
        ]);

      if (!isMountedRef.current) return;

      let vaccination = 'No records yet';
      if (vacRes.status === 'fulfilled' && vacRes.value.length > 0) {
        const next =
          [...vacRes.value]
            .filter((v) => v.next_due_date)
            .sort((a, b) =>
              (a.next_due_date ?? '').localeCompare(b.next_due_date ?? '')
            )[0] ?? vacRes.value[0];
        vaccination = next.next_due_date
          ? `${next.vaccine_name} due ${formatShortDate(next.next_due_date)}`
          : `${next.vaccine_name} recorded`;
      }

      let medication = 'No medications yet';
      if (
        medRes.status === 'fulfilled' &&
        !medRes.value.error &&
        medRes.value.data?.[0]
      ) {
        const med = medRes.value.data[0];
        medication = `${med.name} · ${med.frequency}`;
      }

      let feeding = 'No schedule yet';
      let grooming = 'No routine yet';
      if (careRes.status === 'fulfilled' && !careRes.value.error) {
        const rows = careRes.value.data ?? [];
        const feedRow = rows.find((r) => r.care_type === 'feeding');
        const groomRow = rows.find((r) => r.care_type === 'grooming');
        if (feedRow) feeding = feedRow.title;
        if (groomRow) grooming = groomRow.title;
      }

      let appointment = 'No appointments yet';
      if (
        apptRes.status === 'fulfilled' &&
        !apptRes.value.error &&
        apptRes.value.data?.[0]
      ) {
        const appt = apptRes.value.data[0];
        appointment = appt.clinic_name || appt.title;
      }

      let emergency = 'Emergency contacts & critical care notes';
      if (
        emergencyRes.status === 'fulfilled' &&
        !emergencyRes.value.error &&
        emergencyRes.value.data
      ) {
        const info = emergencyRes.value.data;
        emergency = [info.emergency_contact_name, info.emergency_clinic_name]
          .filter(Boolean)
          .join(' · ');
      }

      setCareSummary({
        vaccination,
        medication,
        feeding,
        grooming,
        appointment,
        emergency,
      });
    } catch (error) {
      if (!isMountedRef.current) return;
      setLoadError(
        error instanceof Error ? error.message : 'Unable to load pet profile.'
      );
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [petId]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!isEditing) {
        loadPet();
      }
    }, [loadPet, isEditing])
  );

  const handleBack = () => {
    if (isEditing) {
      setIsEditing(false);
      setActionError(null);
      setFormErrors({});
      return;
    }
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(tabs)/pets');
  };

  const handleStartEdit = () => {
    if (!pet) return;
    setForm(petToFormState(pet));
    setFormErrors({});
    setActionError(null);
    setSuccessMessage(null);
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!pet || !form) return;

    const trimmedWeight = form.current_weight.trim();
    const parsedWeight =
      trimmedWeight === '' ? Number.NaN : Number(trimmedWeight);

    const payload: UpdatePetInput = {
      name: form.name.trim(),
      animal_type: form.animal_type,
      breed: form.breed.trim(),
      date_of_birth: form.date_of_birth.trim(),
      gender: form.gender,
      current_weight: parsedWeight,
      weight_unit: form.weight_unit,
      color: form.color.trim() || null,
      microchip_number: form.microchip_number.trim() || null,
      adoption_date: form.adoption_date.trim() || null,
      identification_details: form.identification_details.trim() || null,
    };

    const validation = validatePetForm(payload);
    if (!validation.isValid) {
      setFormErrors(validation.errors);
      setActionError('Please fix the highlighted fields before saving.');
      return;
    }

    setFormErrors({});
    setActionError(null);
    setSuccessMessage(null);
    setIsSaving(true);

    try {
      const updated = await updatePet(pet.id, payload);
      if (!isMountedRef.current) return;

      if (!updated) {
        setPet(null);
        setIsEditing(false);
        return;
      }

      setPet(updated);
      setForm(petToFormState(updated));
      setIsEditing(false);
      setSuccessMessage('Pet profile updated successfully.');
    } catch (error) {
      if (!isMountedRef.current) return;
      setActionError(
        error instanceof Error ? error.message : 'Failed to update pet profile.'
      );
    } finally {
      if (isMountedRef.current) {
        setIsSaving(false);
      }
    }
  };

  const performDelete = async () => {
    if (!pet) return;

    setIsDeleting(true);
    setActionError(null);
    setSuccessMessage(null);

    try {
      await deletePet(pet.id);
      if (!isMountedRef.current) return;

      if (Platform.OS !== 'web') {
        Alert.alert('Pet Deleted', `${pet.name}'s profile has been removed.`);
      }
      router.replace('/(tabs)/pets');
    } catch (error) {
      if (!isMountedRef.current) return;
      setActionError(
        error instanceof Error ? error.message : 'Failed to delete pet.'
      );
    } finally {
      if (isMountedRef.current) {
        setIsDeleting(false);
      }
    }
  };

  const handleConfirmDelete = () => {
    if (!pet || isDeleting) return;

    const message = `Are you sure you want to delete ${pet.name}'s profile? This action cannot be undone.`;

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(message)) {
        performDelete();
      }
      return;
    }

    Alert.alert('Delete Pet', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: performDelete },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.topBar}>
        <View style={styles.topBarLeft}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Go back"
            activeOpacity={0.75}
            style={styles.backButton}
            onPress={handleBack}
          >
            <SymbolView
              name={{
                ios: 'arrow.left',
                android: 'arrow_back',
                web: 'arrow_back',
              }}
              size={18}
              tintColor={COLORS.text}
            />
          </TouchableOpacity>
          <Text style={styles.topBarTitle}>
            {isEditing ? 'Edit profile' : 'Pet profile'}
          </Text>
        </View>

        {pet && !isEditing ? (
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.8}
            style={styles.editPill}
            onPress={handleStartEdit}
          >
            <SymbolView
              name={{ ios: 'pencil', android: 'edit', web: 'edit' }}
              size={14}
              tintColor={COLORS.text}
            />
            <Text style={styles.editPillText}>Edit Profile</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {isLoading ? (
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            gap: SPACING.sm,
          }}
        >
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.detailLabel}>Loading pet profile...</Text>
        </View>
      ) : loadError ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: SPACING.lg }}>
          <View style={[styles.aboutCard, { padding: 24, alignItems: 'center', gap: 10 }]}>
            <Text style={[styles.sectionHeading, { color: COLORS.error, marginBottom: 0 }]}>
              Could not load pet
            </Text>
            <Text style={[styles.detailLabel, { textAlign: 'center' }]}>
              {loadError}
            </Text>
            <TouchableOpacity
              activeOpacity={0.82}
              style={[formStyles.saveButton, { width: '100%', marginTop: 8 }]}
              onPress={loadPet}
            >
              <Text style={formStyles.saveButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : !pet ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: SPACING.lg }}>
          <View style={[styles.aboutCard, { padding: 24, alignItems: 'center', gap: 10 }]}>
            <Text style={[styles.sectionHeading, { marginBottom: 0 }]}>
              Pet not found
            </Text>
            <Text style={[styles.detailLabel, { textAlign: 'center' }]}>
              This pet profile may have been deleted or is no longer available.
            </Text>
            <TouchableOpacity
              activeOpacity={0.82}
              style={[formStyles.saveButton, { width: '100%', marginTop: 8 }]}
              onPress={() => router.replace('/(tabs)/pets')}
            >
              <Text style={formStyles.saveButtonText}>Back to My Pets</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {successMessage ? (
            <View
              style={[
                styles.bannerCard,
                {
                  backgroundColor: COLORS.primaryLight,
                  borderColor: COLORS.success,
                },
              ]}
            >
              <Text
                style={{
                  color: COLORS.primary,
                  fontWeight: '600',
                  fontSize: 13.5,
                }}
              >
                {successMessage}
              </Text>
            </View>
          ) : null}

          {actionError ? (
            <View
              style={[
                styles.bannerCard,
                { backgroundColor: '#FDF1EF', borderColor: COLORS.error },
              ]}
            >
              <Text
                style={{
                  color: COLORS.error,
                  fontWeight: '600',
                  fontSize: 13.5,
                }}
              >
                {actionError}
              </Text>
            </View>
          ) : null}

          <PetPhoto
            photoPath={pet.photo_path}
            petName={pet.name}
            style={styles.heroPhotoWrap}
          />

          <Text style={styles.heroName}>{pet.name}</Text>
          <Text style={styles.heroMeta}>
            {pet.breed} · {formatPetAge(pet.date_of_birth, 'long')} ·{' '}
            {formatLabel(pet.gender)}
          </Text>

          {isEditing && form ? (
            <View style={formStyles.card}>
              <Text style={formStyles.sectionTitle}>Edit pet details</Text>

              <View style={formStyles.field}>
                <Text style={formStyles.label}>Pet name *</Text>
                <TextInput
                  style={formStyles.input}
                  value={form.name}
                  onChangeText={(name) => setForm({ ...form, name })}
                />
                {formErrors.name ? (
                  <Text style={formStyles.errorText}>{formErrors.name}</Text>
                ) : null}
              </View>

              <View style={formStyles.field}>
                <Text style={formStyles.label}>Animal type *</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {SPECIES_OPTIONS.map((option) => {
                    const active = form.animal_type === option;
                    return (
                      <TouchableOpacity
                        key={option}
                        activeOpacity={0.8}
                        onPress={() => setForm({ ...form, animal_type: option })}
                        style={[
                          formStyles.unitPill,
                          {
                            height: 38,
                            borderWidth: 1,
                            borderColor: active ? COLORS.primary : COLORS.border,
                            backgroundColor: active
                              ? COLORS.primary
                              : COLORS.inputBackground,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            formStyles.unitText,
                            active && formStyles.unitTextActive,
                          ]}
                        >
                          {formatLabel(option)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={formStyles.field}>
                <Text style={formStyles.label}>Breed *</Text>
                <TextInput
                  style={formStyles.input}
                  value={form.breed}
                  onChangeText={(breed) => setForm({ ...form, breed })}
                />
                {formErrors.breed ? (
                  <Text style={formStyles.errorText}>{formErrors.breed}</Text>
                ) : null}
              </View>

              <View style={formStyles.field}>
                <Text style={formStyles.label}>Date of birth (YYYY-MM-DD) *</Text>
                <TextInput
                  style={formStyles.input}
                  value={form.date_of_birth}
                  onChangeText={(date_of_birth) =>
                    setForm({ ...form, date_of_birth })
                  }
                  autoCapitalize="none"
                />
                {formErrors.date_of_birth ? (
                  <Text style={formStyles.errorText}>
                    {formErrors.date_of_birth}
                  </Text>
                ) : null}
              </View>

              <View style={formStyles.field}>
                <Text style={formStyles.label}>Gender *</Text>
                <View style={formStyles.toggleRow}>
                  {GENDER_OPTIONS.map((option) => {
                    const active = form.gender === option;
                    return (
                      <TouchableOpacity
                        key={option}
                        activeOpacity={0.8}
                        onPress={() => setForm({ ...form, gender: option })}
                        style={[
                          formStyles.toggleButton,
                          { height: 42 },
                          active && formStyles.toggleButtonActive,
                        ]}
                      >
                        <Text
                          style={[
                            formStyles.toggleText,
                            { fontSize: 13 },
                            active && formStyles.toggleTextActive,
                          ]}
                        >
                          {formatLabel(option)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={formStyles.field}>
                <Text style={formStyles.label}>Current weight *</Text>
                <View style={formStyles.weightRow}>
                  <TextInput
                    style={[formStyles.input, formStyles.weightInput]}
                    value={form.current_weight}
                    onChangeText={(current_weight) =>
                      setForm({ ...form, current_weight })
                    }
                    keyboardType="decimal-pad"
                  />
                  <View style={formStyles.unitToggleWrap}>
                    {WEIGHT_UNIT_OPTIONS.map((unit) => {
                      const active = form.weight_unit === unit;
                      return (
                        <TouchableOpacity
                          key={unit}
                          activeOpacity={0.8}
                          onPress={() => setForm({ ...form, weight_unit: unit })}
                          style={[
                            formStyles.unitPill,
                            active && formStyles.unitPillActive,
                          ]}
                        >
                          <Text
                            style={[
                              formStyles.unitText,
                              active && formStyles.unitTextActive,
                            ]}
                          >
                            {unit === 'lb' ? 'lbs' : 'kg'}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
                {formErrors.current_weight ? (
                  <Text style={formStyles.errorText}>
                    {formErrors.current_weight}
                  </Text>
                ) : null}
              </View>

              <View style={formStyles.field}>
                <Text style={formStyles.label}>Color</Text>
                <TextInput
                  style={formStyles.input}
                  placeholder="Optional"
                  placeholderTextColor={COLORS.placeholder}
                  value={form.color}
                  onChangeText={(color) => setForm({ ...form, color })}
                />
              </View>

              <View style={formStyles.field}>
                <Text style={formStyles.label}>Microchip number</Text>
                <TextInput
                  style={formStyles.input}
                  placeholder="Optional"
                  placeholderTextColor={COLORS.placeholder}
                  value={form.microchip_number}
                  onChangeText={(microchip_number) =>
                    setForm({ ...form, microchip_number })
                  }
                />
              </View>

              <View style={formStyles.field}>
                <Text style={formStyles.label}>Adoption date (YYYY-MM-DD)</Text>
                <TextInput
                  style={formStyles.input}
                  placeholder="Optional"
                  placeholderTextColor={COLORS.placeholder}
                  value={form.adoption_date}
                  onChangeText={(adoption_date) =>
                    setForm({ ...form, adoption_date })
                  }
                  autoCapitalize="none"
                />
                {formErrors.adoption_date ? (
                  <Text style={formStyles.errorText}>
                    {formErrors.adoption_date}
                  </Text>
                ) : null}
              </View>

              <View style={formStyles.field}>
                <Text style={formStyles.label}>Identification details</Text>
                <TextInput
                  style={formStyles.input}
                  placeholder="Optional"
                  placeholderTextColor={COLORS.placeholder}
                  value={form.identification_details}
                  onChangeText={(identification_details) =>
                    setForm({ ...form, identification_details })
                  }
                />
              </View>

              <TouchableOpacity
                activeOpacity={0.82}
                disabled={isSaving || isDeleting}
                onPress={handleSave}
                style={[
                  formStyles.saveButton,
                  (isSaving || isDeleting) && formStyles.saveButtonDisabled,
                ]}
              >
                {isSaving ? (
                  <ActivityIndicator color={COLORS.surface} />
                ) : (
                  <Text style={formStyles.saveButtonText}>Save changes</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.75}
                disabled={isSaving}
                onPress={handleBack}
                style={[styles.editPill, { justifyContent: 'center', height: 48, borderRadius: 14 }]}
              >
                <Text style={[styles.editPillText, { fontSize: 15 }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <Text style={styles.sectionHeading}>About {pet.name}</Text>

              <View style={styles.aboutCard}>
                <DetailRow
                  label="Date of birth"
                  value={formatLongDate(pet.date_of_birth)}
                />
                <DetailRow label="Gender" value={formatLabel(pet.gender)} />
                <DetailRow label="Breed" value={pet.breed} />
                <DetailRow
                  label="Current weight"
                  value={`${pet.current_weight} ${pet.weight_unit}`}
                />
                <DetailRow label="Color" value={pet.color} />
                <DetailRow
                  label="Microchip number"
                  value={pet.microchip_number}
                />
                <DetailRow
                  label="Adoption date"
                  value={
                    pet.adoption_date ? formatLongDate(pet.adoption_date) : null
                  }
                />
                <DetailRow
                  label="Identification details"
                  value={pet.identification_details}
                  isLast
                />
              </View>

              <Text style={styles.sectionHeading}>{pet.name}&apos;s Care</Text>

              <View style={styles.careGrid}>
                <TouchableOpacity
                  activeOpacity={0.82}
                  style={styles.careTile}
                  onPress={() =>
                    router.push({
                      pathname: '/(tabs)/Vaccination',
                      params: { petId: pet.id },
                    })
                  }
                >
                  <View
                    style={[styles.careIconBox, { backgroundColor: '#F8ECD0' }]}
                  >
                    <SymbolView
                      name={{
                        ios: 'syringe',
                        android: 'vaccines',
                        web: 'vaccines',
                      }}
                      size={20}
                      tintColor="#8C6218"
                    />
                  </View>
                  <Text style={styles.careTileTitle}>Vaccinations</Text>
                  <Text style={styles.careTileSubtitle} numberOfLines={2}>
                    {careSummary.vaccination}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.82}
                  style={styles.careTile}
                  onPress={() => router.push('/(tabs)/care')}
                >
                  <View
                    style={[styles.careIconBox, { backgroundColor: '#F7DFD6' }]}
                  >
                    <SymbolView
                      name={{
                        ios: 'pills',
                        android: 'medication',
                        web: 'medication',
                      }}
                      size={20}
                      tintColor="#9C4D34"
                    />
                  </View>
                  <Text style={styles.careTileTitle}>Medications</Text>
                  <Text style={styles.careTileSubtitle} numberOfLines={2}>
                    {careSummary.medication}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.82}
                  style={styles.careTile}
                  onPress={() => router.push('/(tabs)/care')}
                >
                  <View
                    style={[
                      styles.careIconBox,
                      { backgroundColor: COLORS.primaryLight },
                    ]}
                  >
                    <SymbolView
                      name={{
                        ios: 'scalemass',
                        android: 'monitor_weight',
                        web: 'monitor_weight',
                      }}
                      size={20}
                      tintColor={COLORS.primary}
                    />
                  </View>
                  <Text style={styles.careTileTitle}>Weight tracking</Text>
                  <Text style={styles.careTileSubtitle} numberOfLines={2}>
                    {pet.current_weight} {pet.weight_unit}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.82}
                  style={styles.careTile}
                  onPress={() => router.push('/(tabs)/care')}
                >
                  <View
                    style={[
                      styles.careIconBox,
                      { backgroundColor: COLORS.primaryLight },
                    ]}
                  >
                    <SymbolView
                      name={{
                        ios: 'fork.knife',
                        android: 'restaurant',
                        web: 'restaurant',
                      }}
                      size={20}
                      tintColor={COLORS.primary}
                    />
                  </View>
                  <Text style={styles.careTileTitle}>Food & Feeding</Text>
                  <Text style={styles.careTileSubtitle} numberOfLines={2}>
                    {careSummary.feeding}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.82}
                  style={styles.careTile}
                  onPress={() => router.push('/(tabs)/care')}
                >
                  <View
                    style={[styles.careIconBox, { backgroundColor: '#EFE9DD' }]}
                  >
                    <SymbolView
                      name={{
                        ios: 'scissors',
                        android: 'content_cut',
                        web: 'content_cut',
                      }}
                      size={20}
                      tintColor={COLORS.text}
                    />
                  </View>
                  <Text style={styles.careTileTitle}>Grooming</Text>
                  <Text style={styles.careTileSubtitle} numberOfLines={2}>
                    {careSummary.grooming}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.82}
                  style={styles.careTile}
                  onPress={() => router.push('/(tabs)/calendar')}
                >
                  <View
                    style={[styles.careIconBox, { backgroundColor: '#EFE9DD' }]}
                  >
                    <SymbolView
                      name={{
                        ios: 'stethoscope',
                        android: 'stethoscope',
                        web: 'stethoscope',
                      }}
                      size={20}
                      tintColor={COLORS.text}
                    />
                  </View>
                  <Text style={styles.careTileTitle}>
                    Veterinary appointments
                  </Text>
                  <Text style={styles.careTileSubtitle} numberOfLines={2}>
                    {careSummary.appointment}
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                activeOpacity={0.82}
                style={styles.emergencyCard}
                onPress={() =>
                  Alert.alert(
                    'Emergency information',
                    careSummary.emergency
                  )
                }
              >
                <View
                  style={[styles.careIconBox, { backgroundColor: '#F7DFD6' }]}
                >
                  <SymbolView
                    name={{
                      ios: 'phone.badge.plus',
                      android: 'contact_emergency',
                      web: 'contact_emergency',
                    }}
                    size={20}
                    tintColor={COLORS.error}
                  />
                </View>
                <View style={styles.emergencyBody}>
                  <Text style={styles.emergencyTitle}>
                    Emergency information
                  </Text>
                  <Text style={styles.emergencySub} numberOfLines={2}>
                    {careSummary.emergency}
                  </Text>
                </View>
                <SymbolView
                  name={{
                    ios: 'chevron.right',
                    android: 'chevron_right',
                    web: 'chevron_right',
                  }}
                  size={18}
                  tintColor={COLORS.textSecondary}
                />
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                disabled={isDeleting}
                style={[styles.deleteButton, isDeleting && { opacity: 0.6 }]}
                onPress={handleConfirmDelete}
              >
                {isDeleting ? (
                  <ActivityIndicator color={COLORS.error} />
                ) : (
                  <Text style={styles.deleteButtonText}>Delete Pet</Text>
                )}
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
