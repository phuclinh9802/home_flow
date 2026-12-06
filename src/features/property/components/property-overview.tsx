import { AppText } from "@/components/ui/app-text";
import { Card } from "@/components/ui/card";
import type { Property } from "@/domain/models/property";
import { formatMoney } from "@/domain/value-objects/money";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { Pressable, View } from "react-native";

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
    const { colors, spacing } =
        useHomeFlowTheme();

    const purchasePrice =
        property.purchasePrice === null
            ? "Not provided"
            : formatMoney(property.purchasePrice);

    return (
        <View style={{ gap: spacing.md }}>
            <View
                style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: spacing.md,
                }}
            >
                <AppText variant="h3">
                    Property overview
                </AppText>

                <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Edit property"
                    onPress={onEdit}
                    hitSlop={8}
                    style={({ pressed }) => ({
                        minHeight: 44,
                        justifyContent: "center",
                        paddingHorizontal: spacing.sm,
                        opacity: pressed ? 0.6 : 1,
                    })}
                >
                    <AppText
                        variant="label"
                        tone="primaryLight"
                    >
                        Edit
                    </AppText>
                </Pressable>
            </View>


            <Card style={{ gap: spacing.lg }}>
                <View style={{ gap: spacing.sm }}>
                    <AppText
                        variant="caption"
                        tone="textSecondary"
                    >
                        Original purchase price
                    </AppText>

                    <AppText variant="h2">
                        {purchasePrice}
                    </AppText>
                </View>

                <View
                    style={{
                        height: 1,
                        backgroundColor: colors.border,
                    }}
                />

                <View
                    style={{
                        flexDirection: "row",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: spacing.md,
                    }}
                >
                    <AppText
                        variant="label"
                        tone="textSecondary"
                    >
                        Purchase date
                    </AppText>

                    <AppText variant="label">
                        {formatPurchaseDate(
                            property.purchaseDate,
                        )}
                    </AppText>
                </View>
            </Card>
        </View>
    );
}
