import { KeyboardAvoidingView, Platform, View } from "react-native";

import { AnimatedEntrance } from "@/components/motion/animated-entrance";
import { AppButton } from "@/components/ui/app-button";
import { AppIcon } from "@/components/ui/app-icon";
import { AppInput } from "@/components/ui/app-input";
import { AppText } from "@/components/ui/app-text";
import { CurrencyInput } from "@/components/ui/currency-input";
import { DatePickerField } from "@/components/ui/date-picker-field";
import { FormError } from "@/components/ui/form-error";
import { Screen } from "@/components/ui/screen";
import { Separator } from "@/components/ui/separator";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useTranslation } from "react-i18next";
import type { PropertyErrorTranslationKey } from "../utils/property-error-message";

type PropertyFormLayoutProps = {
  mode: "create" | "edit";
  name: string;
  address: string;
  purchasePrice: string;
  purchaseDate: string;

  onNameChange: (value: string) => void;
  onAddressChange: (value: string) => void;
  onPurchasePriceChange: (value: string) => void;
  onPurchaseDateChange: (value: string) => void;

  canSubmit: boolean;
  isSaving: boolean;
  saveError: PropertyErrorTranslationKey | null;
  hasChanges?: boolean;

  onSubmit: () => void;
  onCancel?: () => void;
};

export function PropertyFormLayout({
  mode,
  name,
  address,
  purchasePrice,
  purchaseDate,
  onNameChange,
  onAddressChange,
  onPurchasePriceChange,
  onPurchaseDateChange,
  canSubmit,
  isSaving,
  saveError,
  onSubmit,
  onCancel,
  hasChanges = false,
}: PropertyFormLayoutProps) {
  const { colors, spacing, radius } = useHomeFlowTheme();

  const { t } = useTranslation();

  const isEditing = mode === "edit";

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1 }}
    >
      <Screen layout={isEditing ? "stack" : "tab"}>
        <View style={{ gap: spacing.xl }}>
          {/* Navigation */}
          {isEditing && onCancel ? (
            <AnimatedEntrance index={0}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <AppButton
                  label={t("common.cancel")}
                  variant="ghost"
                  size="small"
                  disabled={isSaving}
                  onPress={onCancel}
                />

                <AppText variant="overline" tone="textSecondary">
                  {t("property.settings")}
                </AppText>
              </View>
            </AnimatedEntrance>
          ) : null}

          {/* Property identity */}
          <AnimatedEntrance index={1}>
            <View
              style={{
                alignItems: "center",
                gap: spacing.sm,
                paddingVertical: spacing.sm,
              }}
            >
              <View
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: radius.xl,
                  backgroundColor: colors.primarySoft,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <AppIcon name="house.fill" size={28} tone="primaryLight" />
              </View>

              <AppText
                variant="h1"
                accessibilityRole="header"
                style={{ textAlign: "center" }}
              >
                {isEditing ? t("property.editTitle") : t("property.setupTitle")}
              </AppText>

              <AppText
                variant="bodySmall"
                tone="textSecondary"
                style={{
                  textAlign: "center",
                  maxWidth: 280,
                }}
              >
                {isEditing
                  ? t("property.editSubtitle")
                  : t("property.setupSubtitle")}
              </AppText>
            </View>
          </AnimatedEntrance>

          {/* Property details */}
          <AnimatedEntrance index={2}>
            <View style={{ gap: spacing.lg }}>
              <AppText
                variant="overline"
                tone="textSecondary"
                accessibilityRole="header"
              >
                {t("property.details")}
              </AppText>

              <AppInput
                label={t("property.name")}
                icon="house"
                variant="underline"
                required
                value={name}
                onChangeText={onNameChange}
                placeholder={t("property.namePlaceholder")}
                autoCapitalize="words"
                maxLength={100}
                editable={!isSaving}
              />

              <AppInput
                label={t("property.address")}
                icon="mappin.and.ellipse"
                variant="underline"
                required
                value={address}
                onChangeText={onAddressChange}
                placeholder={t("property.addressPlaceholder")}
                autoCapitalize="words"
                maxLength={500}
                editable={!isSaving}
                multiline
                style={{
                  minHeight: 44,
                  textAlignVertical: "top",
                }}
              />
            </View>
          </AnimatedEntrance>

          {/* Ownership */}
          <AnimatedEntrance index={3}>
            <View style={{ gap: spacing.lg }}>
              <AppText
                variant="overline"
                tone="textSecondary"
                accessibilityRole="header"
              >
                {t("property.ownership")}
              </AppText>

              <CurrencyInput
                label={t("property.purchasePrice")}
                variant="underline"
                value={purchasePrice}
                onChangeText={onPurchasePriceChange}
                placeholder="0.00"
                editable={!isSaving}
                helperText={t("common.optional")}
              />

              <DatePickerField
                label={t("property.purchaseDate")}
                value={purchaseDate}
                onChange={onPurchaseDateChange}
                variant="underline"
                disabled={isSaving}
                allowClear
                showQuickActions={false}
                helperText={t("common.optional")}
              />
            </View>
          </AnimatedEntrance>

          {/* Submission */}
          <AnimatedEntrance index={4}>
            <View style={{ gap: spacing.lg }}>
              <FormError message={saveError === null ? null : t(saveError)} />

              {isEditing && hasChanges && !isSaving ? (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: spacing.xs,
                  }}
                >
                  <AppIcon name="circle.fill" size={7} tone="warning" />

                  <AppText variant="caption" tone="warning">
                    {t("property.unsavedChanges")}
                  </AppText>
                </View>
              ) : null}

              <AppButton
                label={
                  isEditing
                    ? t("property.saveChanges")
                    : t("property.createProperty")
                }
                loadingLabel={
                  isEditing
                    ? t("property.savingChanges")
                    : t("property.creatingProperty")
                }
                shape="pill"
                size="large"
                disabled={!canSubmit}
                loading={isSaving}
                onPress={onSubmit}
              />

              <Separator />

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.sm,
                }}
              >
                <AppIcon name="lock.shield" size={18} tone="textTertiary" />

                <AppText
                  variant="caption"
                  tone="textSecondary"
                  style={{ flex: 1 }}
                >
                  {isEditing
                    ? t("property.editDataNotice")
                    : t("property.setupDataNotice")}
                </AppText>
              </View>
            </View>
          </AnimatedEntrance>
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}
