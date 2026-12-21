import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS, SPACING } from '@/constants/theme';
import { logout } from '@/services/auth.service';

export default function ProfileScreen() {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      await logout();

      router.replace('/(auth)/welcome');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Please try again.';

      Alert.alert('Logout failed', message);
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={{
        flex: 1,
        backgroundColor: COLORS.background,
        padding: SPACING.md,
      }}
    >
      <Pressable
        onPress={handleLogout}
        disabled={isLoggingOut}
        style={{
          backgroundColor: '#F5E7E3',
          padding: 16,
          borderRadius: 12,
          alignItems: 'center',
        }}
      >
        <Text style={{ color: '#C65D52', fontWeight: '600' }}>
          {isLoggingOut ? 'Logging out...' : 'Log Out'}
        </Text>
      </Pressable>
    </SafeAreaView>
  );
}
