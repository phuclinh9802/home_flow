
import { useState } from "react";
import { View } from "react-native";

import { AnimatedEntrance } from "@/components/motion/animated-entrance";
import { AppText } from "@/components/ui/app-text";
import { Card } from "@/components/ui/card";
import { Screen } from "@/components/ui/screen";
import { PropertyEditForm } from "@/features/property/components/property-edit-form";
import { PropertyLoadError } from "@/features/property/components/property-load-error";
import { PropertyLoading } from "@/features/property/components/property-loading";
import { PropertyOverview } from "@/features/property/components/property-overview";
import { PropertySetupForm } from "@/features/property/components/property-setup-form";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";


export default function HomeScreen() {
  const { spacing } = useHomeFlowTheme();

  const {
    state,
    clearSaveError,
  } = useProperty();

  const [isEditing, setIsEditing] =
    useState(false);

  function handleEdit(): void {
    clearSaveError();
    setIsEditing(true);
  }

  function handleCloseEdit(): void {
    clearSaveError();
    setIsEditing(false);
  }

  if (state.status === "loading") {
    return <PropertyLoading />;
  }

  if (state.status === "error") {
    return <PropertyLoadError />;
  }

  if (state.status === "setup-required") {
    return <PropertySetupForm />;
  }

  const { property } = state;

  if (isEditing) {
    return (
      <PropertyEditForm
        key={property.id}
        property={property}
        onClose={handleCloseEdit}
      />
    );
  }

  // Keep the existing dashboard return below.
  return (
    <Screen>
      <View style={{ gap: spacing.xl }}>
        {/* Header */}
        <AnimatedEntrance index={0}>
          <View style={{ gap: spacing.xs }}>
            <AppText
              variant="label"
              tone="textSecondary"
            >
              Welcome home
            </AppText>

            <AppText variant="h1">
              {property.name}
            </AppText>

            <AppText
              variant="body"
              tone="textSecondary"
            >
              {property.address}
            </AppText>
          </View>
        </AnimatedEntrance>

        {/* Monthly summary */}
        <AnimatedEntrance index={1}>
          <Card
            variant="primary"
            style={{
              padding: spacing.xl,
              gap: spacing.md,
            }}
          >
            <AppText
              variant="label"
              tone="onPrimaryMuted"
            >
              Monthly net cash outflow
            </AppText>

            <AppText
              variant="display"
              tone="onPrimary"
            >
              $0.00
            </AppText>

            <AppText
              variant="caption"
              tone="onPrimaryMuted"
            >
              No transactions recorded yet
            </AppText>
          </Card>
        </AnimatedEntrance>

        {/* Financial metrics */}
        <View
          style={{
            flexDirection: "row",
            gap: spacing.md,
          }}
        >
          <AnimatedEntrance
            index={2}
            style={{ flex: 1 }}
          >
            <Card
              style={{
                flex: 1,
                gap: spacing.sm,
              }}
            >
              <AppText
                variant="caption"
                tone="textSecondary"
              >
                Expenses
              </AppText>

              <AppText variant="h2">
                $0.00
              </AppText>
            </Card>
          </AnimatedEntrance>

          <AnimatedEntrance
            index={3}
            style={{ flex: 1 }}
          >
            <Card
              style={{
                flex: 1,
                gap: spacing.sm,
              }}
            >
              <AppText
                variant="caption"
                tone="textSecondary"
              >
                Rental income
              </AppText>

              <AppText variant="h2">
                $0.00
              </AppText>
            </Card>
          </AnimatedEntrance>
        </View>

        {/* Property overview */}
        <AnimatedEntrance index={4}>
          <PropertyOverview
            property={property}
            onEdit={handleEdit}
          />
        </AnimatedEntrance>

        {/* Recent activity */}
        <AnimatedEntrance index={5}>
          <View style={{ gap: spacing.md }}>
            <AppText variant="h3">
              Recent activity
            </AppText>

            <Card
              variant="outlined"
              style={{
                padding: spacing.xl,
                alignItems: "center",
              }}
            >
              <AppText
                variant="caption"
                tone="textSecondary"
              >
                Your transactions will appear here.
              </AppText>
            </Card>
          </View>
        </AnimatedEntrance>
      </View>
    </Screen>
  );

}
