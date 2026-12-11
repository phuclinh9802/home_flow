import { useEffect } from "react";

import {
    Pressable,
    View,
} from "react-native";

import Animated, {
    Easing,
    ReduceMotion,
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

import { MotionPressable } from "@/components/motion/motion-pressable";
import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";

import { HomeFlowMotion } from "@/constants/homeflow-motion";

import type { Category } from "@/domain/models/category";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import type {
    TransactionHistoryFilters as HistoryFilters,
    TransactionHistoryKind,
} from "../utils/transaction-history";

import {
    TransactionCategoryFilter,
} from "./transaction-category-filter";

import {
    TransactionSearchBar,
} from "./transaction-search-bar";

const FILTER_OPTIONS: readonly {
  value: TransactionHistoryKind;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
  { value: "other", label: "Other" },
];

type FilterChipProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

function FilterChip({
  label,
  selected,
  onPress,
}: FilterChipProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  const progress = useSharedValue(
    selected ? 1 : 0,
  );

  const inactiveBackground =
    colors.surfaceSecondary;

  const activeBackground =
    colors.primarySoft;

  const inactiveBorder = colors.border;
  const activeBorder = colors.primaryLight;

  useEffect(() => {
    progress.set(
      withTiming(selected ? 1 : 0, {
        duration: HomeFlowMotion.duration.fast,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      }),
    );
  }, [selected, progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      progress.get(),
      [0, 1],
      [inactiveBackground, activeBackground],
    ),
    borderColor: interpolateColor(
      progress.get(),
      [0, 1],
      [inactiveBorder, activeBorder],
    ),
  }));

  return (
    <MotionPressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      style={{ flexGrow: 1 }}
    >
      <Animated.View
        style={[
          {
            minHeight: 44,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            alignItems: "center",
            justifyContent: "center",
            borderWidth: 1,
            borderRadius: radius.full,
          },
          animatedStyle,
        ]}
      >
        <AppText
          variant="bodySmall"
          tone={selected ? "text" : "textSecondary"}
          style={{
            fontWeight: selected ? "600" : "400",
          }}
        >
          {label}
        </AppText>
      </Animated.View>
    </MotionPressable>
  );
}

type TransactionHistoryFiltersProps = {
  filters: HistoryFilters;
  categories: readonly Category[];
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  onSearchChange: (search: string) => void;
  onKindChange: (
    kind: TransactionHistoryKind,
  ) => void;
  onCategoryChange: (
    categoryId: string | null,
  ) => void;
  onClearFilters: () => void;
};

export function TransactionHistoryFilters({
  filters,
  categories,
  totalCount,
  filteredCount,
  hasActiveFilters,
  onSearchChange,
  onKindChange,
  onCategoryChange,
  onClearFilters,
}: TransactionHistoryFiltersProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  const selectedCategory = categories.find(
    (category) => category.id === filters.categoryId,
  );

  const resultLabel = hasActiveFilters
    ? `${filteredCount} of ${totalCount} transactions`
    : `${totalCount} ${
        totalCount === 1
          ? "transaction"
          : "transactions"
      }`;

  return (
    <View style={{ gap: spacing.md }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.sm,
        }}
      >
        <TransactionSearchBar
          value={filters.search}
          onChange={onSearchChange}
        />

        <TransactionCategoryFilter
          categories={categories}
          value={filters.categoryId}
          onChange={onCategoryChange}
        />
      </View>

      <View
        accessibilityRole="radiogroup"
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          gap: spacing.sm,
        }}
      >
        {FILTER_OPTIONS.map((option) => (
          <FilterChip
            key={option.value}
            label={option.label}
            selected={filters.kind === option.value}
            onPress={() =>
              onKindChange(option.value)
            }
          />
        ))}
      </View>

      {filters.categoryId !== null ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Remove category filter"
            onPress={() => onCategoryChange(null)}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              minHeight: 44,
              paddingHorizontal: spacing.md,
              borderRadius: radius.full,
              backgroundColor: colors.primarySoft,
              opacity: pressed ? 0.65 : 1,
            })}
          >
            <AppText
              variant="caption"
              tone="primaryLight"
              style={{ flexShrink: 1 }}
            >
              {selectedCategory?.name ??
                "Unavailable category"}
            </AppText>

            <AppIcon
              name="xmark"
              size={12}
              tone="primaryLight"
            />
          </Pressable>
        </View>
      ) : null}

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.sm,
          minHeight: 44,
        }}
      >
        <AppText
          variant="caption"
          tone="textSecondary"
          accessibilityLiveRegion="polite"
          style={{ flex: 1 }}
        >
          {resultLabel}
        </AppText>

        {hasActiveFilters ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear all filters"
            onPress={onClearFilters}
            style={({ pressed }) => ({
              minHeight: 44,
              justifyContent: "center",
              paddingHorizontal: spacing.sm,
              opacity: pressed ? 0.65 : 1,
            })}
          >
            <AppText
              variant="caption"
              tone="primaryLight"
              style={{ fontWeight: "600" }}
            >
              Clear filters
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}