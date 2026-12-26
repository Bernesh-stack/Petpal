import { useFocusEffect, useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppBrandHeader } from '@/components/pet/AppBrandHeader';
import { PetPhoto } from '@/components/pet/PetPhoto';
import {
  COLORS,
  EMPTY_STATE_STYLES as emptyStyles,
  MY_PETS_STYLES as styles,
} from '@/constants/theme';
import { getPets } from '@/services/pet.service';
import type { Pet } from '@/types/pet';
import {
  formatLabel,
  formatPetAge,
  getErrorMessage,
} from '@/utils/petDisplay';

export default function PetsScreen() {
  const router = useRouter();
  const isMountedRef = useRef(true);

  const [pets, setPets] = useState<Pet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPets = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const data = await getPets();
      if (!isMountedRef.current) return;
      setPets(data);
    } catch (error) {
      if (!isMountedRef.current) return;
      setErrorMessage(
        getErrorMessage(error, 'Unable to load your pets right now.')
      );
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPets();
    }, [loadPets])
  );

  const openPetProfile = (petId: string) => {
    router.push({ pathname: '/pets/[id]', params: { id: petId } });
  };

  const handleAddPet = () => {
    router.push('/pets/new');
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <AppBrandHeader
          onPressNotifications={() =>
            Alert.alert('Reminders', 'Notifications will appear here.')
          }
        />

        <View style={styles.titleRow}>
          <Text style={styles.heading}>My Pets</Text>
          <View style={styles.countPill}>
            <Text style={styles.countPillText}>
              {pets.length} registered
            </Text>
          </View>
        </View>

        <Text style={styles.subtitle}>
          Every personality, one happy home.
        </Text>

        {isLoading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.stateText}>Loading your pets...</Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.stateCard}>
            <Text style={[styles.stateTitle, { color: COLORS.error }]}>
              Could not load pets
            </Text>
            <Text style={styles.stateText}>{errorMessage}</Text>
            <TouchableOpacity
              activeOpacity={0.82}
              style={[styles.addPetButton, { paddingHorizontal: 28, marginTop: 8 }]}
              onPress={loadPets}
            >
              <Text style={styles.addPetButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : pets.length === 0 ? (
          <>
            <View style={emptyStyles.heroCard}>
              <View style={emptyStyles.pawCircle}>
                <SymbolView
                  name={{ ios: 'pawprint.fill', android: 'pets', web: 'pets' }}
                  size={30}
                  tintColor={COLORS.primary}
                />
              </View>

              <Text style={emptyStyles.heroTitle}>No pets registered yet</Text>
              <Text style={emptyStyles.heroBody}>
                Create a profile for your dog or cat to keep their breed,
                weight, microchip details, and health records in one place.
              </Text>

              <TouchableOpacity
                activeOpacity={0.82}
                style={emptyStyles.primaryButton}
                onPress={handleAddPet}
              >
                <SymbolView
                  name={{ ios: 'plus', android: 'add', web: 'add' }}
                  size={18}
                  tintColor={COLORS.surface}
                />
                <Text style={emptyStyles.primaryButtonText}>
                  Add your first pet
                </Text>
              </TouchableOpacity>
            </View>

            <View style={emptyStyles.sectionHeader}>
              <Text style={emptyStyles.sectionTitle}>
                What you can keep here
              </Text>
            </View>

            <View style={emptyStyles.featureListCard}>
              <View style={emptyStyles.featureRow}>
                <View
                  style={[
                    emptyStyles.iconBox,
                    { backgroundColor: COLORS.primaryLight },
                  ]}
                >
                  <SymbolView
                    name={{
                      ios: 'person.text.rectangle',
                      android: 'badge',
                      web: 'badge',
                    }}
                    size={20}
                    tintColor={COLORS.primary}
                  />
                </View>
                <View style={emptyStyles.infoBody}>
                  <Text style={emptyStyles.infoTitle}>
                    Basic details &amp; microchip
                  </Text>
                  <Text style={emptyStyles.infoText}>
                    Breed, birth date, collar tag, and adoption date.
                  </Text>
                </View>
              </View>

              <View style={emptyStyles.featureRow}>
                <View
                  style={[
                    emptyStyles.iconBox,
                    { backgroundColor: '#F7DFD6' },
                  ]}
                >
                  <SymbolView
                    name={{
                      ios: 'scalemass',
                      android: 'monitor_weight',
                      web: 'monitor_weight',
                    }}
                    size={20}
                    tintColor="#9C4D34"
                  />
                </View>
                <View style={emptyStyles.infoBody}>
                  <Text style={emptyStyles.infoTitle}>Weight &amp; growth</Text>
                  <Text style={emptyStyles.infoText}>
                    Current weight in kg or lbs as they grow.
                  </Text>
                </View>
              </View>

              <View
                style={[emptyStyles.featureRow, emptyStyles.featureRowLast]}
              >
                <View
                  style={[
                    emptyStyles.iconBox,
                    { backgroundColor: '#F8ECD0' },
                  ]}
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
                <View style={emptyStyles.infoBody}>
                  <Text style={emptyStyles.infoTitle}>
                    Vaccination history
                  </Text>
                  <Text style={emptyStyles.infoText}>
                    Clinic records and upcoming booster dates.
                  </Text>
                </View>
              </View>
            </View>
          </>
        ) : (
          <>
            {pets.map((pet, index) => {
              const isFeatured = index % 2 === 0;
              const ageLong = formatPetAge(pet.date_of_birth, 'long');
              const genderLabel = formatLabel(pet.gender);
              const weightLabel = `${pet.current_weight} ${pet.weight_unit}`;

              if (isFeatured) {
                return (
                  <View key={pet.id} style={styles.featuredBlock}>
                    <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() => openPetProfile(pet.id)}
                    >
                      <PetPhoto
                        photoPath={pet.photo_path}
                        petName={pet.name}
                        style={styles.featuredImageWrap}
                      />
                    </TouchableOpacity>

                    <View style={styles.featuredHeaderRow}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.petName} numberOfLines={1}>
                          {pet.name}
                        </Text>
                        <Text style={styles.petBreed} numberOfLines={1}>
                          {pet.breed}
                        </Text>
                      </View>

                      <TouchableOpacity
                        activeOpacity={0.8}
                        style={styles.openProfilePill}
                        onPress={() => openPetProfile(pet.id)}
                      >
                        <Text style={styles.openProfilePillText}>
                          Open profile
                        </Text>
                        <SymbolView
                          name={{
                            ios: 'arrow.right',
                            android: 'arrow_forward',
                            web: 'arrow_forward',
                          }}
                          size={15}
                          tintColor={COLORS.text}
                        />
                      </TouchableOpacity>
                    </View>

                    <View style={styles.divider} />

                    <View style={styles.statsRow}>
                      <View style={styles.statCol}>
                        <Text style={styles.statLabel}>Age</Text>
                        <Text style={styles.statValue}>{ageLong}</Text>
                      </View>
                      <View style={styles.statCol}>
                        <Text style={styles.statLabel}>Gender</Text>
                        <Text style={styles.statValue}>{genderLabel}</Text>
                      </View>
                      <View style={styles.statCol}>
                        <Text style={styles.statLabel}>Weight</Text>
                        <Text style={styles.statValue}>{weightLabel}</Text>
                      </View>
                    </View>
                  </View>
                );
              }

              return (
                <View key={pet.id} style={styles.splitBlock}>
                  <View style={styles.splitRow}>
                    <View style={styles.splitInfo}>
                      <View>
                        <Text style={styles.speciesEyebrow}>
                          {pet.animal_type.toUpperCase()}
                        </Text>
                        <Text style={styles.petName} numberOfLines={1}>
                          {pet.name}
                        </Text>
                        <Text style={styles.petBreed} numberOfLines={2}>
                          {pet.breed}
                        </Text>
                      </View>

                      <View style={styles.verticalStats}>
                        <View style={styles.verticalStatRow}>
                          <Text style={styles.statLabel}>Age</Text>
                          <Text style={styles.statValue}>{ageLong}</Text>
                        </View>
                        <View style={styles.verticalStatRow}>
                          <Text style={styles.statLabel}>Gender</Text>
                          <Text style={styles.statValue}>{genderLabel}</Text>
                        </View>
                        <View style={styles.verticalStatRow}>
                          <Text style={styles.statLabel}>Weight</Text>
                          <Text style={styles.statValue}>{weightLabel}</Text>
                        </View>
                      </View>
                    </View>

                    <TouchableOpacity
                      activeOpacity={0.9}
                      style={styles.splitImageWrap}
                      onPress={() => openPetProfile(pet.id)}
                    >
                      <PetPhoto
                        photoPath={pet.photo_path}
                        petName={pet.name}
                        style={{ flex: 1 }}
                      />
                    </TouchableOpacity>
                  </View>

                  <TouchableOpacity
                    activeOpacity={0.8}
                    style={styles.fullOpenButton}
                    onPress={() => openPetProfile(pet.id)}
                  >
                    <Text style={styles.openProfilePillText}>
                      Open {pet.name}&apos;s profile
                    </Text>
                    <SymbolView
                      name={{
                        ios: 'arrow.right',
                        android: 'arrow_forward',
                        web: 'arrow_forward',
                      }}
                      size={15}
                      tintColor={COLORS.text}
                    />
                  </TouchableOpacity>
                </View>
              );
            })}

            <Text style={styles.footerNote}>
              Track schedules, weights, and records for every dog or cat in your
              home.
            </Text>

            <TouchableOpacity
              activeOpacity={0.82}
              style={styles.addPetButton}
              onPress={handleAddPet}
            >
              <SymbolView
                name={{ ios: 'plus', android: 'add', web: 'add' }}
                size={18}
                tintColor={COLORS.surface}
              />
              <Text style={styles.addPetButtonText}>Add a pet</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
