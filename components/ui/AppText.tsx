
import { Text, type TextProps } from "react-native";
import { TYPOGRAPHY, COLORS } from "@/constants/theme";

type AppTextProps = TextProps & {
  variant?: "heading" | "subheading" | "title" | "body" | "caption";
  color?: string;
};

export function AppText({
  variant = "body",
  color = COLORS.text,
  style,
  children,
  ...props
}: AppTextProps) {
  const fontSize = TYPOGRAPHY[variant];

  return (
    <Text
      {...props}
      style={[
        {
          fontSize,
          color,
          fontWeight: variant === "heading" ? "700" : "400",
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
