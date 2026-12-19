import { useState } from "react";
import { useTranslation } from "react-i18next";

import { FlatList, Modal, Pressable, View } from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { MotionPressable } from "@/components/motion/motion-pressable";
import { AppButton } from "@/components/ui/app-button";
import { AppIcon } from "@/components/ui/app-icon";
import { AppInput } from "@/components/ui/app-input";
import { AppText } from "@/components/ui/app-text";
import { Separator } from "@/components/ui/separator";

import type { Category } from "@/domain/models/category";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { getCategoryDisplayName } from "../utils/category-display-name";
import { getCategoryIcon } from "../utils/category-icon";

type CategoryPickerProps = {
  categories: readonly Category[];
  value: string;
  onChange: (categoryId: string) => void;
  disabled?: boolean;
  error?: string;
};

export function CategoryPicker({
  categories,
  value,
  onChange,
  disabled = false,
  error,
}: CategoryPickerProps) {
  const { t } = useTranslation();
  const { colors, spacing, radius } = useHomeFlowTheme();

  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const selectedCategory = categories.find((category) => category.id === value);

  const selectedCategoryName = selectedCategory
    ? getCategoryDisplayName(selectedCategory, t)
    : null;

  const normalizedSearch = search.trim().toLowerCase();

  const filteredCategories = categories.filter((category) => {
    const displayName = getCategoryDisplayName(category, t);

    return (
      displayName.toLowerCase().includes(normalizedSearch) ||
      category.name.toLowerCase().includes(normalizedSearch)
    );
  });

  function handleOpen(): void {
    if (disabled) {
      return;
    }

    setSearch("");
    setIsOpen(true);
  }

  function handleClose(): void {
    setIsOpen(false);
    setSearch("");
  }

  function handleSelect(categoryId: string): void {
    if (disabled) {
      return;
    }

    onChange(categoryId);
    handleClose();
  }

  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="label">{t("categoryPicker.label")}</AppText>

      <MotionPressable
        accessibilityRole="button"
        accessibilityLabel={
          selectedCategoryName !== null
            ? t("categoryPicker.selectedCategory", {
                category: selectedCategoryName,
              })
            : t("categoryPicker.placeholder")
        }
        accessibilityHint={t("categoryPicker.openPicker")}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={handleOpen}
        style={{
          minHeight: 58,
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.md,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: error ? colors.error : colors.border,
          opacity: disabled ? 0.6 : 1,
        }}
      >
        <View
          style={{
            width: 38,
            height: 38,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: radius.md,
            backgroundColor: colors.surfaceSecondary,
          }}
        >
          <AppIcon
            name={
              selectedCategory
                ? getCategoryIcon(selectedCategory)
                : "square.grid.2x2"
            }
            size={20}
            tone="primaryLight"
          />
        </View>

        <AppText
          variant="body"
          tone={selectedCategory ? "text" : "textSecondary"}
          style={{ flex: 1 }}
        >
          {selectedCategoryName ?? t("categoryPicker.placeholder")}
        </AppText>

        <AppIcon name="chevron.down" size={16} tone="textSecondary" />
      </MotionPressable>

      {error ? (
        <AppText
          variant="caption"
          tone="error"
          accessibilityLiveRegion="polite"
        >
          {error}
        </AppText>
      ) : null}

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
              gap: spacing.lg,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: spacing.md,
              }}
            >
              <AppText variant="h2" style={{ flex: 1 }}>
                {t("categoryPicker.title")}
              </AppText>

              <AppButton
                label={t("common.cancel")}
                variant="ghost"
                size="small"
                onPress={handleClose}
              />
            </View>

            <AppText variant="bodySmall" tone="textSecondary">
              {t("categoryPicker.description")}
            </AppText>

            {categories.length > 6 ? (
              <AppInput
                label={t("categoryPicker.searchCategories")}
                value={search}
                onChangeText={setSearch}
                placeholder={t("categoryPicker.searchPlaceholder")}
                autoCorrect={false}
                autoCapitalize="none"
                icon="magnifyingglass"
              />
            ) : null}

            <FlatList
              data={filteredCategories}
              keyExtractor={(category) => category.id}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={Separator}
              contentContainerStyle={{
                paddingBottom: spacing.xl,
              }}
              ListEmptyComponent={
                <AppText
                  variant="bodySmall"
                  tone="textSecondary"
                  style={{
                    textAlign: "center",
                    paddingVertical: spacing.xl,
                  }}
                >
                  {t("categoryPicker.noMatchingCategories")}
                </AppText>
              }
              extraData={t}
              renderItem={({ item }) => {
                const isSelected = item.id === value;
                const categoryName = getCategoryDisplayName(item, t);

                return (
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityLabel={categoryName}
                    accessibilityState={{
                      checked: isSelected,
                      disabled,
                    }}
                    disabled={disabled}
                    onPress={() => handleSelect(item.id)}
                    style={({ pressed }) => ({
                      flexDirection: "row",
                      alignItems: "center",
                      minHeight: 64,
                      gap: spacing.md,
                      paddingVertical: spacing.md,
                      opacity: pressed ? 0.65 : 1,
                    })}
                  >
                    <View
                      style={{
                        width: 44,
                        height: 44,
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: radius.md,
                        backgroundColor: isSelected
                          ? colors.primarySoft
                          : colors.surfaceSecondary,
                      }}
                    >
                      <AppIcon
                        name={getCategoryIcon(item)}
                        size={22}
                        tone="primaryLight"
                      />
                    </View>

                    <AppText variant="body" style={{ flex: 1 }}>
                      {categoryName}
                    </AppText>

                    <AppIcon
                      name={isSelected ? "checkmark.circle.fill" : "circle"}
                      size={22}
                      tone={isSelected ? "success" : "textTertiary"}
                    />
                  </Pressable>
                );
              }}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
