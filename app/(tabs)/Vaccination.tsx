import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import VaccinationForm from '@/components/VaccinationForm';
import VaccinationCard from '@/components/pet/VaccinationCard';
import { COLORS, VACCINATION_STYLES as styles } from '@/constants/theme';
import { getPets } from '@/services/pet.service';
import {
  createVaccination,
  deleteVaccination,
  getVaccinations,
  updateVaccination,
} from '@/services/vaccination.service';
import type { Pet } from '@/types/pet';
import type {
  CreateVaccinationInput,
  Vaccination,
} from '@/types/vaccination';
import { getErrorMessage } from '@/utils/petDisplay';

export default function VaccinationsScreen() {
  const router = useRouter();
  const { petId: paramPetId } = useLocalSearchParams<{
    petId?: string | string[];
  }>();
  const normalizedParamPetId = Array.isArray(paramPetId)
    ? paramPetId[0]
    : paramPetId;

  const isMountedRef = useRef(true);

  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<string | null>(
    normalizedParamPetId ?? null
  );
  const [vaccinations, setVaccinations] = useState<Vaccination[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingVaccination, setEditingVaccination] = useState<
    Vaccination | undefined
  >(undefined);

  useEffect(() => {
    if (normalizedParamPetId) {
      setSelectedPetId(normalizedParamPetId);
    }
  }, [normalizedParamPetId]);

  const activePet =
    pets.find((p) => p.id === selectedPetId) ?? pets[0] ?? null;

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const petList = await getPets();
      if (!isMountedRef.current) return;

      setPets(petList);

      const targetPetId =
        normalizedParamPetId &&
        petList.some((p) => p.id === normalizedParamPetId)
          ? normalizedParamPetId
          : selectedPetId && petList.some((p) => p.id === selectedPetId)
            ? selectedPetId
            : petList[0]?.id ?? null;

      setSelectedPetId(targetPetId);

      if (!targetPetId) {
        setVaccinations([]);
        return;
      }

      const records = await getVaccinations(targetPetId);
      if (!isMountedRef.current) return;
      setVaccinations(records);
    } catch (error) {
      if (!isMountedRef.current) return;
      setErrorMessage(
        getErrorMessage(error, 'Unable to load vaccination records.')
      );
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  }, [normalizedParamPetId, selectedPetId]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!showForm) {
        loadData();
      }
    }, [loadData, showForm])
  );

  const handleSelectPet = async (petId: string) => {
    setSelectedPetId(petId);
    setLoading(true);
    setErrorMessage(null);

    try {
      const records = await getVaccinations(petId);
      if (!isMountedRef.current) return;
      setVaccinations(records);
    } catch (error) {
      if (!isMountedRef.current) return;
      setErrorMessage(
        getErrorMessage(error, 'Unable to load vaccination records.')
      );
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
  };

  const handleSaveVaccination = async (data: CreateVaccinationInput) => {
    if (editingVaccination) {
      const { pet_id: _petId, ...updates } = data;
      const updated = await updateVaccination(editingVaccination.id, updates);
      if (!updated) {
        throw new Error('Vaccination record not found.');
      }
    } else {
      await createVaccination(data);
    }

    setShowForm(false);
    setEditingVaccination(undefined);
    await loadData();
  };

  const performDelete = async (vaccinationId: string) => {
    try {
      await deleteVaccination(vaccinationId);
      await loadData();
      if (Platform.OS !== 'web') {
        Alert.alert('Success', 'Vaccination record deleted successfully.');
      }
    } catch (error) {
      Alert.alert(
        'Error',
        getErrorMessage(error, 'Unable to delete vaccination record.')
      );
    }
  };

  const handleDeleteVaccination = (vaccinationId: string) => {
    const message = 'Are you sure you want to delete this vaccination record?';

    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(message)) {
        performDelete(vaccinationId);
      }
      return;
    }

    Alert.alert('Delete Vaccination', message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => performDelete(vaccinationId),
      },
    ]);
  };

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(tabs)/pets');
  };

  if (showForm && activePet) {
    return (
      <VaccinationForm
        petId={activePet.id}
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
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.container}>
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
              {activePet ? `${activePet.name}'s vaccines` : 'Vaccinations'}
            </Text>
          </View>

          <View style={styles.countPill}>
            <Text style={styles.countPillText}>
              {vaccinations.length}{' '}
              {vaccinations.length === 1 ? 'record' : 'records'}
            </Text>
          </View>
        </View>

        <Text style={styles.heading}>Vaccination History</Text>
        <Text style={styles.subtitle}>
          Keep track of your pet&apos;s vaccination records and upcoming doses.
        </Text>

        {pets.length > 1 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.pillsScroll}
            contentContainerStyle={styles.pillsContent}
          >
            {pets.map((pet) => {
              const isActive = pet.id === activePet?.id;
              return (
                <TouchableOpacity
                  key={pet.id}
                  activeOpacity={0.8}
                  onPress={() => handleSelectPet(pet.id)}
                  style={[styles.petPill, isActive && styles.petPillActive]}
                >
                  <Text
                    style={[
                      styles.petPillText,
                      isActive && styles.petPillTextActive,
                    ]}
                  >
                    {pet.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        ) : null}

        {activePet ? (
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.82}
            style={styles.addButton}
            onPress={() => {
              setEditingVaccination(undefined);
              setShowForm(true);
            }}
          >
            <SymbolView
              name={{ ios: 'plus', android: 'add', web: 'add' }}
              size={18}
              tintColor={COLORS.surface}
            />
            <Text style={styles.addButtonText}>Add Vaccination</Text>
          </TouchableOpacity>
        ) : null}

        {loading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.empty}>Loading vaccination records...</Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.stateCard}>
            <Text style={[styles.stateTitle, { color: COLORS.error }]}>
              Could not load vaccinations
            </Text>
            <Text style={styles.empty}>{errorMessage}</Text>
            <TouchableOpacity
              activeOpacity={0.82}
              style={[styles.addButton, { width: '100%', marginTop: 8, marginBottom: 0 }]}
              onPress={loadData}
            >
              <Text style={styles.addButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : !activePet ? (
          <View style={styles.stateCard}>
            <Text style={styles.stateTitle}>No pets registered yet</Text>
            <Text style={styles.empty}>
              Add a pet first to track their vaccination dates and booster
              reminders.
            </Text>
            <TouchableOpacity
              activeOpacity={0.82}
              style={[styles.addButton, { width: '100%', marginTop: 8, marginBottom: 0 }]}
              onPress={() => router.push('/pets/new')}
            >
              <Text style={styles.addButtonText}>+ Add your first pet</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={vaccinations}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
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
              <View style={styles.stateCard}>
                <Text style={styles.stateTitle}>No vaccinations yet</Text>
                <Text style={styles.empty}>
                  Tap Add Vaccination above to record {activePet.name}&apos;s
                  first vaccine.
                </Text>
              </View>
            }
            refreshing={loading}
            onRefresh={loadData}
            contentContainerStyle={styles.list}
          />
        )}
      </View>
    </SafeAreaView>
  );
}
