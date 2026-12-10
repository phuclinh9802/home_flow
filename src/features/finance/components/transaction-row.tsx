
import type { ComponentProps } from "react";
import { View } from "react-native";

import type { DashboardTransaction } from "@/application/services/financial-dashboard.service";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";

import type { CategoryKind } from "@/domain/models/category";
import { formatMoney } from "@/domain/value-objects/money";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type TransactionRowProps = {
  entry: DashboardTransaction;
};

type IconName =
  ComponentProps<typeof AppIcon>["name"];

const CATEGORY_ICONS: Record<
  string,
  IconName
> = {
  "rental-income": "house.fill",
  "utility-reimbursement": "arrow.down.left",
  "mortgage-interest": "house.fill",
  "mortgage-principal": "house.fill",
  "mortgage-escrow": "house.fill",
  electricity: "bolt.fill",
  water: "drop.fill",
  "natural-gas": "flame.fill",
  internet: "wifi",
  "home-security": "shield.fill",
  "home-maintenance": "wrench.fill",
  "lawn-care": "leaf.fill",
  "pest-control": "shield.fill",
  "home-improvements": "hammer.fill",
  "property-taxes": "doc.text.fill",
  "home-insurance": "shield.fill",
  "hoa-fees": "house.fill",
  miscellaneous: "ellipsis.circle",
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
}: TransactionRowProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  const { transaction, category } = entry;

  const inflow = isCashInflow(
    category.kind,
  );

  const icon =
    CATEGORY_ICONS[category.id] ??
    (inflow
      ? "arrow.down.left"
      : "arrow.up.right");

  const amount =
    `${inflow ? "+" : "−"}` +
    formatMoney(transaction.amount);

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        paddingVertical: spacing.md,
        minHeight: 64,
      }}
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
          {" · "}
          {formatTransactionDate(
            transaction.date,
          )}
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
    </View>
  );
}
