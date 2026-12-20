import { useLocalSearchParams, useRouter } from "expo-router";

import { ActivityIndicator, View } from "react-native";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";

import type { Transaction } from "@/domain/models/transaction";
import { TransactionForm } from "@/features/finance/components/transaction-form";
import { useFormatters } from "@/localization/formatting";

import { useTransactionDetail } from "@/features/finance/hooks/use-transaction-detail";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

export default function EditTransactionScreen() {
  const router = useRouter();
  const { t } = useTranslation();

  const { id } = useLocalSearchParams<{
    id?: string | string[];
  }>();

  const { colors, spacing } = useHomeFlowTheme();
  const { formatMoney } = useFormatters();
  const { state: propertyState } = useProperty();

  const toast = useToast();

  const property =
    propertyState.status === "ready" ? propertyState.property : null;

  const transactionId = typeof id === "string" && id.trim() ? id : null;

  const { state, refresh } = useTransactionDetail(
    property?.id ?? null,
    transactionId,
  );

  function handleClose(): void {
    if (router.canGoBack()) {
      router.back();
    } else if (transactionId) {
      router.replace({
        pathname: "/transaction/[id]",
        params: {
          id: transactionId,
        },
      });
    } else {
      router.replace("/money");
    }
  }

  function handleSaved(transaction: Transaction): void {
    handleClose();

    toast.showToast({
      title: t("transactionForm.updated"),
      message: t("transactionForm.successMessage", {
        amount: formatMoney(transaction.amount),
        description: transaction.description,
      }),
      tone: "success",
      duration: 3000,
    });
  }

  if (property && transactionId && state.status === "ready") {
    return (
      <TransactionForm
        key={`${property.id}:${transactionId}`}
        mode="edit"
        propertyId={property.id}
        transaction={state.data.transaction}
        category={state.data.category}
        onCancel={handleClose}
        onSaved={handleSaved}
      />
    );
  }

  return (
    <Screen layout="stack">
      <View
        style={{
          gap: spacing.section,
        }}
      >
        <View
          style={{
            alignItems: "flex-start",
          }}
        >
          <AppButton
            label={t("common.back")}
            variant="ghost"
            size="small"
            onPress={handleClose}
          />
        </View>

        {propertyState.status === "loading" ? (
          <ActivityIndicator color={colors.primaryLight} />
        ) : !property ? (
          <EmptyState
            icon="house"
            title={t("property.unavailable")}
            description={t("transactionForm.propertyLoadFailed")}
            actionLabel={t("property.returnHome")}
            onAction={() => router.replace("/")}
          />
        ) : !transactionId || state.status === "not-found" ? (
          <EmptyState
            icon="doc.text"
            title={t("transactionForm.notFound")}
            description={t("transactionForm.notFoundDescription")}
            actionLabel={t("common.back")}
            onAction={handleClose}
          />
        ) : state.status === "error" ? (
          <EmptyState
            icon="exclamationmark.circle"
            title={t("transactionForm.loadFailed")}
            description={t("transactionForm.loadFailedDescription")}
            actionLabel={t("common.retry")}
            onAction={refresh}
          />
        ) : (
          <View
            style={{
              alignItems: "center",
              gap: spacing.md,
              paddingVertical: spacing.xl,
            }}
          >
            <ActivityIndicator color={colors.primaryLight} />

            <AppText variant="bodySmall" tone="textSecondary">
              {t("transactionForm.loadingTransaction")}
            </AppText>
          </View>
        )}
      </View>
    </Screen>
  );
}
