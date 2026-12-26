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
  HOME_DASHBOARD_STYLES as styles,
} from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { getPets } from '@/services/pet.service';
import { getVaccinations } from '@/services/vaccination.service';
import type { Pet } from '@/types/pet';
import type { Vaccination } from '@/types/vaccination';
import {
  formatPetAge,
  formatShortDate,
  getDisplayFirstName,
  getErrorMessage,
  getGreeting,
  getHeaderDateLabel,
  getVaccinationDueMeta,
} from '@/utils/petDisplay';
import { supabase } from '@/utils/supabase';

interface CareTaskPreview {
  id: string;
  time: string;
  title: string;
  subtitle: string;
  kind: 'feeding' | 'grooming' | 'medication';
}

const WEEK_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--:--';
  return date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

function getNextVaccination(records: Vaccination[]): Vaccination | null {
  const withDue = records.filter((item) => Boolean(item.next_due_date));
  if (withDue.length === 0) return records[0] ?? null;

  return [...withDue].sort((a, b) =>
    (a.next_due_date ?? '').localeCompare(b.next_due_date ?? '')
  )[0];
}

export default function HomeDashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const isMountedRef = useRef(true);

  const [profileName, setProfileName] = useState<string | null>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [selectedPetId, setSelectedPetId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [careTasks, setCareTasks] = useState<CareTaskPreview[]>([]);
  const [nextVaccination, setNextVaccination] = useState<Vaccination | null>(
    null
  );
  const [dueNotificationCount, setDueNotificationCount] = useState(0);

  const selectedPet =
    pets.find((item) => item.id === selectedPetId) ?? pets[0] ?? null;

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      if (user?.id) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('full_name')
          .eq('id', user.id)
          .maybeSingle();

        if (isMountedRef.current) {
          setProfileName(
            profile?.full_name ??
              (user.user_metadata?.full_name as string | undefined) ??
              null
          );
        }
      }

      const petList = await getPets();
      if (!isMountedRef.current) return;

      setPets(petList);
      setSelectedPetId((prev) =>
        prev && petList.some((p) => p.id === prev)
          ? prev
          : petList[0]?.id ?? null
      );
    } catch (error) {
      if (!isMountedRef.current) return;
      setErrorMessage(getErrorMessage(error, 'Unable to load dashboard.'));
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false);
      }
    }
  }, [user?.id, user?.user_metadata]);

  const loadSelectedPetDetails = useCallback(async (petId: string | null) => {
    if (!petId) {
      setCareTasks([]);
      setNextVaccination(null);
      setDueNotificationCount(0);
      return;
    }

    try {
      const [vaccinationsRes, careRes, medsRes] = await Promise.allSettled([
        getVaccinations(petId),
        supabase
          .from('care_schedules')
          .select('id, care_type, title, description, scheduled_at')
          .eq('pet_id', petId)
          .order('scheduled_at', { ascending: true })
          .limit(3),
        supabase
          .from('medications')
          .select('id, name, instructions, frequency, start_date')
          .eq('pet_id', petId)
          .order('start_date', { ascending: true })
          .limit(2),
      ]);

      if (!isMountedRef.current) return;

      if (vaccinationsRes.status === 'fulfilled') {
        const list = vaccinationsRes.value;
        setNextVaccination(getNextVaccination(list));
        const upcomingCount = list.filter((item) => {
          if (!item.next_due_date) return false;
          const meta = getVaccinationDueMeta(item.next_due_date);
          return meta.tone !== 'success';
        }).length;
        setDueNotificationCount(upcomingCount);
      } else {
        setNextVaccination(null);
        setDueNotificationCount(0);
      }

      const combined: CareTaskPreview[] = [];
      if (careRes.status === 'fulfilled' && !careRes.value.error) {
        for (const row of careRes.value.data ?? []) {
          combined.push({
            id: `care-${row.id}`,
            time: formatTime(row.scheduled_at),
            title: row.title,
            subtitle: `${row.care_type === 'grooming' ? 'Grooming' : 'Feeding'}${row.description ? ` · ${row.description}` : ''}`,
            kind: row.care_type === 'grooming' ? 'grooming' : 'feeding',
          });
        }
      }
      if (medsRes.status === 'fulfilled' && !medsRes.value.error) {
        for (const row of medsRes.value.data ?? []) {
          combined.push({
            id: `med-${row.id}`,
            time: 'Daily',
            title: row.name,
            subtitle: `Prescribed · ${row.instructions}`,
            kind: 'medication',
          });
        }
      }

      setCareTasks(combined.slice(0, 3));
    } catch {
      if (!isMountedRef.current) return;
      setCareTasks([]);
      setNextVaccination(null);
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
      loadDashboard();
    }, [loadDashboard])
  );

  useEffect(() => {
    loadSelectedPetDetails(selectedPet?.id ?? null);
  }, [selectedPet?.id, loadSelectedPetDetails]);

  const firstName = getDisplayFirstName(profileName, user?.email);
  const dueMeta = nextVaccination
    ? getVaccinationDueMeta(nextVaccination.next_due_date)
    : null;
  const dueBg =
    dueMeta?.tone === 'error'
      ? '#FBEAE8'
      : dueMeta?.tone === 'success'
        ? COLORS.primaryLight
        : '#F7EBD1';
  const dueTextColor =
    dueMeta?.tone === 'error'
      ? COLORS.error
      : dueMeta?.tone === 'success'
        ? COLORS.success
        : '#8C6218';

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <AppBrandHeader
          notificationCount={dueNotificationCount}
          onPressNotifications={() =>
            Alert.alert(
              'Reminders',
              dueNotificationCount > 0
                ? `You have ${dueNotificationCount} upcoming or overdue vaccination ${dueNotificationCount === 1 ? 'reminder' : 'reminders'}.`
                : 'You are all caught up on reminders.'
            )
          }
        />

        <Text style={styles.dateEyebrow}>{getHeaderDateLabel()}</Text>
        <Text style={styles.greeting}>
          {getGreeting()}, {firstName}
        </Text>

        {isLoading ? (
          <View style={styles.emptySectionCard}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.emptySectionText}>
              Loading your companions...
            </Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.emptySectionCard}>
            <Text style={styles.emptySectionTitle}>Could not load home</Text>
            <Text style={styles.emptySectionText}>{errorMessage}</Text>
            <TouchableOpacity
              activeOpacity={0.82}
              style={styles.primaryCta}
              onPress={loadDashboard}
            >
              <Text style={styles.primaryCtaText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : !selectedPet ? (
          <>
            <View style={emptyStyles.heroCard}>
              <View style={emptyStyles.pawCircle}>
                <SymbolView
                  name={{ ios: 'pawprint.fill', android: 'pets', web: 'pets' }}
                  size={30}
                  tintColor={COLORS.primary}
                />
              </View>

              <Text style={emptyStyles.heroTitle}>No pets added yet</Text>
              <Text style={emptyStyles.heroBody}>
                Add your first dog or cat to start tracking daily meals,
                medications, grooming, and vet visits.
              </Text>

              <TouchableOpacity
                activeOpacity={0.82}
                style={emptyStyles.primaryButton}
                onPress={() => router.push('/pets/new')}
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
              <Text style={emptyStyles.sectionTitle}>Today&apos;s Care</Text>
              <Text style={emptyStyles.sectionMeta}>0 tasks</Text>
            </View>

            <View style={emptyStyles.infoCard}>
              <View
                style={[emptyStyles.iconBox, { backgroundColor: '#ECEAE4' }]}
              >
                <SymbolView
                  name={{
                    ios: 'calendar',
                    android: 'calendar_today',
                    web: 'calendar_today',
                  }}
                  size={20}
                  tintColor={COLORS.text}
                />
              </View>
              <View style={emptyStyles.infoBody}>
                <Text style={emptyStyles.infoTitle}>Nothing scheduled yet</Text>
                <Text style={emptyStyles.infoText}>
                  Your daily feeding, grooming, and medication timeline will
                  appear here once you register a pet.
                </Text>
              </View>
            </View>

            <View style={emptyStyles.sectionHeader}>
              <Text style={emptyStyles.sectionTitle}>Health &amp; Vaccines</Text>
              <Text style={emptyStyles.sectionMeta}>0 records</Text>
            </View>

            <View style={emptyStyles.infoCard}>
              <View
                style={[emptyStyles.iconBox, { backgroundColor: '#F8ECD0' }]}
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
                  Stay ahead of vet visits
                </Text>
                <Text style={emptyStyles.infoText}>
                  Keep vaccination dates, clinic notes, and booster reminders
                  organized in one calm place.
                </Text>
              </View>
            </View>
          </>
        ) : (
          <>
            <View style={styles.switcherRow}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={styles.pillsScroll}
                contentContainerStyle={styles.pillsContent}
              >
                {pets.map((pet) => {
                  const isActive = pet.id === selectedPet.id;
                  return (
                    <TouchableOpacity
                      key={pet.id}
                      activeOpacity={0.8}
                      onPress={() => setSelectedPetId(pet.id)}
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

              <Text style={styles.petCountText}>
                {pets.length} {pets.length === 1 ? 'pet' : 'pets'}
              </Text>
            </View>

            <TouchableOpacity
              activeOpacity={0.88}
              style={styles.heroCard}
              onPress={() =>
                router.push({
                  pathname: '/pets/[id]',
                  params: { id: selectedPet.id },
                })
              }
            >
              <PetPhoto
                photoPath={selectedPet.photo_path}
                petName={selectedPet.name}
                style={styles.heroPhotoWrap}
              />

              <View style={styles.heroInfo}>
                <View>
                  <View style={styles.profileBadge}>
                    <Text style={styles.profileBadgeText}>Pet profile</Text>
                  </View>

                  <Text style={styles.heroName} numberOfLines={1}>
                    {selectedPet.name}
                  </Text>
                  <Text style={styles.heroBreed} numberOfLines={1}>
                    {selectedPet.breed}
                  </Text>
                </View>

                <View>
                  <View style={styles.heroDivider} />
                  <View style={styles.heroStatRow}>
                    <Text style={styles.heroStatLabel}>Age</Text>
                    <Text style={styles.heroStatValue}>
                      {formatPetAge(selectedPet.date_of_birth, 'short')}
                    </Text>
                  </View>
                  <View style={styles.heroStatRow}>
                    <Text style={styles.heroStatLabel}>Weight</Text>
                    <Text style={styles.heroStatValue}>
                      {selectedPet.current_weight} {selectedPet.weight_unit}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Today&apos;s Care</Text>
              <Text style={styles.sectionMeta}>
                {careTasks.length === 0
                  ? 'No tasks yet'
                  : `0 of ${careTasks.length} done`}
              </Text>
            </View>

            {careTasks.length === 0 ? (
              <View style={styles.emptySectionCard}>
                <Text style={styles.emptySectionTitle}>
                  No care schedules for {selectedPet.name}
                </Text>
                <Text style={styles.emptySectionText}>
                  Feeding, grooming, and medication routines will appear here
                  once added.
                </Text>
              </View>
            ) : (
              <View style={styles.careTimeline}>
                {careTasks.map((task, idx) => (
                  <View key={task.id} style={styles.careItemRow}>
                    <Text style={styles.careTime}>{task.time}</Text>
                    <View
                      style={[
                        styles.careStatusDot,
                        idx === 0 && styles.careStatusDotActive,
                      ]}
                    >
                      {idx === 0 ? (
                        <View style={styles.careStatusInnerDot} />
                      ) : null}
                    </View>
                    <View style={styles.careBody}>
                      <Text style={styles.careTitle} numberOfLines={1}>
                        {task.title}
                      </Text>
                      <Text style={styles.careSub} numberOfLines={1}>
                        {task.subtitle}
                      </Text>
                    </View>
                    <SymbolView
                      name={
                        task.kind === 'grooming'
                          ? {
                              ios: 'scissors',
                              android: 'content_cut',
                              web: 'content_cut',
                            }
                          : task.kind === 'medication'
                            ? {
                                ios: 'pills',
                                android: 'medication',
                                web: 'medication',
                              }
                            : {
                                ios: 'fork.knife',
                                android: 'restaurant',
                                web: 'restaurant',
                              }
                      }
                      size={18}
                      tintColor={
                        task.kind === 'grooming'
                          ? COLORS.secondary
                          : task.kind === 'medication'
                            ? COLORS.warning
                            : COLORS.primary
                      }
                    />
                  </View>
                ))}
              </View>
            )}

            <View style={styles.vaccineCard}>
              <View style={styles.vaccineIconBox}>
                <SymbolView
                  name={{
                    ios: 'syringe',
                    android: 'vaccines',
                    web: 'vaccines',
                  }}
                  size={22}
                  tintColor="#8C6218"
                />
              </View>

              <View style={styles.vaccineBody}>
                <Text style={styles.vaccineTitle} numberOfLines={1}>
                  {nextVaccination
                    ? nextVaccination.vaccine_name
                    : 'No vaccination records'}
                </Text>
                {dueMeta ? (
                  <View
                    style={[styles.vaccineBadge, { backgroundColor: dueBg }]}
                  >
                    <Text
                      style={[styles.vaccineBadgeText, { color: dueTextColor }]}
                    >
                      {dueMeta.label}
                    </Text>
                  </View>
                ) : null}
                <Text style={styles.vaccineMeta} numberOfLines={2}>
                  {nextVaccination
                    ? [
                        formatShortDate(
                          nextVaccination.next_due_date ??
                            nextVaccination.vaccination_date
                        ),
                        nextVaccination.clinic_name,
                      ]
                        .filter(Boolean)
                        .join(' · ')
                    : `Track ${selectedPet.name}'s vaccines in one place.`}
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                style={styles.viewDetailsBtn}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/Vaccination',
                    params: { petId: selectedPet.id },
                  })
                }
              >
                <Text style={styles.viewDetailsBtnText}>
                  {nextVaccination ? 'View details' : 'Add'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.weeklyCard}>
              <View style={styles.weeklyHeader}>
                <View>
                  <Text style={styles.weeklyTitle}>Weekly Care</Text>
                  <Text style={styles.weeklySub}>
                    {careTasks.length === 0
                      ? 'No scheduled tasks this week'
                      : `0 of ${careTasks.length} tasks completed`}
                  </Text>
                </View>
                <Text style={styles.weeklyPct}>0%</Text>
              </View>

              <View style={styles.weekDotsRow}>
                {WEEK_DAYS.map((day, idx) => (
                  <View key={`${day}-${idx}`} style={styles.weekDayCol}>
                    <Text style={styles.weekDayLabel}>{day}</Text>
                    <View style={styles.weekDayCircle} />
                  </View>
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
