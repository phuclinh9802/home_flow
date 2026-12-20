import { useTranslation } from "react-i18next";
import { View } from "react-native";

import { AppText } from "@/components/ui/app-text";
import { Separator } from "@/components/ui/separator";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

export function TransactionHistorySkeleton() {
  const { t } = useTranslation();
  const { colors, spacing, radius } = useHomeFlowTheme();

  return (
    <View
      accessibilityLabel={t("transactionHistory.loadingTransactions")}
      accessibilityState={{ busy: true }}
      style={{ gap: spacing.md }}
    >
      <AppText
        variant="caption"
        tone="textTertiary"
        accessibilityLiveRegion="polite"
      >
        {t("finance.loadingRecords")}
      </AppText>

      <View
        style={{
          width: 100,
          height: 10,
          borderRadius: radius.sm,
          backgroundColor: colors.surfaceSecondary,
        }}
      />

      {[0, 1, 2].map((index) => (
        <View key={index} style={{ gap: spacing.sm }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.md,
              minHeight: 48,
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: radius.full,
                backgroundColor: colors.surfaceSecondary,
              }}
            />

            <View
              style={{
                flex: 1,
                gap: spacing.sm,
              }}
            >
              <View
                style={{
                  width: "75%",
                  height: 12,
                  borderRadius: radius.sm,
                  backgroundColor: colors.surfaceSecondary,
                }}
              />

              <View
                style={{
                  width: "45%",
                  height: 8,
                  borderRadius: radius.sm,
                  backgroundColor: colors.surfaceSecondary,
                }}
              />
            </View>

            <View
              style={{
                width: 64,
                height: 12,
                borderRadius: radius.sm,
                backgroundColor: colors.surfaceSecondary,
              }}
            />
          </View>

          {index < 2 ? <Separator /> : null}
        </View>
      ))}
    </View>
  );
}
