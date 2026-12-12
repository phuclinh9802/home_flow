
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

import {
  useTransactionForm,
  type TransactionFormOptions,
} from "../hooks/use-transaction-form";

import { CategoryPicker } from "./category-picker";
import { TransactionKindSelector } from "./transaction-kind-selector";

type TransactionFormProps =
  TransactionFormOptions & {
    onCancel: () => void;
    onSaved: (transaction: Transaction) => void;
  };

export function TransactionForm(
  props: TransactionFormProps,
) {
  const { onCancel, onSaved } = props;

  const isEditMode = props.mode === "edit";
  const { colors, spacing } =
    useHomeFlowTheme();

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
        ? "Discard changes?"
        : "Discard transaction?",
      isEditMode
        ? "Your changes will not be saved. The original transaction will remain unchanged."
        : "Your unsaved transaction will be lost.",
      [
        {
          text: "Keep editing",
          style: "cancel",
        },
        {
          text: "Discard",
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
      behavior={
        Platform.OS === "ios"
          ? "padding"
          : undefined
      }
      style={{
        flex: 1,
        backgroundColor: colors.background,
      }}
    >
      <Screen
        layout="stack"
        style={{ gap: spacing.section }}
      >
        <AnimatedEntrance index={0}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <AppButton
              label="Cancel"
              variant="ghost"
              size="small"
              disabled={isSaving}
              onPress={handleCancel}
            />

            <AppText
              variant="overline"
              tone="textSecondary"
            >
              {isEditMode
                ? "Edit transaction"
                : "New transaction"}
            </AppText>
          </View>
        </AnimatedEntrance>

        <AnimatedEntrance index={1}>
          <View style={{ gap: spacing.sm }}>
            <AppText
              variant="h1"
              accessibilityRole="header"
            >
              {isEditMode
                ? "Edit transaction."
                : "Record a transaction."}
            </AppText>

            <AppText
              variant="bodySmall"
              tone="textSecondary"
            >
              {isEditMode
                ? "Update the details of your existing financial record."
                : "Keep track of the money moving in and out of your home."}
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
              label="Amount"
              required
              value={values.amount}
              onChangeText={(value) =>
                setField("amount", value)
              }
              placeholder="0.00"
              variant="underline"
              editable={!isSaving}
              error={errors.amount}
              helperText={
                values.kind === "income"
                  ? "Cash inflow"
                  : "Cash outflow"
              }
              style={{
                fontSize: 36,
                lineHeight: 46,
                minHeight: 60,
              }}
            />

            {categoryState.status ===
              "loading" ? (
              <View
                style={{
                  alignItems: "center",
                  gap: spacing.sm,
                  paddingVertical: spacing.lg,
                }}
              >
                <ActivityIndicator
                  color={colors.primaryLight}
                />

                <AppText
                  variant="caption"
                  tone="textSecondary"
                >
                  Loading categories...
                </AppText>
              </View>
            ) : categoryState.status ===
              "error" ? (
              <View style={{ gap: spacing.md }}>
                <FormError
                  message={categoryState.message}
                />

                <AppButton
                  label="Try again"
                  variant="secondary"
                  size="small"
                  onPress={retryCategories}
                />
              </View>
            ) : (
              <CategoryPicker
                categories={availableCategories}
                value={values.categoryId}
                onChange={(value) =>
                  setField("categoryId", value)
                }
                disabled={isSaving}
                error={errors.categoryId}
              />
            )}

            <AppInput
              label="Description"
              required
              value={values.description}
              onChangeText={(value) =>
                setField("description", value)
              }
              placeholder="What was this payment for?"
              variant="underline"
              maxLength={200}
              editable={!isSaving}
              error={errors.description}
            />

            <DatePickerField
              label="Transaction date"
              required
              value={values.date}
              onChange={(value) => setField("date", value)}
              variant="underline"
              disabled={isSaving}
              error={errors.date}
              showQuickActions={true}
            />

            <AppInput
              label="Notes (optional)"
              value={values.notes}
              onChangeText={(value) =>
                setField("notes", value)
              }
              placeholder="Add additional details..."
              variant="underline"
              multiline
              maxLength={1000}
              editable={!isSaving}
              error={errors.notes}
              style={{ minHeight: 80 }}
            />
          </View>
        </AnimatedEntrance>

        <AnimatedEntrance index={4}>
          <View style={{ gap: spacing.lg }}>
            <FormError message={saveError} />
            {isEditMode && !hasChanges && (
              <AppText
                variant="caption"
                tone="textTertiary"
                style={{ textAlign: "center" }}
              >
                No unsaved changes
              </AppText>
            )}
            <AppButton
              label={
                isEditMode
                  ? "Save changes"
                  : "Save transaction"
              }
              loadingLabel={
                isEditMode
                  ? "Saving changes..."
                  : "Saving transaction..."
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
              <AppIcon
                name="lock.fill"
                size={12}
                tone="textTertiary"
              />

              <AppText
                variant="caption"
                tone="textTertiary"
              >
                Stored locally on your device
              </AppText>
            </View>
          </View>
        </AnimatedEntrance>
      </Screen>
    </KeyboardAvoidingView>
  );
}
