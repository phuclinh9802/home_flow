import type { ComponentProps } from "react";
import { View } from "react-native";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { formatCalendarDate } from "@/domain/utils/date-conversion";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import type {
    TransactionDetail,
} from "../hooks/use-transaction-detail";

import {
    getTransactionKind,
    TRANSACTION_KIND_LABELS,
} from "../utils/transaction-kind";

type InformationRowProps = {
    icon: ComponentProps<typeof AppIcon>["name"];
    label: string;
    value: string;
};

type TransactionDetailInformationProps = {
    detail: TransactionDetail;
    propertyName: string;
};

function InformationRow({
    icon,
    label,
    value,
}: InformationRowProps) {
    const { spacing } = useHomeFlowTheme();

    return (
        <View
            style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
                minHeight: 44,
            }}
        >
            <AppIcon
                name={icon}
                size={18}
                tone="textSecondary"
            />

            <AppText
                variant="bodySmall"
                tone="textSecondary"
            >
                {label}
            </AppText>

            <AppText
                variant="bodySmall"
                style={{
                    flex: 1,
                    textAlign: "right",
                    fontWeight: "600",
                }}
            >
                {value}
            </AppText>
        </View>
    );
}

function formatAuditTimestamp(
    value: string,
): string {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Unavailable";
    }

    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    }).format(date);
}

export function TransactionDetailInformation({
    detail,
    propertyName,
}: TransactionDetailInformationProps) {
    const { spacing } = useHomeFlowTheme();

    const { transaction, category } = detail;

    const kind = getTransactionKind(category.kind);

    const notes = transaction.notes?.trim();

    return (
        <View style={{ gap: spacing.lg }}>
            <Card
                variant="outlined"
                style={{ gap: spacing.sm }}
            >
                <AppText
                    variant="overline"
                    tone="textSecondary"
                >
                    Transaction information
                </AppText>

                <InformationRow
                    icon="arrow.up.right"
                    label="Type"
                    value={TRANSACTION_KIND_LABELS[kind]}
                />

                <Separator />

                <InformationRow
                    icon="tag"
                    label="Category"
                    value={category.name}
                />

                <Separator />

                <InformationRow
                    icon="house"
                    label="Property"
                    value={propertyName}
                />

                <Separator />

                <InformationRow
                    icon="calendar"
                    label="Date"
                    value={formatCalendarDate(
                        transaction.date,
                    )}
                />
            </Card>

            <Card
                variant="outlined"
                style={{ gap: spacing.md }}
            >
                <View
                    style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: spacing.sm,
                    }}
                >
                    <AppIcon
                        name="doc.text"
                        size={18}
                        tone="textSecondary"
                    />

                    <AppText
                        variant="overline"
                        tone="textSecondary"
                    >
                        Notes
                    </AppText>
                </View>

                <AppText
                    variant="bodySmall"
                    tone={notes ? "text" : "textTertiary"}
                    style={{
                        fontStyle: notes
                            ? "normal"
                            : "italic",
                    }}
                >
                    {notes || "No notes added."}
                </AppText>
            </Card>

            <View
                style={{
                    gap: spacing.sm,
                    paddingHorizontal: spacing.xs,
                }}
            >
                <AuditRow
                    label="Recorded"
                    value={formatAuditTimestamp(
                        transaction.createdAt,
                    )}
                />

                <AuditRow
                    label="Last updated"
                    value={formatAuditTimestamp(
                        transaction.updatedAt,
                    )}
                />
            </View>
        </View>
    );
}

function AuditRow({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    const { spacing } = useHomeFlowTheme();

    return (
        <View
            style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
            }}
        >
            <AppText
                variant="caption"
                tone="textTertiary"
            >
                {label}
            </AppText>

            <AppText
                variant="caption"
                tone="textSecondary"
                style={{
                    flex: 1,
                    textAlign: "right",
                }}
            >
                {value}
            </AppText>
        </View>
    );
}