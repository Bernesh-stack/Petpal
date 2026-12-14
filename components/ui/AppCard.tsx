
import { View, type ViewProps } from "react-native";
import { COLORS, RADIUS, SPACING } from "@/constants/theme";

type AppCardProps = ViewProps & {
  children: React.ReactNode;
};

export function AppCard({
  children,
  style,
  ...props
}: AppCardProps) {
  return (
    <View
      {...props}
      style={[
        {
          backgroundColor: COLORS.surface,
          padding: SPACING.md,
          borderRadius: RADIUS.lg,
          borderWidth: 1,
          borderColor: COLORS.border,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
