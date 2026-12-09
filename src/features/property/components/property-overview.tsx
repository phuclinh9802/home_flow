
import { View } from "react-native";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { SectionHeader } from "@/components/ui/section-header";
import { Separator } from "@/components/ui/separator";

import type { Property } from "@/domain/models/property";
import { formatMoney } from "@/domain/value-objects/money";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type PropertyOverviewProps = {
  property: Property;
  onEdit: () => void;
};

function formatPurchaseDate(
  date: string | null,
): string {
  if (date === null) {
    return "Not provided";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(
    new Date(`${date}T00:00:00Z`),
  );
}

export function PropertyOverview({
  property,
  onEdit,
}: PropertyOverviewProps) {
  const { colors, spacing, radius } =
    useHomeFlowTheme();

  const purchasePrice =
    property.purchasePrice === null
      ? "Not provided"
      : formatMoney(property.purchasePrice);

  return (
    <View style={{ gap: spacing.md }}>
      <SectionHeader
        title="Your property"
        actionLabel="Edit"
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
          <AppIcon
            name="house.fill"
            size={20}
            tone="primaryLight"
          />
        </View>

        <View style={{ flex: 1 }}>
          <AppText
            variant="caption"
            tone="textSecondary"
          >
            Original purchase price
          </AppText>

          <AppText variant="amount">
            {purchasePrice}
          </AppText>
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
          <AppIcon
            name="calendar"
            size={20}
            tone="primaryLight"
          />
        </View>

        <View style={{ flex: 1 }}>
          <AppText
            variant="caption"
            tone="textSecondary"
          >
            Purchase date
          </AppText>

          <AppText variant="amount">
            {formatPurchaseDate(
              property.purchaseDate,
            )}
          </AppText>
        </View>
      </View>
    </View>
  );
}
