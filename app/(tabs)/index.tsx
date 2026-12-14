import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { supabase } from '@/utils/supabase';

export default function TabOneScreen() {
  const [supabaseReady, setSupabaseReady] = useState(false);

  useEffect(() => {
    const checkConnection = async () => {
      const { error } = await supabase.auth.getSession();
      if (!error) {
        setSupabaseReady(true);
      }
    };

    checkConnection();
  }, []);

  return (
    <View className="flex-1 items-center justify-center bg-white p-6">
      <Text className="text-2xl font-bold text-gray-900">PetPal</Text>
      <Text className="mt-2 text-center text-sm text-gray-600">
        {supabaseReady ? 'Supabase client connected' : 'Connecting to Supabase...'}
      </Text>
    </View>
  );
}
