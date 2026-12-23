import { Pressable, Text, View } from 'react-native';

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

export default function VaccinationCard({
  vaccination,
  onPress,
  onDelete,
}: VaccinationCardProps) {
  const formattedDate = (date: string) => {
    const parsedDate = new Date(`${date}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Invalid date';
    }

    return parsedDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const getDueStatus = () => {
    if (!vaccination.next_due_date) {
      return {
        label: 'No next dose',
        color: COLORS.success,
      };
    }

    const dueDate = new Date(
      `${vaccination.next_due_date}T00:00:00`
    );

    if (Number.isNaN(dueDate.getTime())) {
      return {
        label: 'Invalid due date',
        color: COLORS.error,
      };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (dueDate < today) {
      return {
        label: 'Overdue',
        color: COLORS.error,
      };
    }

    if (dueDate.getTime() === today.getTime()) {
      return {
        label: 'Due today',
        color: COLORS.warning,
      };
    }

    return {
      label: 'Upcoming',
      color: COLORS.success,
    };
  };

  const status = getDueStatus();

  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole="button"
      >
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.vaccineName}>
              {vaccination.vaccine_name}
            </Text>

            {vaccination.category ? (
              <Text style={styles.category}>
                {vaccination.category}
              </Text>
            ) : null}
          </View>

          <View
            style={[
              styles.statusBadge,
              { backgroundColor: `${status.color}18` },
            ]}
          >
            <Text style={[styles.statusText, { color: status.color }]}>
              {status.label}
            </Text>
          </View>
        </View>

        <Text style={styles.completed}>
          ✓ Dose recorded
        </Text>

        <Text style={styles.date}>
          Given on: {formattedDate(vaccination.vaccination_date)}
        </Text>

        {vaccination.next_due_date ? (
          <Text style={styles.dueDate}>
            Next due: {formattedDate(vaccination.next_due_date)}
          </Text>
        ) : null}

        {vaccination.clinic_name ? (
          <Text style={styles.detail}>
            Clinic: {vaccination.clinic_name}
          </Text>
        ) : null}
      </Pressable>

      <Pressable
        onPress={onDelete}
        disabled={!onDelete}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${vaccination.vaccine_name} vaccination`}
        style={{ marginTop: 12, alignSelf: 'flex-end' }}
      >
        <Text style={{ color: COLORS.error, fontWeight: '600' }}>
          Delete
        </Text>
      </Pressable>
    </View>
  );
}
