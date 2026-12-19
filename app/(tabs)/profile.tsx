import { Text, View } from 'react-native';

import { Alert } from 'react-native';
import { useState } from 'react';
import { logout } from '@/services/auth.service';
import { useRouter } from 'expo-router';
import { Pressable } from 'react-native';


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

  );
}
