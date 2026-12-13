import { Fragment } from "react";
import { View } from "react-native";

import { AppText } from "@/components/ui/app-text";
import { Separator } from "@/components/ui/separator";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import type { TransactionDateGroup as DateGroup } from "../utils/transaction-history";

import { TransactionRow } from "./transaction-row";

type TransactionDateGroupProps = {
  group: DateGroup;
  onOpenTransaction: (transactionId: string) => void;
};

export function TransactionDateGroup({
  group,
  onOpenTransaction,
}: TransactionDateGroupProps) {
  const { spacing } = useHomeFlowTheme();

  return (
    <View style={{ gap: spacing.xs }}>
      <AppText
        variant="caption"
        tone="textTertiary"
        accessibilityRole="header"
        style={{
          fontWeight: "600",
          letterSpacing: 0.6,
          paddingBottom: spacing.xs,
        }}
      >
        {group.label.toUpperCase()}
      </AppText>

      <View>
        {group.entries.map((entry, index) => (
          <Fragment key={entry.transaction.id}>
            {index > 0 ? (
              <View
                style={{
                  marginLeft: 36 + spacing.md,
                }}
              >
                <Separator />
              </View>
            ) : null}

            <TransactionRow
              entry={entry}
              showDate={false}
              onPress={() => onOpenTransaction(entry.transaction.id)}
            />
          </Fragment>
        ))}
      </View>
    </View>
  );
}
