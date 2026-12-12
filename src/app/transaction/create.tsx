
import { useRouter } from "expo-router";
import { View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { Screen } from "@/components/ui/screen";

import type { Transaction } from "@/domain/models/transaction";
import { formatMoney } from "@/domain/value-objects/money";

import { TransactionForm } from "@/features/finance/components/transaction-form";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";
import { useToast } from "@/hooks/use-toast";

export default function CreateTransactionScreen() {
  const router = useRouter();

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

  function handleSaved(
    transaction: Transaction,
  ): void {
    handleClose();

    toast.showToast({
      title: "Transaction recorded",
      message:
        `${formatMoney(transaction.amount)} · ` +
        transaction.description,
      tone: "success",
      duration: 3000,
    });
  }

  if (state.status !== "ready") {
    return (
      <Screen layout="stack">
        <View style={{ gap: spacing.lg }}>
          <AppText variant="h2">
            Property unavailable
          </AppText>

          <AppText tone="textSecondary">
            Set up your property before recording
            financial transactions.
          </AppText>

          <AppButton
            label="Return home"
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
