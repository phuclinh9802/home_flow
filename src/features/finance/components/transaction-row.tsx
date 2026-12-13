import { Pressable, View } from "react-native";

import type { DashboardTransaction } from "@/application/services/financial-dashboard.service";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";

import type { CategoryKind } from "@/domain/models/category";
import { formatMoney } from "@/domain/value-objects/money";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { getCategoryIcon } from "../utils/category-icon";

type TransactionRowProps = {
  entry: DashboardTransaction;
  onPress: () => void;
  showDate?: boolean;
};

function isCashInflow(kind: CategoryKind): boolean {
  return kind === "income" || kind === "reimbursement";
}

function formatTransactionDate(date: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function TransactionRow({
  entry,
  onPress,
  showDate = true,
}: TransactionRowProps) {
  const { colors, spacing, radius } = useHomeFlowTheme();

  const { transaction, category } = entry;

  const inflow = isCashInflow(category.kind);

  const icon = getCategoryIcon(category);

  const amount = `${inflow ? "+" : "−"}` + formatMoney(transaction.amount);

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
        paddingVertical: spacing.sm,
        minHeight: 56,
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: radius.full,
          backgroundColor: inflow
            ? colors.successSoft
            : colors.surfaceSecondary,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <AppIcon
          name={icon}
          size={16}
          tone={inflow ? "success" : "textSecondary"}
        />
      </View>

      <View
        style={{
          flex: 1,
          minWidth: 0,
          gap: spacing.xxs,
        }}
      >
        <AppText
          variant="bodySmall"
          numberOfLines={1}
          style={{ fontWeight: "500" }}
        >
          {transaction.description}
        </AppText>

        <AppText variant="caption" tone="textTertiary" numberOfLines={1}>
          {category.name}
          {showDate ? ` · ${formatTransactionDate(transaction.date)}` : ""}
        </AppText>
      </View>

      <AppText
        variant="amount"
        tone={inflow ? "success" : "text"}
        style={{
          fontVariant: ["tabular-nums"],
          textAlign: "right",
          fontWeight: "600",
          flexShrink: 1,
        }}
      >
        {amount}
      </AppText>
    </Pressable>
  );
}
