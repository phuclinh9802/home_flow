import { View } from "react-native";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { SectionHeader } from "@/components/ui/section-header";
import { Separator } from "@/components/ui/separator";
import { useFormatters } from "@/localization/formatting";

import type { Property } from "@/domain/models/property";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useTranslation } from "react-i18next";

type PropertyOverviewProps = {
  property: Property;
  onEdit: () => void;
};

export function PropertyOverview({ property, onEdit }: PropertyOverviewProps) {
  const { colors, spacing, radius } = useHomeFlowTheme();

  const { t } = useTranslation();
  const { formatMoney, formatDate } = useFormatters();

  const purchasePrice =
    property.purchasePrice === null
      ? t("property.notProvided")
      : formatMoney(property.purchasePrice);

  return (
    <View style={{ gap: spacing.md }}>
      <SectionHeader
        title={t("home.yourProperty")}
        actionLabel={t("common.edit")}
        onAction={onEdit}
      />
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.md,
        }}
      >
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: radius.md,
            backgroundColor: colors.primarySoft,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <AppIcon name="house.fill" size={20} tone="primaryLight" />
        </View>

        <View style={{ flex: 1 }}>
          <AppText variant="caption" tone="textSecondary">
            {t("property.purchasePrice")}
          </AppText>

          <AppText variant="amount">{purchasePrice}</AppText>
        </View>
      </View>

      <Separator />

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.md,
        }}
      >
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: radius.md,
            backgroundColor: colors.primarySoft,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <AppIcon name="calendar" size={20} tone="primaryLight" />
        </View>

        <View style={{ flex: 1 }}>
          <AppText variant="caption" tone="textSecondary">
            {t("property.purchaseDate")}
          </AppText>

          <AppText variant="amount">
            {property.purchaseDate === null
              ? t("property.notProvided")
              : formatDate(property.purchaseDate, {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
          </AppText>
        </View>
      </View>
    </View>
  );
}
