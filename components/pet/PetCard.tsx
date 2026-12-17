import { Image, Pressable, View } from 'react-native';

import { AppCard } from '@/components/ui/AppCard';
import { AppText } from '@/components/ui/AppText';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import type { Pet } from '@/types/pet';

interface PetCardProps {
  pet: Pet;
  onPress?: () => void;
}

function formatPetAge(dateOfBirth: string): string {
  const birthDate = new Date(dateOfBirth);
  if (Number.isNaN(birthDate.getTime())) {
    return 'Age unknown';
  }

  const now = new Date();
  let totalMonths =
    (now.getFullYear() - birthDate.getFullYear()) * 12 +
    (now.getMonth() - birthDate.getMonth());

  if (now.getDate() < birthDate.getDate()) {
    totalMonths -= 1;
  }

  if (totalMonths < 1) {
    return 'Under 1 mo';
  }
  if (totalMonths < 12) {
    return `${totalMonths} ${totalMonths === 1 ? 'mo' : 'mos'}`;
  }

  const years = Math.floor(totalMonths / 12);
  return `${years} ${years === 1 ? 'yr' : 'yrs'}`;
}

function formatLabel(value: string): string {
  if (!value) return '';
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function PetCard({ pet, onPress }: PetCardProps) {
  const ageLabel = formatPetAge(pet.date_of_birth);
  const speciesLabel = formatLabel(pet.animal_type);
  const weightLabel = `${pet.current_weight} ${pet.weight_unit}`;

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => ({
        opacity: pressed && onPress ? 0.85 : 1,
      })}
    >
      <AppCard
        style={{
          marginBottom: SPACING.md,
          padding: SPACING.md,
        }}
      >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: SPACING.md,
        }}
      >
        {pet.photo_path ? (
          <Image
            source={{ uri: pet.photo_path }}
            style={{
              width: 72,
              height: 72,
              borderRadius: RADIUS.md,
              backgroundColor: COLORS.primaryLight,
            }}
            resizeMode="cover"
          />
        ) : (
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: RADIUS.md,
              backgroundColor: COLORS.primaryLight,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: COLORS.border,
            }}
          >
            <AppText
              variant="subheading"
              color={COLORS.primary}
              style={{ fontWeight: '700' }}
            >
              {pet.name.charAt(0).toUpperCase()}
            </AppText>
          </View>
        )}

        <View style={{ flex: 1 }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: SPACING.sm,
            }}
          >
            <AppText
              variant="title"
              color={COLORS.text}
              style={{ fontWeight: '700', flexShrink: 1 }}
              numberOfLines={1}
            >
              {pet.name}
            </AppText>

            <View
              style={{
                backgroundColor: COLORS.accent,
                paddingHorizontal: SPACING.sm,
                paddingVertical: 3,
                borderRadius: RADIUS.full,
              }}
            >
              <AppText
                variant="caption"
                color={COLORS.text}
                style={{ fontWeight: '600', fontSize: 12 }}
              >
                {speciesLabel}
              </AppText>
            </View>
          </View>

          <AppText
            variant="body"
            color={COLORS.textSecondary}
            style={{ marginTop: 2, fontSize: 14 }}
            numberOfLines={1}
          >
            {pet.breed}
          </AppText>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: SPACING.sm,
              gap: SPACING.md,
            }}
          >
            <View
              style={{
                backgroundColor: COLORS.background,
                paddingHorizontal: SPACING.sm,
                paddingVertical: SPACING.xs,
                borderRadius: RADIUS.sm,
              }}
            >
              <AppText variant="caption" color={COLORS.text}>
                {ageLabel}
              </AppText>
            </View>

            <View
              style={{
                backgroundColor: COLORS.background,
                paddingHorizontal: SPACING.sm,
                paddingVertical: SPACING.xs,
                borderRadius: RADIUS.sm,
              }}
            >
              <AppText variant="caption" color={COLORS.primary} style={{ fontWeight: '600' }}>
                {weightLabel}
              </AppText>
            </View>
          </View>
        </View>
      </View>
      </AppCard>
    </Pressable>
  );
}
