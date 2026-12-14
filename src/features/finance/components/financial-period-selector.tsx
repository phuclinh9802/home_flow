import { useEffect } from "react";
import { Pressable, View } from "react-native";

import Animated, {
    Easing,
    ReduceMotion,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

import { AppText } from "@/components/ui/app-text";
import { HomeFlowMotion } from "@/constants/homeflow-motion";

import type { FinancialPeriodKind } from "@/domain/models/financial-period";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

const PERIOD_OPTIONS: readonly {
  kind: FinancialPeriodKind;
  label: string;
  accessibilityLabel: string;
}[] = [
  {
    kind: "month",
    label: "1M",
    accessibilityLabel: "One month",
  },
  {
    kind: "three-months",
    label: "3M",
    accessibilityLabel: "Three months",
  },
  {
    kind: "six-months",
    label: "6M",
    accessibilityLabel: "Six months",
  },
  {
    kind: "year-to-date",
    label: "YTD",
    accessibilityLabel: "Year to date",
  },
  {
    kind: "all-time",
    label: "ALL",
    accessibilityLabel: "All time",
  },
];

type PeriodTabProps = {
  label: string;
  accessibilityLabel: string;
  selected: boolean;
  onPress: () => void;
};

function PeriodTab({
  label,
  accessibilityLabel,
  selected,
  onPress,
}: PeriodTabProps) {
  const { colors, spacing, radius, isDark } = useHomeFlowTheme();

  const progress = useSharedValue(selected ? 1 : 0);

  const activeColor = isDark ? colors.accent : colors.primary;

  useEffect(() => {
    progress.set(
      withTiming(selected ? 1 : 0, {
        duration: HomeFlowMotion.duration.fast,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [selected, progress]);

  const indicatorStyle = useAnimatedStyle(() => ({
    opacity: progress.get(),
    transform: [
      {
        scaleX: 0.65 + 0.35 * progress.get(),
      },
    ],
  }));

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: 44,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: spacing.xs,
        paddingVertical: spacing.sm,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <AppText
        variant="bodySmall"
        style={{
          color: selected ? activeColor : colors.textSecondary,
          fontWeight: selected ? "600" : "400",
          textAlign: "center",
        }}
      >
        {label}
      </AppText>

      <Animated.View
        pointerEvents="none"
        style={[
          {
            position: "absolute",
            bottom: 0,
            left: spacing.md,
            right: spacing.md,
            height: 2,
            borderRadius: radius.full,
            backgroundColor: activeColor,
          },
          indicatorStyle,
        ]}
      />
    </Pressable>
  );
}

type FinancialPeriodSelectorProps = {
  value: FinancialPeriodKind;
  onChange: (kind: FinancialPeriodKind) => void;
};

export function FinancialPeriodSelector({
  value,
  onChange,
}: FinancialPeriodSelectorProps) {
  const { colors } = useHomeFlowTheme();

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Financial reporting period"
      style={{
        flexDirection: "row",
        alignItems: "stretch",
        borderBottomWidth: 1,
        borderBottomColor: colors.separator,
      }}
    >
      {PERIOD_OPTIONS.map((option) => (
        <PeriodTab
          key={option.kind}
          label={option.label}
          accessibilityLabel={option.accessibilityLabel}
          selected={value === option.kind}
          onPress={() => {
            if (value !== option.kind) {
              onChange(option.kind);
            }
          }}
        />
      ))}
    </View>
  );
}
