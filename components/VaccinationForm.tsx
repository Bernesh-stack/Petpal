import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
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

import {
  COLORS,
  VACCINATION_FORM_STYLES as styles,
} from '@/constants/theme';
import type {
  CreateVaccinationInput,
  Vaccination,
} from '@/types/vaccination';
import { getErrorMessage } from '@/utils/petDisplay';
import {
  type VaccinationFormErrors,
  validateVaccination,
} from '@/utils/validation';

interface VaccinationFormProps {
  petId: string;
  initialData?: Vaccination;
  onSubmit: (data: CreateVaccinationInput) => Promise<void>;
  onCancel: () => void;
}

export default function VaccinationForm({
  petId,
  initialData,
  onSubmit,
  onCancel,
}: VaccinationFormProps) {
  const [vaccineName, setVaccineName] = useState('');
  const [category, setCategory] = useState('');
  const [vaccinationDate, setVaccinationDate] = useState('');
  const [nextDueDate, setNextDueDate] = useState('');
  const [clinicName, setClinicName] = useState('');
  const [veterinarianName, setVeterinarianName] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<VaccinationFormErrors>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialData) {
      setVaccineName(initialData.vaccine_name);
      setCategory(initialData.category ?? '');
      setVaccinationDate(initialData.vaccination_date);
      setNextDueDate(initialData.next_due_date ?? '');
      setClinicName(initialData.clinic_name ?? '');
      setVeterinarianName(initialData.veterinarian_name ?? '');
      setBatchNumber(initialData.batch_number ?? '');
      setNotes(initialData.notes ?? '');
    } else {
      setVaccineName('');
      setCategory('');
      setVaccinationDate('');
      setNextDueDate('');
      setClinicName('');
      setVeterinarianName('');
      setBatchNumber('');
      setNotes('');
    }
    setErrors({});
  }, [initialData]);

  const handleSubmit = async () => {
    const formData: CreateVaccinationInput = {
      pet_id: petId,
      vaccine_name: vaccineName.trim(),
      category: category.trim() || null,
      vaccination_date: vaccinationDate.trim(),
      next_due_date: nextDueDate.trim() || null,
      clinic_name: clinicName.trim() || null,
      veterinarian_name: veterinarianName.trim() || null,
      batch_number: batchNumber.trim() || null,
      notes: notes.trim() || null,
    };

    const validation = validateVaccination(formData);

    if (!validation.isValid) {
      setErrors(validation.errors);
      Alert.alert(
        'Check your details',
        Object.values(validation.errors).join('\n')
      );
      return;
    }

    setErrors({});

    try {
      setLoading(true);
      await onSubmit(formData);
    } catch (error) {
      Alert.alert(
        'Unable to save',
        getErrorMessage(error, 'Please try again.')
      );
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (
    label: string,
    value: string,
    setter: (value: string) => void,
    placeholder: string,
    options?: {
      multiline?: boolean;
      error?: string;
      autoCapitalize?: 'none' | 'sentences' | 'words';
    }
  ) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, options?.multiline && styles.multiline]}
        value={value}
        onChangeText={setter}
        placeholder={placeholder}
        placeholderTextColor={COLORS.placeholder}
        multiline={options?.multiline}
        autoCapitalize={options?.autoCapitalize ?? 'sentences'}
      />
      {options?.error ? (
        <Text style={styles.errorText}>{options.error}</Text>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Cancel"
          activeOpacity={0.75}
          style={styles.backButton}
          onPress={onCancel}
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
        <Text style={styles.topBarLabel}>
          {initialData ? 'Edit record' : 'New record'}
        </Text>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.heading}>
            {initialData ? 'Edit Vaccination' : 'Add Vaccination'}
          </Text>
          <Text style={styles.subtitle}>
            Record administered vaccines and upcoming booster due dates.
          </Text>

          <View style={styles.card}>
            {renderInput(
              'Vaccine Name *',
              vaccineName,
              setVaccineName,
              'e.g. Rabies',
              { error: errors.vaccine_name }
            )}

            {renderInput(
              'Category',
              category,
              setCategory,
              'e.g. Core or Non-core'
            )}

            {renderInput(
              'Vaccination Date *',
              vaccinationDate,
              setVaccinationDate,
              'YYYY-MM-DD',
              { error: errors.vaccination_date, autoCapitalize: 'none' }
            )}

            {renderInput(
              'Next Due Date',
              nextDueDate,
              setNextDueDate,
              'YYYY-MM-DD (optional)',
              { error: errors.next_due_date, autoCapitalize: 'none' }
            )}

            {renderInput(
              'Clinic Name',
              clinicName,
              setClinicName,
              'Enter clinic name'
            )}

            {renderInput(
              'Veterinarian Name',
              veterinarianName,
              setVeterinarianName,
              'Enter veterinarian name'
            )}

            {renderInput(
              'Batch Number',
              batchNumber,
              setBatchNumber,
              'Enter vaccine batch number',
              { autoCapitalize: 'none' }
            )}

            {renderInput(
              'Notes',
              notes,
              setNotes,
              'Additional information',
              { multiline: true }
            )}
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.82}
              disabled={loading}
              onPress={handleSubmit}
              style={[
                styles.submitButton,
                loading && styles.disabledButton,
              ]}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.surface} />
              ) : (
                <Text style={styles.submitButtonText}>
                  {initialData ? 'Update Vaccination' : 'Save Vaccination'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.75}
              disabled={loading}
              onPress={onCancel}
              style={styles.cancelButton}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
