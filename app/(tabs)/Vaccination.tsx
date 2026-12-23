
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import VaccinationForm from '@/components/VaccinationForm';
import VaccinationCard from '@/components/pet/VaccinationCard';
import {
  createVaccination,
  deleteVaccination,
  getVaccinations,
  updateVaccination,
} from '@/services/vaccination.service';
import type {
  CreateVaccinationInput,
  Vaccination,
} from '@/types/vaccination';
import { COLORS, VACCINATION_STYLES as styles } from '@/constants/theme';

export default function VaccinationsScreen() {
  const { petId } = useLocalSearchParams<{ petId: string }>();

  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingVaccination, setEditingVaccination] = useState<
    Vaccination | undefined
  >(undefined);

  const loadVaccinations = useCallback(async () => {
    if (!petId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const data = await getVaccinations(petId);
      setVaccinations(data);
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error
          ? error.message
          : 'Unable to load vaccination records.'
      );
    } finally {
      setLoading(false);
    }
  }, [petId]);

  useEffect(() => {
    loadVaccinations();
  }, [loadVaccinations]);

  const handleSaveVaccination = async (
    data: CreateVaccinationInput
  ) => {
    try {
      if (editingVaccination) {
        const { pet_id: _petId, ...updates } = data;

        await updateVaccination(editingVaccination.id, updates);
      } else {
        await createVaccination(data);
      }

      setShowForm(false);
      setEditingVaccination(undefined);

      await loadVaccinations();
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error
          ? error.message
          : 'Unable to save vaccination record.'
      );
    }
  };

  const handleDeleteVaccination = (vaccinationId: string) => {
    Alert.alert(
      'Delete Vaccination',
      'Are you sure you want to delete this vaccination record?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteVaccination(vaccinationId);

              await loadVaccinations();

              Alert.alert(
                'Success',
                'Vaccination record deleted successfully.'
              );
            } catch (error) {
              Alert.alert(
                'Error',
                error instanceof Error
                  ? error.message
                  : 'Unable to delete vaccination record.'
              );
            }
          },
        },
      ]
    );
  };

  // Display the form when the user wants to add or edit a record.
  if (showForm && petId) {
    return (
      <VaccinationForm
        petId={petId}
        initialData={editingVaccination}
        onSubmit={handleSaveVaccination}
        onCancel={() => {
          setShowForm(false);
          setEditingVaccination(undefined);
        }}
      />
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        Vaccination History
      </Text>

      <Text style={styles.subtitle}>
        Keep track of your pet&apos;s vaccination records.
      </Text>

      {/* Add Vaccination Button */}
      <Pressable
        style={styles.addButton}
        onPress={() => {
          setEditingVaccination(undefined);
          setShowForm(true);
        }}
      >
        <Text style={styles.addButtonText}>
          + Add Vaccination
        </Text>
      </Pressable>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />
      ) : (
        <FlatList
          data={vaccinations}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <VaccinationCard
              vaccination={item}
              onPress={() => {
                setEditingVaccination(item);
                setShowForm(true);
              }}
              onDelete={() => handleDeleteVaccination(item.id)}
            />
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No vaccination records found.
            </Text>
          }
          refreshing={loading}
          onRefresh={loadVaccinations}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}
