
import { View, type ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { COLORS, SPACING } from "@/constants/theme";

type ScreenWrapperProps = ViewProps & {
  children: React.ReactNode;
  padding?: number;
};

export function ScreenWrapper({
  children,
  padding = SPACING.md,
  style,
  ...props
}: ScreenWrapperProps) {
  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: COLORS.background,
      }}
    >
      <View
        {...props}
        style={[
          {
            flex: 1,
            padding,
          },
          style,
        ]}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}
