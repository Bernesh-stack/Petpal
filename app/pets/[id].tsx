import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { Input } from '@/components/ui/Input';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { deletePet, getPetById, updatePet } from '@/services/pet.service';
import type {
  Pet,
  PetGender,
  PetSpecies,
  UpdatePetInput,
  WeightUnit,
} from '@/types/pet';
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

function formatLabel(value: string): string {
  if (!value) return '—';
  return value.charAt(0).toUpperCase() + value.slice(1);
}

interface DetailRowProps {
  label: string;
  value: string | null | undefined;
}

function DetailRow({ label, value }: DetailRowProps) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingVertical: SPACING.sm,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        gap: SPACING.md,
      }}
    >
      <AppText variant="body" color={COLORS.textSecondary} style={{ fontSize: 14 }}>
        {label}
      </AppText>
      <AppText
        variant="body"
        color={COLORS.text}
        style={{ fontSize: 14, fontWeight: '600', flex: 1, textAlign: 'right' }}
      >
        {value && value.trim().length > 0 ? value : 'Not specified'}
      </AppText>
    </View>
  );
}

interface OptionSelectorProps<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (next: T) => void;
  error?: string;
}

function OptionSelector<T extends string>({
  label,
  options,
  value,
  onChange,
  error,
}: OptionSelectorProps<T>) {
  return (
    <View style={{ gap: 6 }}>
      <AppText variant="caption" color={COLORS.text} style={{ fontWeight: '600' }}>
        {label}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm }}>
        {options.map((option) => {
          const isSelected = option === value;
          return (
            <Pressable
              key={option}
              onPress={() => onChange(option)}
              style={{
                paddingHorizontal: SPACING.md,
                paddingVertical: SPACING.sm,
                borderRadius: RADIUS.full,
                borderWidth: 1,
                borderColor: isSelected ? COLORS.primary : COLORS.border,
                backgroundColor: isSelected ? COLORS.primary : COLORS.surface,
              }}
            >
              <AppText
                variant="caption"
                color={isSelected ? '#FFFFFF' : COLORS.text}
                style={{ fontWeight: '600' }}
              >
                {formatLabel(option)}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <AppText variant="caption" color={COLORS.error}>
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

export default function PetDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const petId = Array.isArray(id) ? id[0] : id;

  const isMountedRef = useRef(true);

  const [pet, setPet] = useState<Pet | null>(null);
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
      if (fetched) {
        setForm(petToFormState(fetched));
      }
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
    loadPet();

    return () => {
      isMountedRef.current = false;
    };
  }, [loadPet]);

  const handleStartEdit = () => {
    if (!pet) return;
    setForm(petToFormState(pet));
    setFormErrors({});
    setActionError(null);
    setSuccessMessage(null);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    if (pet) {
      setForm(petToFormState(pet));
    }
    setFormErrors({});
    setActionError(null);
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (!pet || !form) return;

    const trimmedWeight = form.current_weight.trim();
    const parsedWeight = trimmedWeight === '' ? Number.NaN : Number(trimmedWeight);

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
    <ScreenWrapper padding={0}>
      <Stack.Screen
        options={{
          title: pet?.name ?? 'Pet Profile',
          headerStyle: { backgroundColor: COLORS.background },
          headerTintColor: COLORS.text,
          headerShadowVisible: false,
        }}
      />

      {isLoading ? (
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            gap: SPACING.sm,
            padding: SPACING.md,
          }}
        >
          <ActivityIndicator size="large" color={COLORS.primary} />
          <AppText variant="body" color={COLORS.textSecondary}>
            Loading pet profile...
          </AppText>
        </View>
      ) : loadError ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: SPACING.md }}>
          <AppCard
            style={{
              alignItems: 'center',
              paddingVertical: SPACING.xl,
              paddingHorizontal: SPACING.lg,
            }}
          >
            <AppText
              variant="title"
              color={COLORS.error}
              style={{ fontWeight: '700', textAlign: 'center' }}
            >
              Could not load pet
            </AppText>
            <AppText
              variant="body"
              color={COLORS.textSecondary}
              style={{
                marginTop: SPACING.xs,
                marginBottom: SPACING.lg,
                textAlign: 'center',
              }}
            >
              {loadError}
            </AppText>
            <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
              <AppButton title="Retry" onPress={loadPet} />
              <AppButton
                title="Back"
                variant="outline"
                onPress={() => router.back()}
              />
            </View>
          </AppCard>
        </View>
      ) : !pet ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: SPACING.md }}>
          <AppCard
            style={{
              alignItems: 'center',
              paddingVertical: SPACING.xl,
              paddingHorizontal: SPACING.lg,
            }}
          >
            <AppText
              variant="title"
              color={COLORS.text}
              style={{ fontWeight: '700', textAlign: 'center' }}
            >
              Pet not found
            </AppText>
            <AppText
              variant="body"
              color={COLORS.textSecondary}
              style={{
                marginTop: SPACING.xs,
                marginBottom: SPACING.lg,
                textAlign: 'center',
              }}
            >
              This pet profile may have been deleted or is no longer available.
            </AppText>
            <AppButton
              title="Back to My Pets"
              onPress={() => router.replace('/(tabs)/pets')}
            />
          </AppCard>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{
            padding: SPACING.md,
            paddingBottom: SPACING.xxl,
            gap: SPACING.md,
          }}
          showsVerticalScrollIndicator={false}
        >
          {successMessage ? (
            <AppCard
              style={{
                backgroundColor: COLORS.primaryLight,
                borderColor: COLORS.success,
              }}
            >
              <AppText
                variant="body"
                color={COLORS.primary}
                style={{ fontWeight: '600', fontSize: 14 }}
              >
                {successMessage}
              </AppText>
            </AppCard>
          ) : null}

          {actionError ? (
            <AppCard style={{ borderColor: COLORS.error }}>
              <AppText
                variant="body"
                color={COLORS.error}
                style={{ fontWeight: '600', fontSize: 14 }}
              >
                {actionError}
              </AppText>
            </AppCard>
          ) : null}

          <AppCard style={{ alignItems: 'center', paddingVertical: SPACING.lg }}>
            {pet.photo_path ? (
              <Image
                source={{ uri: pet.photo_path }}
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: RADIUS.lg,
                  backgroundColor: COLORS.primaryLight,
                }}
                resizeMode="cover"
              />
            ) : (
              <View
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: RADIUS.lg,
                  backgroundColor: COLORS.primaryLight,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: COLORS.border,
                }}
              >
                <AppText
                  variant="heading"
                  color={COLORS.primary}
                  style={{ fontWeight: '700' }}
                >
                  {pet.name.charAt(0).toUpperCase()}
                </AppText>
              </View>
            )}

            <AppText
              variant="heading"
              color={COLORS.text}
              style={{ marginTop: SPACING.md }}
            >
              {pet.name}
            </AppText>

            <AppText
              variant="body"
              color={COLORS.textSecondary}
              style={{ marginTop: 2 }}
            >
              {formatLabel(pet.animal_type)} • {pet.breed}
            </AppText>
          </AppCard>

          {isEditing && form ? (
            <AppCard style={{ gap: SPACING.md }}>
              <AppText
                variant="title"
                color={COLORS.text}
                style={{ fontWeight: '700' }}
              >
                Edit Pet Details
              </AppText>

              <Input
                label="Name *"
                value={form.name}
                onChangeText={(name) => setForm({ ...form, name })}
                error={formErrors.name}
                placeholder="e.g. Milo"
              />

              <OptionSelector
                label="Animal Type *"
                options={SPECIES_OPTIONS}
                value={form.animal_type}
                onChange={(animal_type) => setForm({ ...form, animal_type })}
                error={formErrors.animal_type}
              />

              <Input
                label="Breed *"
                value={form.breed}
                onChangeText={(breed) => setForm({ ...form, breed })}
                error={formErrors.breed}
                placeholder="e.g. Golden Retriever"
              />

              <Input
                label="Date of Birth (YYYY-MM-DD) *"
                value={form.date_of_birth}
                onChangeText={(date_of_birth) =>
                  setForm({ ...form, date_of_birth })
                }
                error={formErrors.date_of_birth}
                placeholder="YYYY-MM-DD"
                autoCapitalize="none"
              />

              <OptionSelector
                label="Gender *"
                options={GENDER_OPTIONS}
                value={form.gender}
                onChange={(gender) => setForm({ ...form, gender })}
                error={formErrors.gender}
              />

              <Input
                label="Current Weight *"
                value={form.current_weight}
                onChangeText={(current_weight) =>
                  setForm({ ...form, current_weight })
                }
                error={formErrors.current_weight}
                keyboardType="decimal-pad"
                placeholder="e.g. 12.5"
              />

              <OptionSelector
                label="Weight Unit *"
                options={WEIGHT_UNIT_OPTIONS}
                value={form.weight_unit}
                onChange={(weight_unit) => setForm({ ...form, weight_unit })}
                error={formErrors.weight_unit}
              />

              <Input
                label="Color"
                value={form.color}
                onChangeText={(color) => setForm({ ...form, color })}
                placeholder="Optional"
              />

              <Input
                label="Microchip Number"
                value={form.microchip_number}
                onChangeText={(microchip_number) =>
                  setForm({ ...form, microchip_number })
                }
                placeholder="Optional"
              />

              <Input
                label="Adoption Date (YYYY-MM-DD)"
                value={form.adoption_date}
                onChangeText={(adoption_date) =>
                  setForm({ ...form, adoption_date })
                }
                error={formErrors.adoption_date}
                placeholder="YYYY-MM-DD (optional)"
                autoCapitalize="none"
              />

              <Input
                label="Identification Details"
                value={form.identification_details}
                onChangeText={(identification_details) =>
                  setForm({ ...form, identification_details })
                }
                placeholder="Optional markings or notes"
                multiline
                numberOfLines={3}
                style={{ minHeight: 80, textAlignVertical: 'top' }}
              />

              <View style={{ gap: SPACING.sm, marginTop: SPACING.xs }}>
                <AppButton
                  title="Save Changes"
                  onPress={handleSave}
                  loading={isSaving}
                  disabled={isSaving || isDeleting}
                />
                <AppButton
                  title="Cancel"
                  variant="outline"
                  onPress={handleCancelEdit}
                  disabled={isSaving}
                />
              </View>
            </AppCard>
          ) : (
            <>
              <AppCard>
                <AppText
                  variant="title"
                  color={COLORS.text}
                  style={{ fontWeight: '700', marginBottom: SPACING.sm }}
                >
                  Profile Details
                </AppText>

                <DetailRow
                  label="Animal Type"
                  value={formatLabel(pet.animal_type)}
                />
                <DetailRow label="Breed" value={pet.breed} />
                <DetailRow label="Date of Birth" value={pet.date_of_birth} />
                <DetailRow label="Gender" value={formatLabel(pet.gender)} />
                <DetailRow
                  label="Current Weight"
                  value={`${pet.current_weight} ${pet.weight_unit}`}
                />
                <DetailRow label="Color" value={pet.color} />
                <DetailRow
                  label="Microchip Number"
                  value={pet.microchip_number}
                />
                <DetailRow label="Adoption Date" value={pet.adoption_date} />
                <DetailRow
                  label="Identification"
                  value={pet.identification_details}
                />
              </AppCard>


      <View style={{ gap: SPACING.sm }}>
        <AppButton
          title="Vaccination Records"
          variant="outline"
          onPress={() =>
            router.push({
              pathname: '/(tabs)/Vaccination',
              params: { petId: pet.id },
            })
          }
          disabled={isDeleting}
        />

        <AppButton
          title="Edit"
          onPress={handleStartEdit}
          disabled={isDeleting}
        />

        <AppButton
          title="Delete Pet"
          variant="outline"
          onPress={handleConfirmDelete}
          loading={isDeleting}
          disabled={isDeleting}
          style={{ borderColor: COLORS.error }}
        />
      </View>

            </>
          )}
        </ScrollView>
      )}
    </ScreenWrapper>
  );
}
