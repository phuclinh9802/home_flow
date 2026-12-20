import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";

import type { DashboardTransaction } from "@/application/services/financial-dashboard.service";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";

import type { CategoryKind } from "@/domain/models/category";
import { useFormatters } from "@/localization/formatting";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { getCategoryDisplayName } from "../utils/category-display-name";
import { getCategoryIcon } from "../utils/category-icon";

type TransactionRowProps = {
  entry: DashboardTransaction;
  onPress: () => void;
  showDate?: boolean;
};

function isCashInflow(kind: CategoryKind): boolean {
  return kind === "income" || kind === "reimbursement";
}

export function TransactionRow({
  entry,
  onPress,
  showDate = true,
}: TransactionRowProps) {
  const { t } = useTranslation();
  const { formatMoney, formatDate } = useFormatters();
  const { colors, spacing, radius } = useHomeFlowTheme();

  const { transaction, category } = entry;
  const categoryName = getCategoryDisplayName(category, t);

  const inflow = isCashInflow(category.kind);

  const icon = getCategoryIcon(category);

  const amount = `${inflow ? "+" : "−"}` + formatMoney(transaction.amount);
  const dateLabel = formatDate(transaction.date, {
    month: "short",
    day: "numeric",
  });

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t(
        "transactionHistory.transactionAccessibilityLabel",
        {
          description: transaction.description,
          category: categoryName,
          amount,
          date: dateLabel,
        },
      )}
      accessibilityHint={t("transactionHistory.transactionAccessibilityHint")}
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
          {showDate
            ? t("transactionHistory.categoryWithDate", {
                category: categoryName,
                date: dateLabel,
              })
            : categoryName}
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
