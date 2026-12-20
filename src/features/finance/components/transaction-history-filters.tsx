import { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { Pressable, View } from "react-native";

import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { HomeFlowMotion } from "@/constants/homeflow-motion";
import { useFormatters } from "@/localization/formatting";

import type { Category } from "@/domain/models/category";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import type {
  TransactionHistoryFilters as HistoryFilters,
  TransactionHistoryKind,
} from "../utils/transaction-history";

import { getCategoryDisplayName } from "../utils/category-display-name";

import { TransactionCategoryFilter } from "./transaction-category-filter";

import { TransactionSearchBar } from "./transaction-search-bar";

const FILTER_OPTIONS = [
  {
    value: "all",
    labelKey: "transactionHistory.all",
  },
  {
    value: "expense",
    labelKey: "transactionHistory.expenses",
  },
  {
    value: "income",
    labelKey: "transactionKinds.income",
  },
  {
    value: "other",
    labelKey: "transactionKinds.other",
  },
] as const satisfies readonly {
  value: TransactionHistoryKind;
  labelKey: string;
}[];

type FilterTabProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

function FilterTab({ label, selected, onPress }: FilterTabProps) {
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
        scaleX: 0.65 + progress.get() * 0.35,
      },
    ],
  }));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{
        checked: selected,
      }}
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
        tone={selected ? (isDark ? "accent" : "primary") : "textSecondary"}
        style={{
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
            left: spacing.sm,
            right: spacing.sm,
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

type TransactionHistoryFiltersProps = {
  filters: HistoryFilters;
  categories: readonly Category[];
  totalCount: number;
  filteredCount: number;
  hasActiveFilters: boolean;
  isReady?: boolean;
  onSearchChange: (search: string) => void;
  onKindChange: (kind: TransactionHistoryKind) => void;
  onCategoryChange: (categoryId: string | null) => void;
  onClearFilters: () => void;
};

export function TransactionHistoryFilters({
  filters,
  categories,
  totalCount,
  filteredCount,
  hasActiveFilters,
  isReady = true,
  onSearchChange,
  onKindChange,
  onCategoryChange,
  onClearFilters,
}: TransactionHistoryFiltersProps) {
  const { t } = useTranslation();
  const { formatNumber } = useFormatters();
  const { colors, spacing, radius, isDark } = useHomeFlowTheme();

  const selectedCategory = categories.find(
    (category) => category.id === filters.categoryId,
  );

  const selectedCategoryLabel = selectedCategory
    ? getCategoryDisplayName(selectedCategory, t)
    : isReady
      ? t("transactionHistory.unavailableCategory")
      : t("transactionHistory.selectedCategory");

  const resultLabel = isReady
    ? t("transactionHistory.results", {
        filtered: formatNumber(filteredCount),
        count: totalCount,
        formattedCount: formatNumber(totalCount),
      })
    : t("transactionHistory.resultsPending");

  return (
    <View style={{ gap: spacing.sm }}>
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

        <View
          pointerEvents={isReady ? "auto" : "none"}
          accessibilityElementsHidden={!isReady}
          importantForAccessibility={isReady ? "auto" : "no-hide-descendants"}
          style={{ opacity: isReady ? 1 : 0.4 }}
        >
          <TransactionCategoryFilter
            key={isReady ? "ready" : "pending"}
            categories={categories}
            value={filters.categoryId}
            onChange={onCategoryChange}
          />
        </View>
      </View>

      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t("transactionHistory.transactionType")}
        style={{
          flexDirection: "row",
          alignItems: "stretch",
          borderBottomWidth: 1,
          borderBottomColor: colors.separator,
        }}
      >
        {FILTER_OPTIONS.map((option) => (
          <FilterTab
            key={option.value}
            label={t(option.labelKey)}
            selected={filters.kind === option.value}
            onPress={() => onKindChange(option.value)}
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
            accessibilityLabel={t("transactionHistory.removeCategoryFilter", {
              category: selectedCategoryLabel,
            })}
            onPress={() => onCategoryChange(null)}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              minHeight: 44,
              maxWidth: "100%",
              paddingHorizontal: spacing.md,
              borderRadius: radius.md,
              backgroundColor: colors.surfaceSecondary,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <AppText
              variant="caption"
              tone={isDark ? "accent" : "primary"}
              numberOfLines={1}
              style={{
                flexShrink: 1,
                fontWeight: "500",
              }}
            >
              {selectedCategoryLabel}
            </AppText>

            <AppIcon name="xmark" size={12} tone="textSecondary" />
          </Pressable>
        </View>
      ) : null}

      {hasActiveFilters ? (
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
            tone="textTertiary"
            accessibilityLiveRegion="polite"
            style={{ flex: 1 }}
          >
            {resultLabel}
          </AppText>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("transactionHistory.clearAllFilters")}
            onPress={onClearFilters}
            style={({ pressed }) => ({
              minHeight: 44,
              justifyContent: "center",
              paddingHorizontal: spacing.xs,
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <AppText
              variant="caption"
              tone={isDark ? "accent" : "primary"}
              style={{ fontWeight: "600" }}
            >
              {t("finance.clearFilters")}
            </AppText>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
