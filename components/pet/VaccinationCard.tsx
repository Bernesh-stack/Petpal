import { Text, TouchableOpacity, View } from 'react-native';

import {
  COLORS,
  VACCINATION_CARD_STYLES as styles,
} from '@/constants/theme';
import type { Vaccination } from '@/types/vaccination';

interface VaccinationCardProps {
  vaccination: Vaccination;
  onPress?: () => void;
  onDelete?: () => void;
}

function parseStrictYMD(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

function formatVaccinationDate(value: string): string {
  const parsed = parseStrictYMD(value);
  if (!parsed) return 'Invalid date';

  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getDueStatus(nextDueDate: string | null): {
  label: string;
  color: string;
  backgroundColor: string;
} {
  if (!nextDueDate) {
    return {
      label: 'No next dose',
      color: COLORS.success,
      backgroundColor: '#E5EDE7',
    };
  }

  const dueDate = parseStrictYMD(nextDueDate);
  if (!dueDate) {
    return {
      label: 'Invalid due date',
      color: COLORS.error,
      backgroundColor: '#FBEAE8',
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (dueDate.getTime() < today.getTime()) {
    return {
      label: 'Overdue',
      color: COLORS.error,
      backgroundColor: '#FBEAE8',
    };
  }

  if (dueDate.getTime() === today.getTime()) {
    return {
      label: 'Due today',
      color: '#8C6218',
      backgroundColor: '#F8ECD0',
    };
  }

  return {
    label: 'Upcoming',
    color: COLORS.primary,
    backgroundColor: '#E5EDE7',
  };
}

export default function VaccinationCard({
  vaccination,
  onPress,
  onDelete,
}: VaccinationCardProps) {
  const status = getDueStatus(vaccination.next_due_date);

  return (
    <View style={styles.card}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole="button"
      >
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.vaccineName}>{vaccination.vaccine_name}</Text>

            {vaccination.category ? (
              <Text style={styles.category}>{vaccination.category}</Text>
            ) : null}
          </View>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: status.backgroundColor },
            ]}
          >
            <Text style={[styles.statusText, { color: status.color }]}>
              {status.label}
            </Text>
          </View>
        </View>

        <Text style={styles.completed}>✓ Dose recorded</Text>

        <View style={styles.divider} />

        <Text style={styles.date}>
          Given on: {formatVaccinationDate(vaccination.vaccination_date)}
        </Text>

        {vaccination.next_due_date ? (
          <Text style={[styles.dueDate, { color: status.color }]}>
            Next due: {formatVaccinationDate(vaccination.next_due_date)}
          </Text>
        ) : null}

        {vaccination.clinic_name ? (
          <Text style={styles.detail}>Clinic: {vaccination.clinic_name}</Text>
        ) : null}

        {vaccination.veterinarian_name ? (
          <Text style={styles.detail}>
            Veterinarian: {vaccination.veterinarian_name}
          </Text>
        ) : null}

        {vaccination.batch_number ? (
          <Text style={styles.detail}>Batch: {vaccination.batch_number}</Text>
        ) : null}

        {vaccination.notes ? (
          <Text style={styles.detail}>Notes: {vaccination.notes}</Text>
        ) : null}
      </TouchableOpacity>

      {onPress || onDelete ? (
        <View style={styles.footerRow}>
          {onPress ? (
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${vaccination.vaccine_name} vaccination`}
            >
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          ) : null}

          {onDelete ? (
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={onDelete}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${vaccination.vaccine_name} vaccination`}
            >
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
