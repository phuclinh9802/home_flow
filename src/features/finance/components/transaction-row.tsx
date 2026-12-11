
import { Pressable, View } from "react-native";
import { getCategoryIcon } from "../utils/category-icon";

import type { DashboardTransaction } from "@/application/services/financial-dashboard.service";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";

import type { CategoryKind } from "@/domain/models/category";
import { formatMoney } from "@/domain/value-objects/money";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type TransactionRowProps = {
  entry: DashboardTransaction;
  onPress: () => void;
  showDate?: boolean;
};

function isCashInflow(
  kind: CategoryKind,
): boolean {
  return (
    kind === "income" ||
    kind === "reimbursement"
  );
}

function formatTransactionDate(
  date: string,
): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

export function TransactionRow({
  entry,
  onPress,
  showDate = true,
}: TransactionRowProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  const { transaction, category } = entry;

  const inflow = isCashInflow(
    category.kind,
  );

  const icon = getCategoryIcon(category);

  const amount =
    `${inflow ? "+" : "−"}` +
    formatMoney(transaction.amount);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        `${transaction.description}, ` +
        `${category.name}, ${amount}, ` +
        formatTransactionDate(transaction.date)
      }
      accessibilityHint="Opens transaction details"
      style={({ pressed }) => ({
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        paddingVertical: spacing.md,
        minHeight: 64,
        opacity: pressed ? 0.65 : 1,
      })}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: radius.md,
          backgroundColor: inflow
            ? colors.successSoft
            : colors.surfaceSecondary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <AppIcon
          name={icon}
          size={20}
          tone={
            inflow
              ? "success"
              : "textSecondary"
          }
        />
      </View>

      <View
        style={{
          flex: 1,
          gap: spacing.xxs,
        }}
      >
        <AppText
          variant="bodySmall"
          numberOfLines={2}
          style={{
            fontWeight: "600",
          }}
        >
          {transaction.description}
        </AppText>

        <AppText
          variant="caption"
          tone="textSecondary"
          numberOfLines={2}
        >
          {category.name}
          {showDate
            ? ` · ${formatTransactionDate(transaction.date)}`
            : ""}
        </AppText>
      </View>

      <AppText
        variant="amount"
        tone={
          inflow ? "success" : "text"
        }
      >
        {amount}
      </AppText>
      <AppIcon
        name="chevron.right"
        size={12}
        tone="textTertiary"
      />
    </Pressable>
  );
}
