
import { Pressable, View } from "react-native";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";

import type { Property } from "@/domain/models/property";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type HomePropertyIdentityProps = {
  property: Property;
  onPress: () => void;
};

export function HomePropertyIdentity({
  property,
  onPress,
}: HomePropertyIdentityProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Manage ${property.name}`}
      accessibilityHint="Opens property editing"
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        padding: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: pressed
          ? colors.surfaceSecondary
          : colors.surface,
        borderWidth: 1,
        borderColor: colors.separator,
      })}
    >
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: radius.md,
          backgroundColor: colors.primarySoft,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <AppIcon
          name="house.fill"
          size={25}
          tone="primaryLight"
        />
      </View>

      <View
        style={{
          flex: 1,
          gap: spacing.xxs,
        }}
      >
        <AppText variant="h3">
          {property.name}
        </AppText>

        <AppText
          variant="caption"
          tone="textSecondary"
          numberOfLines={2}
        >
          {property.address}
        </AppText>
      </View>

      <AppIcon
        name="chevron.right"
        size={15}
        tone="textSecondary"
      />
    </Pressable>
  );
}
