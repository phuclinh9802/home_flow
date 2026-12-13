import { useState } from "react";

import { useRouter } from "expo-router";

import { ActivityIndicator, View } from "react-native";

import { AnimatedEntrance } from "@/components/motion/animated-entrance";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";
import { SectionHeader } from "@/components/ui/section-header";
import { Separator } from "@/components/ui/separator";

import {
  parseLocalCalendarDate
} from "@/domain/utils/date-conversion";

import { getLocalMonth } from "@/domain/utils/local-calendar";

import { FinancialMonthSelector } from "@/features/finance/components/financial-month-selector";

import { TransactionHistory } from "@/features/finance/components/transaction-history";

import { useFinancialDashboard } from "@/features/finance/hooks/use-financial-dashboard";

import { HomeFinancialOverview } from "@/features/home/components/home-financial-overview";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";

export default function MoneyScreen() {
  const router = useRouter();

  const { colors, spacing } = useHomeFlowTheme();

  const { state: propertyState } = useProperty();

  const [selectedMonth, setSelectedMonth] = useState<string | undefined>(
    undefined,
  );

  const propertyId =
    propertyState.status === "ready" ? propertyState.property.id : null;

  const { state, month, refresh } = useFinancialDashboard(
    propertyId,
    selectedMonth,
  );

  const monthLabel = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(parseLocalCalendarDate(`${month}-01`));

  function handleMonthChange(nextMonth: string): void {
    setSelectedMonth(nextMonth === getLocalMonth() ? undefined : nextMonth);
  }

  function handleCreateTransaction(): void {
    router.push("/transaction/create");
  }

  function handleOpenTransaction(transactionId: string): void {
    router.push({
      pathname: "/transaction/[id]",
      params: {
        id: transactionId,
      },
    });
  }

  return (
    <Screen style={{ gap: spacing.section }}>
      <AnimatedEntrance index={0}>
        <View style={{ gap: spacing.xs }}>
          <AppText variant="overline" tone="textSecondary">
            Your finances
          </AppText>

          <AppText variant="h1" accessibilityRole="header">
            Money
          </AppText>

          <AppText variant="bodySmall" tone="textSecondary">
            Understand where your money goes.
          </AppText>
        </View>
      </AnimatedEntrance>

      {propertyState.status === "loading" ? (
        <ActivityIndicator color={colors.primaryLight} />
      ) : propertyId === null ? (
        <EmptyState
          icon="house.fill"
          title="Property unavailable"
          description="Set up your property on Home before managing transactions."
          actionLabel="Go to Home"
          onAction={() => router.navigate("/")}
        />
      ) : (
        <>
          <AnimatedEntrance index={1}>
            <View style={{ gap: spacing.lg }}>
              <FinancialMonthSelector
                month={month}
                onChange={handleMonthChange}
              />

              <HomeFinancialOverview
                state={state}
                month={month}
                onRetry={refresh}
              />

              <AppButton
                label="+ Add transaction"
                shape="pill"
                onPress={handleCreateTransaction}
              />
            </View>
          </AnimatedEntrance>

          <Separator />

          <AnimatedEntrance index={2}>
            {state.status === "ready" ? (
              <TransactionHistory
                key={`${propertyId}:${month}`}
                entries={state.data.transactions}
                onOpenTransaction={handleOpenTransaction}
                onAddTransaction={handleCreateTransaction}
              />
            ) : (
              <View style={{ gap: spacing.md }}>
                <SectionHeader title="Transactions" subtitle={monthLabel} />

                {state.status === "loading" ? (
                  <ActivityIndicator color={colors.primaryLight} />
                ) : state.status === "error" ? (
                  <EmptyState
                    icon="exclamationmark.circle"
                    title="Unable to load transactions"
                    description={state.message}
                    actionLabel="Try again"
                    onAction={refresh}
                  />
                ) : null}
              </View>
            )}
          </AnimatedEntrance>
        </>
      )}
    </Screen>
  );
}
