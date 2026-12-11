
import type { ComponentProps } from "react";
import { View } from "react-native";

import { MotionPressable } from "@/components/motion/motion-pressable";
import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import {
    TRANSACTION_KINDS,
    TRANSACTION_KIND_LABELS,
    type TransactionKind,
} from "../utils/transaction-kind";

type IconName =
  ComponentProps<typeof AppIcon>["name"];

const KIND_ICONS: Record<
  TransactionKind,
  IconName
> = {
  expense: "arrow.up.right",
  income: "arrow.down.left",
  other: "wallet.pass.fill",
};

const KIND_DESCRIPTIONS: Record<
  TransactionKind,
  string
> = {
  expense:
    "Record the cost of owning and maintaining your home.",
  income:
    "Record rental income or utility reimbursements.",
  other:
    "Record principal and escrow payments separately from expenses.",
};

type TransactionKindSelectorProps = {
  value: TransactionKind;
  onChange: (kind: TransactionKind) => void;
  disabled?: boolean;
};

export function TransactionKindSelector({
  value,
  onChange,
  disabled = false,
}: TransactionKindSelectorProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  return (
    <View style={{ gap: spacing.md }}>
      <AppText variant="overline" tone="textSecondary">
        Transaction type
      </AppText>

      <View
        accessibilityRole="radiogroup"
        style={{
          flexDirection: "row",
          gap: spacing.sm,
        }}
      >
        {TRANSACTION_KINDS.map((kind) => {
          const isSelected = value === kind;

          return (
            <MotionPressable
              key={kind}
              accessibilityRole="radio"
              accessibilityLabel={
                TRANSACTION_KIND_LABELS[kind]
              }
              accessibilityState={{
                checked: isSelected,
                disabled,
              }}
              disabled={disabled}
              onPress={() => onChange(kind)}
              style={{
                flex: 1,
                minHeight: 84,
                padding: spacing.md,
                alignItems: "center",
                justifyContent: "center",
                gap: spacing.sm,
                borderRadius: radius.lg,
                borderWidth: 1,
                borderColor: isSelected
                  ? colors.primaryLight
                  : colors.border,
                backgroundColor: isSelected
                  ? colors.primarySoft
                  : colors.surface,
                opacity: disabled ? 0.6 : 1,
              }}
            >
              <AppIcon
                name={KIND_ICONS[kind]}
                size={24}
                tone={
                  isSelected
                    ? "primaryLight"
                    : "textSecondary"
                }
              />

              <AppText
                variant="label"
                tone={
                  isSelected
                    ? "text"
                    : "textSecondary"
                }
              >
                {TRANSACTION_KIND_LABELS[kind]}
              </AppText>
            </MotionPressable>
          );
        })}
      </View>

      <AppText
        variant="caption"
        tone="textSecondary"
      >
        {KIND_DESCRIPTIONS[value]}
      </AppText>
    </View>
  );
}
