
import { useState } from "react";
import { View } from "react-native";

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
        <View style={{ gap: spacing.xs }}>
          <AppText variant="label" tone="textSecondary">
            Welcome home
          </AppText>

          <AppText variant="h1">
            {property.name}
          </AppText>

          <AppText variant="body" tone="textSecondary">
            {property.address}
          </AppText>
        </View>

        {/* Monthly summary */}
        <Card
          variant="primary"
          style={{
            padding: spacing.xl,
            gap: spacing.md,
          }}
        >
          <AppText variant="label" tone="onPrimaryMuted">
            Monthly net cash outflow
          </AppText>

          <AppText variant="display" tone="onPrimary">
            $0.00
          </AppText>

          <AppText variant="caption" tone="onPrimaryMuted">
            No transactions recorded yet
          </AppText>
        </Card>

        {/* Financial metrics */}
        <View
          style={{
            flexDirection: "row",
            gap: spacing.md,
          }}
        >
          <Card style={{ flex: 1, gap: spacing.sm }}>
            <AppText variant="caption" tone="textSecondary">
              Expenses
            </AppText>

            <AppText variant="h2">
              $0.00
            </AppText>
          </Card>

          <Card style={{ flex: 1, gap: spacing.sm }}>
            <AppText variant="caption" tone="textSecondary">
              Rental income
            </AppText>

            <AppText variant="h2">
              $0.00
            </AppText>
          </Card>
        </View>

        <PropertyOverview
          property={property}
          onEdit={handleEdit}
        />
        {/* Recent activity */}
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
            <AppText variant="caption" tone="textSecondary">
              Your transactions will appear here.
            </AppText>
          </Card>
        </View>
      </View>
    </Screen>
  );
}
