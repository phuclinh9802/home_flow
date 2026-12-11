import { Fragment } from "react";
import { View } from "react-native";

import { AppText } from "@/components/ui/app-text";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import type {
    TransactionDateGroup as DateGroup,
} from "../utils/transaction-history";

import { TransactionRow } from "./transaction-row";

type TransactionDateGroupProps = {
  group: DateGroup;
  onOpenTransaction: (
    transactionId: string,
  ) => void;
};

export function TransactionDateGroup({
  group,
  onOpenTransaction,
}: TransactionDateGroupProps) {
  const { spacing } = useHomeFlowTheme();

  const count = group.entries.length;

  return (
    <View style={{ gap: spacing.sm }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: spacing.md,
          paddingHorizontal: spacing.xs,
        }}
      >
        <AppText
          variant="overline"
          tone="textSecondary"
          accessibilityRole="header"
          style={{ flex: 1 }}
        >
          {group.label.toUpperCase()}
        </AppText>

        <AppText
          variant="caption"
          tone="textTertiary"
        >
          {count} {count === 1 ? "record" : "records"}
        </AppText>
      </View>

      <Card
        variant="outlined"
        style={{
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.xs,
        }}
      >
        {group.entries.map((entry, index) => (
          <Fragment key={entry.transaction.id}>
            {index > 0 ? <Separator /> : null}

            <TransactionRow
              entry={entry}
              showDate={false}
              onPress={() =>
                onOpenTransaction(
                  entry.transaction.id,
                )
              }
            />
          </Fragment>
        ))}
      </Card>
    </View>
  );
}