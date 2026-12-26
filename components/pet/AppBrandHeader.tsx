import { SymbolView } from 'expo-symbols';
import { Text, TouchableOpacity, View } from 'react-native';

import {
  BRAND_HEADER_STYLES as styles,
  COLORS,
} from '@/constants/theme';

interface AppBrandHeaderProps {
  notificationCount?: number;
  onPressNotifications?: () => void;
}

export function AppBrandHeader({
  notificationCount = 0,
  onPressNotifications,
}: AppBrandHeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.brandLeft}>
        <View style={styles.logoCircle}>
          <SymbolView
            name={{ ios: 'pawprint.fill', android: 'pets', web: 'pets' }}
            size={18}
            tintColor={COLORS.surface}
          />
        </View>
        <Text style={styles.brandName}>PetPal</Text>
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel="Notifications"
        activeOpacity={0.75}
        onPress={onPressNotifications}
        style={styles.bellButton}
      >
        <SymbolView
          name={{
            ios: 'bell',
            android: 'notifications',
            web: 'notifications',
          }}
          size={20}
          tintColor={COLORS.text}
        />
        {notificationCount > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {notificationCount > 9 ? '9+' : String(notificationCount)}
            </Text>
          </View>
        ) : null}
      </TouchableOpacity>
    </View>
  );
}
