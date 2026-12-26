import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Text, TouchableOpacity, View } from 'react-native';

import { AUTH_COMMON_STYLES as common, COLORS } from '@/constants/theme';

interface AuthHeaderProps {
  onBack?: () => void;
}

export function AuthHeader({ onBack }: AuthHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(auth)/welcome');
  };

  return (
    <View style={common.headerRow}>
      <TouchableOpacity
        onPress={handleBack}
        accessibilityRole="button"
        accessibilityLabel="Go back"
        activeOpacity={0.75}
        style={common.backButton}
      >
        <SymbolView
          name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
          size={18}
          tintColor={COLORS.text}
        />
      </TouchableOpacity>

      <View style={common.brandRow}>
        <View style={common.logoCircle}>
          <SymbolView
            name={{ ios: 'pawprint.fill', android: 'pets', web: 'pets' }}
            size={18}
            tintColor={COLORS.surface}
          />
        </View>
        <Text style={common.brandName}>PetPal</Text>
      </View>
    </View>
  );
}
