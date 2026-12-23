import { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  COLORS,
  VACCINATION_FORM_STYLES as styles,
} from '@/constants/theme';
import type {
  CreateVaccinationInput,
  Vaccination,
} from '@/types/vaccination';
import { validateVaccination } from '@/utils/validation';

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
    }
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
      Alert.alert(
        'Check your details',
        Object.values(validation.errors).join('\n')
      );
      return;
    }

    try {
      setLoading(true);
      await onSubmit(formData);
    } catch (error) {
      Alert.alert(
        'Unable to save',
        error instanceof Error ? error.message : 'Please try again.'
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
      keyboardType?: 'default' | 'numeric';
    }
  ) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          options?.multiline && styles.multiline,
        ]}
        value={value}
        onChangeText={setter}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textSecondary}
        multiline={options?.multiline}
        keyboardType={options?.keyboardType ?? 'default'}
      />
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.heading}>
        {initialData ? 'Edit Vaccination' : 'Add Vaccination'}
      </Text>

      {renderInput(
        'Vaccine Name *',
        vaccineName,
        setVaccineName,
        'e.g. Rabies'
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
        'YYYY-MM-DD'
      )}

      {renderInput(
        'Next Due Date',
        nextDueDate,
        setNextDueDate,
        'YYYY-MM-DD'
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
        'Enter vaccine batch number'
      )}

      {renderInput(
        'Notes',
        notes,
        setNotes,
        'Additional information',
        { multiline: true }
      )}

      <View style={styles.actions}>
        <Text
          onPress={onCancel}
          style={styles.cancelButton}
        >
          Cancel
        </Text>

        <Text
          onPress={loading ? undefined : handleSubmit}
          style={[
            styles.submitButton,
            loading && styles.disabledButton,
          ]}
        >
          {loading
            ? 'Saving...'
            : initialData
              ? 'Update Vaccination'
              : 'Save Vaccination'}
        </Text>
      </View>
    </ScrollView>
  );
}
