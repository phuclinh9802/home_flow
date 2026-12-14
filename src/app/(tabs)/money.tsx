import { useState } from "react";

import { useRouter } from "expo-router";

import { ActivityIndicator, View } from "react-native";

import { AnimatedEntrance } from "@/components/motion/animated-entrance";
import { AppButton } from "@/components/ui/app-button";
import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";
import { Separator } from "@/components/ui/separator";

import type { FinancialPeriodKind } from "@/domain/models/financial-period";

import { getLocalMonth } from "@/domain/utils/local-calendar";

import { FinancialMonthSelector } from "@/features/finance/components/financial-month-selector";
import { FinancialPeriodSelector } from "@/features/finance/components/financial-period-selector";
import { TransactionHistory } from "@/features/finance/components/transaction-history";

import { useFinancialPeriodDashboard } from "@/features/finance/hooks/use-financial-period-dashboard";

import { formatFinancialPeriodLabel } from "@/features/finance/utils/financial-period-label";

import { HomeFinancialOverview } from "@/features/home/components/home-financial-overview";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";

export default function MoneyScreen() {
  const router = useRouter();

  const { colors, spacing, isDark } = useHomeFlowTheme();

  const { state: propertyState } = useProperty();

  const [selectedMonth, setSelectedMonth] = useState<string | undefined>(
    undefined,
  );

  const [selectedPeriod, setSelectedPeriod] =
    useState<FinancialPeriodKind>("month");

  const propertyId =
    propertyState.status === "ready" ? propertyState.property.id : null;

  const { state, month, selection, refresh, refreshError, isRefreshing } =
    useFinancialPeriodDashboard(propertyId, selectedPeriod, selectedMonth);

  const periodLabel = formatFinancialPeriodLabel(selection);

  const showMonthNavigation =
    selectedPeriod === "month" ||
    selectedPeriod === "three-months" ||
    selectedPeriod === "six-months";

  function handleMonthChange(nextMonth: string): void {
    setSelectedMonth(nextMonth === getLocalMonth() ? undefined : nextMonth);
  }

  function handlePeriodChange(nextPeriod: FinancialPeriodKind): void {
    setSelectedPeriod(nextPeriod);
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
              {showMonthNavigation ? (
                <FinancialMonthSelector
                  month={month}
                  onChange={handleMonthChange}
                />
              ) : (
                <View
                  style={{
                    minHeight: 44,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: spacing.sm,
                  }}
                >
                  <AppIcon
                    name="calendar"
                    size={16}
                    tone={isDark ? "accent" : "primary"}
                  />

                  <AppText
                    variant="body"
                    accessibilityLiveRegion="polite"
                    style={{
                      fontWeight: "600",
                      flexShrink: 1,
                    }}
                  >
                    {selectedPeriod === "year-to-date"
                      ? "Year to date"
                      : "All time"}
                  </AppText>
                </View>
              )}

              <HomeFinancialOverview
                state={state}
                month={month}
                periodLabel={periodLabel}
                onRetry={refresh}
                footer={
                  <FinancialPeriodSelector
                    value={selectedPeriod}
                    onChange={handlePeriodChange}
                  />
                }
              />

              <View
                style={{
                  minHeight: 24,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.sm,
                }}
              >
                {refreshError !== null ? (
                  <>
                    <AppText
                      variant="caption"
                      tone="textSecondary"
                      style={{ flex: 1 }}
                    >
                      {refreshError}
                    </AppText>

                    <AppButton
                      label="Retry"
                      variant="ghost"
                      size="small"
                      onPress={refresh}
                    />
                  </>
                ) : isRefreshing && state.status === "ready" ? (
                  <>
                    <ActivityIndicator
                      size="small"
                      color={colors.primaryLight}
                    />

                    <AppText variant="caption" tone="textSecondary">
                      Updating records…
                    </AppText>
                  </>
                ) : null}
              </View>

              <AppButton
                label="+ Add transaction"
                shape="pill"
                onPress={handleCreateTransaction}
              />
            </View>
          </AnimatedEntrance>

          <Separator />

          <AnimatedEntrance index={2}>
            <TransactionHistory
              key={propertyId}
              state={
                state.status === "ready"
                  ? {
                      status: "ready",
                      entries: state.data.transactions,
                    }
                  : state.status === "error"
                    ? {
                        status: "error",
                        message: state.message,
                      }
                    : {
                        status: "loading",
                      }
              }
              onOpenTransaction={handleOpenTransaction}
              onAddTransaction={handleCreateTransaction}
              onRetry={refresh}
            />
          </AnimatedEntrance>
        </>
      )}
    </Screen>
  );
}
