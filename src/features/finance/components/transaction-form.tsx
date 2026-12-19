import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  View,
} from "react-native";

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
import type { Transaction } from "@/domain/models/transaction";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useTranslation } from "react-i18next";

import {
  useTransactionForm,
  type TransactionFormOptions,
} from "../hooks/use-transaction-form";

import { CategoryPicker } from "./category-picker";
import { TransactionKindSelector } from "./transaction-kind-selector";

type TransactionFormProps = TransactionFormOptions & {
  onCancel: () => void;
  onSaved: (transaction: Transaction) => void;
};

export function TransactionForm(props: TransactionFormProps) {
  const { onCancel, onSaved } = props;
  const { t } = useTranslation();

  const isEditMode = props.mode === "edit";
  const { colors, spacing } = useHomeFlowTheme();

  const {
    values,
    errors,
    categoryState,
    availableCategories,
    hasChanges,
    isSaving,
    saveError,
    setField,
    setKind,
    retryCategories,
    submit,
  } = useTransactionForm(props);

  function handleCancel(): void {
    if (isSaving) {
      return;
    }

    Keyboard.dismiss();

    if (!hasChanges) {
      onCancel();
      return;
    }

    Alert.alert(
      isEditMode
        ? t("transactionForm.discardChangesTitle")
        : t("transactionForm.discardTransactionTitle"),
      isEditMode
        ? t("transactionForm.discardChangesMessage")
        : t("transactionForm.discardTransactionMessage"),
      [
        {
          text: t("transactionForm.keepEditing"),
          style: "cancel",
        },
        {
          text: t("transactionForm.discard"),
          style: "destructive",
          onPress: onCancel,
        },
      ],
    );
  }

  async function handleSave(): Promise<void> {
    Keyboard.dismiss();

    const transaction = await submit();

    if (transaction) {
      onSaved(transaction);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
    >
      <Screen layout="stack" style={{ gap: spacing.section }}>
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
              onPress={handleCancel}
            />

            <AppText variant="overline" tone="textSecondary">
              {isEditMode
                ? t("transactionForm.editTransaction")
                : t("transactionForm.newTransaction")}
            </AppText>
          </View>
        </AnimatedEntrance>

        <AnimatedEntrance index={1}>
          <View style={{ gap: spacing.sm }}>
            <AppText variant="h1" accessibilityRole="header">
              {isEditMode
                ? t("transactionForm.editTitle")
                : t("transactionForm.createTitle")}
            </AppText>

            <AppText variant="bodySmall" tone="textSecondary">
              {isEditMode
                ? t("transactionForm.editSubtitle")
                : t("transactionForm.createSubtitle")}
            </AppText>
          </View>
        </AnimatedEntrance>

        <AnimatedEntrance index={2}>
          <TransactionKindSelector
            value={values.kind}
            onChange={setKind}
            disabled={isSaving}
          />
        </AnimatedEntrance>

        <AnimatedEntrance index={3}>
          <View style={{ gap: spacing.lg }}>
            <CurrencyInput
              label={t("transactionForm.amount")}
              required
              value={values.amount}
              onChangeText={(value) => setField("amount", value)}
              placeholder="0.00"
              variant="underline"
              editable={!isSaving}
              error={errors.amount ? t(errors.amount) : undefined}
              helperText={
                values.kind === "income"
                  ? t("finance.cashInflow")
                  : t("finance.cashOutflow")
              }
              style={{
                fontSize: 36,
                lineHeight: 46,
                minHeight: 60,
              }}
            />

            {categoryState.status === "loading" ? (
              <View
                style={{
                  alignItems: "center",
                  gap: spacing.sm,
                  paddingVertical: spacing.lg,
                }}
              >
                <ActivityIndicator color={colors.primaryLight} />

                <AppText variant="caption" tone="textSecondary">
                  {t("transactionForm.loadingCategories")}
                </AppText>
              </View>
            ) : categoryState.status === "error" ? (
              <View style={{ gap: spacing.md }}>
                <FormError message={t(categoryState.message)} />

                <AppButton
                  label={t("common.retry")}
                  variant="secondary"
                  size="small"
                  onPress={retryCategories}
                />
              </View>
            ) : (
              <CategoryPicker
                categories={availableCategories}
                value={values.categoryId}
                onChange={(value) => setField("categoryId", value)}
                disabled={isSaving}
                error={errors.categoryId ? t(errors.categoryId) : undefined}
              />
            )}

            <AppInput
              label={t("transactionForm.description")}
              required
              value={values.description}
              onChangeText={(value) => setField("description", value)}
              placeholder={t("transactionForm.descriptionPlaceholder")}
              variant="underline"
              maxLength={200}
              editable={!isSaving}
              error={errors.description ? t(errors.description) : undefined}
            />

            <DatePickerField
              label={t("transactionForm.date")}
              required
              value={values.date}
              onChange={(value) => setField("date", value)}
              variant="underline"
              disabled={isSaving}
              error={errors.date ? t(errors.date) : undefined}
              showQuickActions={true}
            />

            <AppInput
              label={t("transactionForm.notes")}
              value={values.notes}
              onChangeText={(value) => setField("notes", value)}
              placeholder={t("transactionForm.notesPlaceholder")}
              variant="underline"
              multiline
              maxLength={1000}
              editable={!isSaving}
              error={errors.notes ? t(errors.notes) : undefined}
              style={{ minHeight: 80 }}
            />
          </View>
        </AnimatedEntrance>

        <AnimatedEntrance index={4}>
          <View style={{ gap: spacing.lg }}>
            <FormError message={saveError ? t(saveError) : null} />
            {isEditMode && !hasChanges && (
              <AppText
                variant="caption"
                tone="textTertiary"
                style={{ textAlign: "center" }}
              >
                {t("transactionForm.noUnsavedChanges")}
              </AppText>
            )}
            <AppButton
              label={
                isEditMode
                  ? t("transactionForm.saveChanges")
                  : t("transactionForm.saveTransaction")
              }
              loadingLabel={
                isEditMode
                  ? t("transactionForm.savingChanges")
                  : t("transactionForm.savingTransaction")
              }
              shape="pill"
              loading={isSaving}
              disabled={
                isSaving ||
                categoryState.status !== "ready" ||
                availableCategories.length === 0 ||
                (isEditMode && !hasChanges)
              }
              onPress={() => {
                void handleSave();
              }}
            />

            <Separator />

            <View
              style={{
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                gap: spacing.xs,
              }}
            >
              <AppIcon name="lock.fill" size={12} tone="textTertiary" />

              <AppText variant="caption" tone="textTertiary">
                {t("transactionForm.localStorageNotice")}
              </AppText>
            </View>
          </View>
        </AnimatedEntrance>
      </Screen>
    </KeyboardAvoidingView>
  );
}
