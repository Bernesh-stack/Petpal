import { ActivityIndicator, Text, View } from 'react-native';

export interface LoadingProps {
  message?: string;
}

export function Loading({ message }: LoadingProps) {
  return (
    <View className="flex-1 items-center justify-center gap-3 p-6">
      <ActivityIndicator size="large" />
      {message ? <Text className="text-sm text-gray-600">{message}</Text> : null}
    </View>
  );
}
