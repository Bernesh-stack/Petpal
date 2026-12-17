import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, View } from 'react-native';

import { PetCard } from '@/components/pet/PetCard';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { getPets } from '@/services/pet.service';
import type { Pet } from '@/types/pet';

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
      const message =
        error instanceof Error
          ? error.message
          : 'Unable to load your pets right now.';
      setErrorMessage(message);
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

  const handleAddPet = () => {
    router.push('/(auth)/first-pet');
  };

  return (
    <ScreenWrapper>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: SPACING.md,
          marginBottom: SPACING.lg,
        }}
      >
        <View style={{ flex: 1 }}>
          <AppText variant="heading" color={COLORS.text}>
            My Pets
          </AppText>
          <AppText
            variant="body"
            color={COLORS.textSecondary}
            style={{ marginTop: SPACING.xs }}
          >
            All your companions in one place.
          </AppText>
        </View>

        <AppButton
          title="Add Pet"
          onPress={handleAddPet}
          style={{
            paddingVertical: 10,
            paddingHorizontal: 16,
          }}
        />
      </View>

      {isLoading ? (
        <View
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            gap: SPACING.sm,
          }}
        >
          <ActivityIndicator size="large" color={COLORS.primary} />
          <AppText variant="body" color={COLORS.textSecondary}>
            Loading your pets...
          </AppText>
        </View>
      ) : errorMessage ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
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
              Could not load pets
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
              {errorMessage}
            </AppText>

            <AppButton title="Retry" onPress={loadPets} />
          </AppCard>
        </View>
      ) : (
        <FlatList
          data={pets}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <PetCard
              pet={item}
              onPress={() =>
                router.push({ pathname: '/pets/[id]', params: { id: item.id } })
              }
            />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingBottom: SPACING.xl,
            flexGrow: pets.length === 0 ? 1 : undefined,
            justifyContent: pets.length === 0 ? 'center' : undefined,
          }}
          ListEmptyComponent={
            <AppCard
              style={{
                alignItems: 'center',
                paddingVertical: SPACING.xl,
                paddingHorizontal: SPACING.lg,
              }}
            >
              <View
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: RADIUS.full,
                  backgroundColor: COLORS.primaryLight,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: SPACING.md,
                }}
              >
                <AppText
                  variant="subheading"
                  color={COLORS.primary}
                  style={{ fontWeight: '700' }}
                >
                  P
                </AppText>
              </View>

              <AppText
                variant="title"
                color={COLORS.text}
                style={{ fontWeight: '700', textAlign: 'center' }}
              >
                No pets added yet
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
                Create a profile for your companion to keep their care, weight,
                and health details organized.
              </AppText>

              <AppButton
                title="Add Your First Pet"
                variant="secondary"
                onPress={handleAddPet}
              />
            </AppCard>
          }
        />
      )}
    </ScreenWrapper>
  );
}
