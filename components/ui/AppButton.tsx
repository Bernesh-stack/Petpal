
import {
  Pressable,
  Text,
  ActivityIndicator,
  type PressableProps,
} from "react-native";
import { COLORS } from "@/constants/theme";

type AppButtonProps = PressableProps & {
  title: string;
  variant?: "primary" | "secondary" | "outline";
  loading?: boolean;
};

export function AppButton({
  title,
  variant = "primary",
  loading = false,
  disabled,
  style,
  ...props
}: AppButtonProps) {
  const backgroundColor =
    variant === "primary"
      ? COLORS.primary
      : variant === "secondary"
        ? COLORS.secondary
        : "transparent";

  const textColor =
    variant === "outline" ? COLORS.primary : "#FFFFFF";

  return (
    <Pressable
      {...props}
      disabled={disabled || loading}
      style={(state) => [
        {
          backgroundColor,
          paddingVertical: 14,
          paddingHorizontal: 20,
          borderRadius: 12,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: variant === "outline" ? 1.5 : 0,
          borderColor: COLORS.primary,
          opacity: disabled ? 0.5 : state.pressed ? 0.8 : 1,
        },
        typeof style === "function" ? style(state) : style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text
          style={{
            color: textColor,
            fontSize: 16,
            fontWeight: "600",
          }}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}
