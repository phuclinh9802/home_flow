
import { useRouter } from "expo-router";
import { useState } from "react";
import { View } from "react-native";

import { AnimatedEntrance } from "@/components/motion/animated-entrance";

import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { EmptyState } from "@/components/ui/empty-state";
import { QuickAction } from "@/components/ui/quick-action";
import { Screen } from "@/components/ui/screen";
import { SectionHeader } from "@/components/ui/section-header";
import { Separator } from "@/components/ui/separator";

import { HomePropertyIdentity } from "@/features/home/components/home-property-identity";

import { PropertyEditForm } from "@/features/property/components/property-edit-form";
import { PropertyLoadError } from "@/features/property/components/property-load-error";
import { PropertyLoading } from "@/features/property/components/property-loading";
import { PropertyOverview } from "@/features/property/components/property-overview";
import { PropertySetupForm } from "@/features/property/components/property-setup-form";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { useProperty } from "@/hooks/use-property";

function formatToday(): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());
}

function formatCurrentMonth(): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
  }).format(new Date());
}

export default function HomeScreen() {
  const router = useRouter();

  const { colors, spacing, radius } =
    useHomeFlowTheme();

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

  function handleOpenMoney(): void {
    router.navigate("/money");
  }

  function handleOpenForecast(): void {
    router.navigate("/forecast");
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

  return (
    <Screen>
      <View style={{ gap: spacing.section }}>

        {/* Dashboard identity */}
        <AnimatedEntrance index={0}>
          <View style={{ gap: spacing.xs }}>
            <AppText
              variant="overline"
              tone="textSecondary"
            >
              {formatToday()}
            </AppText>

            <AppText
              variant="h1"
              accessibilityRole="header"
            >
              Welcome home.
            </AppText>
          </View>
        </AnimatedEntrance>

        {/* Property identity */}
        <AnimatedEntrance index={1}>
          <HomePropertyIdentity
            property={property}
            onPress={handleEdit}
          />
        </AnimatedEntrance>

        {/* Financial overview */}
        <AnimatedEntrance index={2}>
          <View style={{ gap: spacing.lg }}>
            <View style={{ gap: spacing.xs }}>
              <AppText
                variant="overline"
                tone="textSecondary"
              >
                {formatCurrentMonth()} · Net cash outflow
              </AppText>

              <AppText variant="display">
                —
              </AppText>

              <AppText
                variant="bodySmall"
                tone="textSecondary"
              >
                Financial overview coming soon.
              </AppText>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: spacing.md,
                padding: spacing.md,
                backgroundColor: colors.primarySoft,
                borderRadius: radius.md,
              }}
            >
              <AppIcon
                name="chart.line.uptrend.xyaxis"
                size={22}
                tone="primaryLight"
              />

              <View
                style={{
                  flex: 1,
                  gap: spacing.xxs,
                }}
              >
                <AppText variant="label">
                  {"Understand your home's finances"}
                </AppText>

                <AppText
                  variant="caption"
                  tone="textSecondary"
                >
                  Track income, payments and the
                  cost of homeownership.
                </AppText>
              </View>
            </View>

            <Separator />

            <View
              style={{
                flexDirection: "row",
                gap: spacing.lg,
              }}
            >
              <View
                style={{
                  flex: 1,
                  gap: spacing.xs,
                }}
              >
                <AppText
                  variant="caption"
                  tone="textSecondary"
                >
                  Cash inflow
                </AppText>

                <AppText variant="metric">
                  —
                </AppText>
              </View>

              <Separator orientation="vertical" />

              <View
                style={{
                  flex: 1,
                  gap: spacing.xs,
                }}
              >
                <AppText
                  variant="caption"
                  tone="textSecondary"
                >
                  Cash outflow
                </AppText>

                <AppText variant="metric">
                  —
                </AppText>
              </View>
            </View>
          </View>
        </AnimatedEntrance>

        <Separator />

        {/* Quick navigation */}
        <AnimatedEntrance index={3}>
          <View style={{ gap: spacing.md }}>
            <SectionHeader title="Quick actions" />

            <View
              style={{
                flexDirection: "row",
                gap: spacing.sm,
              }}
            >
              <QuickAction
                label="Money"
                icon="wallet.bifold.fill"
                onPress={handleOpenMoney}
              />

              <QuickAction
                label="Forecast"
                icon="chart.line.uptrend.xyaxis"
                onPress={handleOpenForecast}
              />

              <QuickAction
                label="Property"
                icon="house.fill"
                onPress={handleEdit}
              />
            </View>
          </View>
        </AnimatedEntrance>

        <Separator />

        {/* Recent financial activity */}
        <AnimatedEntrance index={4}>
          <View style={{ gap: spacing.sm }}>
            <SectionHeader
              title="Recent activity"
              actionLabel="Money"
              onAction={handleOpenMoney}
            />

            <EmptyState
              icon="list.bullet.rectangle"
              title="Your financial timeline"
              description="Recorded expenses, rental income and other payments will appear here once financial tracking is connected."
            />
          </View>
        </AnimatedEntrance>

        <Separator />

        {/* Property information */}
        <AnimatedEntrance index={5}>
          <PropertyOverview
            property={property}
            onEdit={handleEdit}
          />
        </AnimatedEntrance>

        {/* Product signature */}
        <AnimatedEntrance index={6}>
          <View
            style={{
              alignItems: "center",
              gap: spacing.xs,
              paddingVertical: spacing.lg,
            }}
          >
            <AppIcon
              name="house"
              size={18}
              tone="textTertiary"
            />

            <AppText
              variant="overline"
              tone="textTertiary"
            >
              HomeFlow
            </AppText>

            <AppText
              variant="micro"
              tone="textTertiary"
            >
              Own better. Live better.
            </AppText>
          </View>
        </AnimatedEntrance>

      </View>
    </Screen>
  );
}
