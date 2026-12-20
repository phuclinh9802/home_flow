import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { Screen } from "@/components/ui/screen";

import type { Transaction } from "@/domain/models/transaction";
import { TransactionForm } from "@/features/finance/components/transaction-form";
import { useFormatters } from "@/localization/formatting";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";
import { useToast } from "@/hooks/use-toast";

export default function CreateTransactionScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { formatMoney } = useFormatters();

  const { spacing } = useHomeFlowTheme();
  const { state } = useProperty();
  const toast = useToast();

  function handleClose(): void {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  }

  function handleSaved(transaction: Transaction): void {
    handleClose();

    toast.showToast({
      title: t("transactionForm.recorded"),
      message: t("transactionForm.successMessage", {
        amount: formatMoney(transaction.amount),
        description: transaction.description,
      }),
      tone: "success",
      duration: 3000,
    });
  }

  if (state.status !== "ready") {
    return (
      <Screen layout="stack">
        <View style={{ gap: spacing.lg }}>
          <AppText variant="h2">{t("property.unavailable")}</AppText>

          <AppText tone="textSecondary">
            {t("transactionForm.propertySetupRequired")}
          </AppText>

          <AppButton
            label={t("property.returnHome")}
            onPress={() => router.replace("/")}
          />
        </View>
      </Screen>
    );
  }

  return (
    <TransactionForm
      key={state.property.id}
      mode="create"
      propertyId={state.property.id}
      onCancel={handleClose}
      onSaved={handleSaved}
    />
  );
}
