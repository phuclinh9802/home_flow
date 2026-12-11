
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  View,
} from "react-native";

import { AnimatedEntrance } from "@/components/motion/animated-entrance";

import { AppButton } from "@/components/ui/app-button";
import { AppText } from "@/components/ui/app-text";
import { EmptyState } from "@/components/ui/empty-state";
import { Screen } from "@/components/ui/screen";
import { SectionHeader } from "@/components/ui/section-header";
import { Separator } from "@/components/ui/separator";

import { TransactionRow } from "@/features/finance/components/transaction-row";
import { useFinancialDashboard } from "@/features/finance/hooks/use-financial-dashboard";

import { HomeFinancialOverview } from "@/features/home/components/home-financial-overview";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";

export default function MoneyScreen() {
  const router = useRouter();

  const { colors, spacing } =
    useHomeFlowTheme();

  const { state: propertyState } =
    useProperty();

  const propertyId =
    propertyState.status === "ready"
      ? propertyState.property.id
      : null;

  const {
    state,
    month,
    refresh,
  } = useFinancialDashboard(propertyId);

  function handleCreateTransaction(): void {
    router.push("/transaction/create");
  }

  function handleOpenTransaction(
    transactionId: string,
  ): void {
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
          <AppText
            variant="overline"
            tone="textSecondary"
          >
            Your finances
          </AppText>

          <AppText
            variant="h1"
            accessibilityRole="header"
          >
            Money
          </AppText>

          <AppText
            variant="bodySmall"
            tone="textSecondary"
          >
            Understand where your money goes.
          </AppText>
        </View>
      </AnimatedEntrance>

      {propertyState.status === "loading" ? (
        <ActivityIndicator
          color={colors.primaryLight}
        />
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
            <View style={{ gap: spacing.md }}>
              <SectionHeader
                title="Transactions"
                subtitle="This month"
              />

              {state.status === "loading" ? (
                <ActivityIndicator
                  color={colors.primaryLight}
                />
              ) : state.status === "error" ? (
                <AppText
                  variant="bodySmall"
                  tone="textSecondary"
                >
                  Unable to load transactions.
                </AppText>
              ) : state.status === "ready" ? (
                state.data.transactions.length === 0 ? (
                  <EmptyState
                    icon="list.bullet.rectangle"
                    title="No transactions yet"
                    description="Record your first expense or rental payment to get started."
                    actionLabel="Add transaction"
                    onAction={handleCreateTransaction}
                  />
                ) : (
                  <View>
                    {state.data.transactions.map(
                      (entry, index) => (
                        <View
                          key={entry.transaction.id}
                        >
                          {index > 0 ? (
                            <Separator />
                          ) : null}

                          <TransactionRow
                            entry={entry}
                            onPress={() =>
                              handleOpenTransaction(
                                entry.transaction.id,
                              )
                            }
                          />
                        </View>
                      ),
                    )}
                  </View>
                )
              ) : null}
            </View>
          </AnimatedEntrance>
        </>
      )}
    </Screen>
  );
}
