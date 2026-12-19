import type { ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { formatCalendarDate } from "@/domain/utils/date-conversion";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import type { TransactionDetail } from "../hooks/use-transaction-detail";

import { getCategoryDisplayName } from "../utils/category-display-name";
import { getTransactionKind } from "../utils/transaction-kind";

type InformationRowProps = {
  icon: ComponentProps<typeof AppIcon>["name"];
  label: string;
  value: string;
};

type TransactionDetailInformationProps = {
  detail: TransactionDetail;
  propertyName: string;
};

function InformationRow({ icon, label, value }: InformationRowProps) {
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
      <AppIcon name={icon} size={18} tone="textSecondary" />

      <AppText variant="bodySmall" tone="textSecondary">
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

function formatAuditTimestamp(value: string, unavailable: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return unavailable;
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
  const { t } = useTranslation();
  const { spacing } = useHomeFlowTheme();

  const { transaction, category } = detail;

  const kind = getTransactionKind(category.kind);

  const notes = transaction.notes?.trim();

  return (
    <View style={{ gap: spacing.lg }}>
      <Card variant="outlined" style={{ gap: spacing.sm }}>
        <AppText variant="overline" tone="textSecondary">
          {t("transactionDetail.information")}
        </AppText>

        <InformationRow
          icon="arrow.up.right"
          label={t("transactionDetail.type")}
          value={t(`transactionKinds.${kind}`)}
        />

        <Separator />

        <InformationRow
          icon="tag"
          label={t("transactionDetail.category")}
          value={getCategoryDisplayName(category, t)}
        />

        <Separator />

        <InformationRow
          icon="house"
          label={t("transactionDetail.property")}
          value={propertyName}
        />

        <Separator />

        <InformationRow
          icon="calendar"
          label={t("transactionDetail.date")}
          value={formatCalendarDate(transaction.date)}
        />
      </Card>

      <Card variant="outlined" style={{ gap: spacing.md }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
          }}
        >
          <AppIcon name="doc.text" size={18} tone="textSecondary" />

          <AppText variant="overline" tone="textSecondary">
            {t("transactionDetail.notes")}
          </AppText>
        </View>

        <AppText
          variant="bodySmall"
          tone={notes ? "text" : "textTertiary"}
          style={{
            fontStyle: notes ? "normal" : "italic",
          }}
        >
          {notes || t("transactionDetail.noNotes")}
        </AppText>
      </Card>

      <View
        style={{
          gap: spacing.sm,
          paddingHorizontal: spacing.xs,
        }}
      >
        <AuditRow
          label={t("transactionDetail.createdAt")}
          value={formatAuditTimestamp(
            transaction.createdAt,
            t("common.unavailable"),
          )}
        />

        <AuditRow
          label={t("transactionDetail.updatedAt")}
          value={formatAuditTimestamp(
            transaction.updatedAt,
            t("common.unavailable"),
          )}
        />
      </View>
    </View>
  );
}

function AuditRow({ label, value }: { label: string; value: string }) {
  const { spacing } = useHomeFlowTheme();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
      }}
    >
      <AppText variant="caption" tone="textTertiary">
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
