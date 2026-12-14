import { Text, View } from 'react-native';

export default function NativeWindTest() {
  return (
    <View className="mt-6 rounded-xl bg-emerald-600 px-5 py-3 shadow-md">
      <Text className="text-center text-base font-bold text-white">
        NativeWind Styled Component
      </Text>
      <Text className="mt-1 text-center text-xs text-emerald-100">
        Tailwind className styling is active
      </Text>
    </View>
  );
}
