
import { View } from "react-native";

import { MotionPressable } from "@/components/motion/motion-pressable";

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
    <MotionPressable
      accessibilityRole="button"
      accessibilityLabel={`Manage ${property.name}`}
      accessibilityHint="Opens property editing"
      onPress={onPress}
      style={{
        backgroundColor: colors.primary,
        borderRadius: radius.xl,
        padding: spacing.lg,
        overflow: "hidden",
        gap: spacing.lg,
      }}
    >
      <View
        pointerEvents="none"
        accessible={false}
        style={{
          position: "absolute",
          width: 220,
          height: 220,
          borderRadius: 110,
          borderWidth: 1,
          borderColor: colors.onPrimary,
          opacity: 0.08,
          right: -85,
          top: -90,
        }}
      />

      <View
        pointerEvents="none"
        accessible={false}
        style={{
          position: "absolute",
          width: 170,
          height: 170,
          borderRadius: 85,
          borderWidth: 1,
          borderColor: colors.onPrimary,
          opacity: 0.06,
          right: -60,
          top: -65,
        }}
      />

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: radius.lg,
            backgroundColor: "rgba(255,255,255,0.10)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <AppIcon
            name="house.fill"
            size={24}
            tone="onPrimary"
          />
        </View>

        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: radius.full,
            backgroundColor: "rgba(255,255,255,0.08)",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <AppIcon
            name="arrow.up.right"
            size={15}
            tone="onPrimary"
          />
        </View>
      </View>

      <View style={{ gap: spacing.xs }}>
        <AppText
          variant="overline"
          tone="onPrimaryMuted"
        >
          Your property
        </AppText>

        <AppText
          variant="h2"
          tone="onPrimary"
          numberOfLines={2}
        >
          {property.name}
        </AppText>

        <AppText
          variant="bodySmall"
          tone="onPrimaryMuted"
          numberOfLines={2}
        >
          {property.address}
        </AppText>
      </View>
    </MotionPressable>
  );
}
