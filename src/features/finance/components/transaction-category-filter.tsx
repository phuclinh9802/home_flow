import { useState } from "react";
import { useTranslation } from "react-i18next";

import { FlatList, Keyboard, Modal, Pressable, View } from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { MotionPressable } from "@/components/motion/motion-pressable";
import { AppButton } from "@/components/ui/app-button";
import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { Separator } from "@/components/ui/separator";

import type { Category } from "@/domain/models/category";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { getCategoryDisplayName } from "../utils/category-display-name";
import { getCategoryIcon } from "../utils/category-icon";

type TransactionCategoryFilterProps = {
  categories: readonly Category[];
  value: string | null;
  onChange: (categoryId: string | null) => void;
};

export function TransactionCategoryFilter({
  categories,
  value,
  onChange,
}: TransactionCategoryFilterProps) {
  const { t } = useTranslation();
  const { colors, spacing, radius, isDark } = useHomeFlowTheme();

  const [isOpen, setIsOpen] = useState(false);

  const selectedCategory = categories.find((category) => category.id === value);

  const isActive = value !== null;

  function handleOpen(): void {
    Keyboard.dismiss();
    setIsOpen(true);
  }

  function handleClose(): void {
    setIsOpen(false);
  }

  function handleSelect(categoryId: string | null): void {
    onChange(categoryId);
    handleClose();
  }

  function renderCategory(category: Category | null) {
    const categoryId = category?.id ?? null;
    const isSelected = categoryId === value;
    const categoryLabel = category
      ? getCategoryDisplayName(category, t)
      : t("transactionHistory.allCategories");

    return (
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={categoryLabel}
        accessibilityState={{
          checked: isSelected,
        }}
        onPress={() => handleSelect(categoryId)}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          minHeight: 56,
          gap: spacing.md,
          paddingVertical: spacing.sm,
          opacity: pressed ? 0.6 : 1,
        })}
      >
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: radius.full,
            backgroundColor: isSelected
              ? colors.primarySoft
              : colors.surfaceSecondary,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <AppIcon
            name={category ? getCategoryIcon(category) : "square.grid.2x2"}
            size={16}
            tone={
              isSelected ? (isDark ? "accent" : "primary") : "textSecondary"
            }
          />
        </View>

        <AppText
          variant="bodySmall"
          style={{
            flex: 1,
            fontWeight: isSelected ? "600" : "400",
          }}
        >
          {categoryLabel}
        </AppText>

        {isSelected ? (
          <AppIcon name="checkmark" size={16} tone="success" />
        ) : null}
      </Pressable>
    );
  }

  return (
    <>
      <MotionPressable
        onPress={handleOpen}
        accessibilityRole="button"
        accessibilityLabel={t("transactionHistory.filterByCategory", {
          category: selectedCategory
            ? getCategoryDisplayName(selectedCategory, t)
            : isActive
              ? t("transactionHistory.unavailableCategory")
              : t("transactionHistory.allCategories"),
        })}
        accessibilityHint={t("transactionHistory.openCategoryFilters")}
        style={{
          width: 44,
          height: 44,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: radius.md,
          backgroundColor: isActive ? colors.primarySoft : "transparent",
        }}
      >
        <AppIcon
          name="slider.horizontal.3"
          size={20}
          tone={isActive ? (isDark ? "accent" : "primary") : "textSecondary"}
        />

        {isActive ? (
          <View
            style={{
              position: "absolute",
              top: 6,
              right: 6,
              width: 5,
              height: 5,
              borderRadius: radius.full,
              backgroundColor: colors.accent,
            }}
          />
        ) : null}
      </MotionPressable>

      <Modal
        visible={isOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleClose}
      >
        <SafeAreaView
          edges={["top", "bottom"]}
          style={{
            flex: 1,
            backgroundColor: colors.background,
          }}
        >
          <View
            style={{
              flex: 1,
              paddingHorizontal: spacing.screen,
              paddingTop: spacing.lg,
              gap: spacing.md,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
              }}
            >
              <AppText variant="h2" style={{ flex: 1 }}>
                {t("transactionHistory.categories")}
              </AppText>

              <AppButton
                label={t("common.done")}
                variant="ghost"
                size="small"
                onPress={handleClose}
              />
            </View>

            <FlatList<Category>
              data={categories}
              keyExtractor={(category) => category.id}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={Separator}
              contentContainerStyle={{
                paddingBottom: spacing.xl,
              }}
              ListHeaderComponent={
                <>
                  {renderCategory(null)}

                  {categories.length > 0 ? <Separator /> : null}
                </>
              }
              ListEmptyComponent={
                <AppText
                  variant="bodySmall"
                  tone="textSecondary"
                  style={{
                    textAlign: "center",
                    paddingVertical: spacing.xl,
                  }}
                >
                  {t("transactionHistory.noRecordedCategories")}
                </AppText>
              }
              renderItem={({ item }) => renderCategory(item)}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
}
