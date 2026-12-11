import { View } from "react-native";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";

import { formatCalendarDate } from "@/domain/utils/date-conversion";
import { formatMoney } from "@/domain/value-objects/money";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import type {
    TransactionDetail,
} from "../hooks/use-transaction-detail";

import { getCategoryIcon } from "../utils/category-icon";

import {
    getTransactionKind,
    TRANSACTION_KIND_LABELS,
} from "../utils/transaction-kind";

type TransactionDetailHeroProps = {
    detail: TransactionDetail;
};

export function TransactionDetailHero({
    detail,
}: TransactionDetailHeroProps) {
    const {
        colors,
        spacing,
        radius,
    } = useHomeFlowTheme();

    const { transaction, category } = detail;

    const kind = getTransactionKind(category.kind);

    const isInflow =
        category.kind === "income" ||
        category.kind === "reimbursement";

    const signedAmount =
        `${isInflow ? "+" : "−"}` +
        formatMoney(transaction.amount);

    return (
        <View
            style={{
                alignItems: "center",
                gap: spacing.sm,
                paddingVertical: spacing.xl,
            }}
        >
            <AppText
                variant="overline"
                tone="textSecondary"
            >
                {TRANSACTION_KIND_LABELS[kind]}
            </AppText>

            <View
                style={{
                    width: 64,
                    height: 64,
                    borderRadius: radius.full,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: isInflow
                        ? colors.successSoft
                        : colors.surfaceSecondary,
                }}
            >
                <AppIcon
                    name={getCategoryIcon(category)}
                    size={32}
                    tone={isInflow ? "success" : "primaryLight"}
                />
            </View>

            <View
                style={{
                    alignItems: "center",
                    gap: spacing.xs,
                }}
            >
                <AppText
                    variant="bodySmall"
                    tone="textSecondary"
                >
                    {category.name}
                </AppText>

                <AppText
                    variant="display"
                    style={{
                        color: isInflow
                            ? colors.success
                            : colors.text,
                        textAlign: "center",
                        fontVariant: ["tabular-nums"],
                    }}
                    accessibilityRole="header"
                >
                    {signedAmount}
                </AppText>
            </View>

            <View
                style={{
                    alignItems: "center",
                    gap: spacing.xs,
                }}
            >
                <AppText
                    variant="h3"
                    style={{
                        textAlign: "center",
                    }}
                >
                    {transaction.description}
                </AppText>

                <AppText
                    variant="bodySmall"
                    tone="textSecondary"
                >
                    {formatCalendarDate(transaction.date)}
                </AppText>
            </View>
        </View>
    );
}