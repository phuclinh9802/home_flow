import { useState } from "react";

import {
    FlatList,
    Keyboard,
    Modal,
    Pressable,
    View,
} from "react-native";

import {
    SafeAreaView,
} from "react-native-safe-area-context";

import { MotionPressable } from "@/components/motion/motion-pressable";
import { AppButton } from "@/components/ui/app-button";
import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { Separator } from "@/components/ui/separator";

import type { Category } from "@/domain/models/category";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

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
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  const [isOpen, setIsOpen] = useState(false);

  const selectedCategory = categories.find(
    (category) => category.id === value,
  );

  const isActive = value !== null;

  function handleOpen(): void {
    Keyboard.dismiss();
    setIsOpen(true);
  }

  function handleClose(): void {
    setIsOpen(false);
  }

  function handleSelect(
    categoryId: string | null,
  ): void {
    onChange(categoryId);
    handleClose();
  }

  return (
    <>
      <MotionPressable
        onPress={handleOpen}
        accessibilityRole="button"
        accessibilityLabel={
          `Filter by category, ${
            selectedCategory?.name ??
            (isActive
              ? "Unavailable category"
              : "All categories")
          }`
        }
        accessibilityHint="Opens category filters"
        style={{
          width: 50,
          height: 50,
          alignItems: "center",
          justifyContent: "center",
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: isActive
            ? colors.primaryLight
            : colors.border,
          backgroundColor: isActive
            ? colors.primarySoft
            : colors.surface,
        }}
      >
        <AppIcon
          name="slider.horizontal.3"
          size={22}
          tone={
            isActive
              ? "primaryLight"
              : "textSecondary"
          }
        />

        {isActive ? (
          <View
            style={{
              position: "absolute",
              top: 7,
              right: 7,
              width: 7,
              height: 7,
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
              gap: spacing.lg,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
              }}
            >
              <AppText
                variant="h2"
                style={{ flex: 1 }}
              >
                Filter by category
              </AppText>

              <AppButton
                label="Done"
                variant="ghost"
                size="small"
                onPress={handleClose}
              />
            </View>

            <AppText
              variant="bodySmall"
              tone="textSecondary"
            >
              Choose a category to refine your
              transaction history.
            </AppText>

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
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{
                      checked: value === null,
                    }}
                    onPress={() => handleSelect(null)}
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
                        borderRadius: radius.md,
                        backgroundColor:
                          colors.primarySoft,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <AppIcon
                        name="square.grid.2x2"
                        size={22}
                        tone="primaryLight"
                      />
                    </View>

                    <AppText
                      variant="body"
                      style={{ flex: 1 }}
                    >
                      All categories
                    </AppText>

                    <AppIcon
                      name={
                        value === null
                          ? "checkmark.circle.fill"
                          : "circle"
                      }
                      size={22}
                      tone={
                        value === null
                          ? "success"
                          : "textTertiary"
                      }
                    />
                  </Pressable>

                  {categories.length > 0 ? (
                    <Separator />
                  ) : null}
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
                  No categories with recorded
                  transactions.
                </AppText>
              }
              renderItem={({ item }) => {
                const isSelected = item.id === value;

                return (
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityLabel={item.name}
                    accessibilityState={{
                      checked: isSelected,
                    }}
                    onPress={() =>
                      handleSelect(item.id)
                    }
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
                        borderRadius: radius.md,
                        backgroundColor: isSelected
                          ? colors.primarySoft
                          : colors.surfaceSecondary,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <AppIcon
                        name={getCategoryIcon(item)}
                        size={22}
                        tone="primaryLight"
                      />
                    </View>

                    <AppText
                      variant="body"
                      style={{ flex: 1 }}
                    >
                      {item.name}
                    </AppText>

                    <AppIcon
                      name={
                        isSelected
                          ? "checkmark.circle.fill"
                          : "circle"
                      }
                      size={22}
                      tone={
                        isSelected
                          ? "success"
                          : "textTertiary"
                      }
                    />
                  </Pressable>
                );
              }}
            />
          </View>
        </SafeAreaView>
      </Modal>
    </>
  );
}