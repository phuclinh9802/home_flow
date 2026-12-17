
import { useRouter } from "expo-router";
import {
  Pressable,
  View,
} from "react-native";

import { AnimatedEntrance } from "@/components/motion/animated-entrance";
import { useTranslation } from "react-i18next";

import { AppButton } from "@/components/ui/app-button";
import { AppIcon } from "@/components/ui/app-icon";
import { AppText } from "@/components/ui/app-text";
import { QuickAction } from "@/components/ui/quick-action";
import { Screen } from "@/components/ui/screen";
import { SectionHeader } from "@/components/ui/section-header";
import { Separator } from "@/components/ui/separator";
import { useFinancialDashboard } from "@/features/finance/hooks/use-financial-dashboard";
import { HomeFinancialOverview } from "@/features/home/components/home-financial-overview";
import { HomePropertyIdentity } from "@/features/home/components/home-property-identity";
import { HomeRecentActivity } from "@/features/home/components/home-recent-activity";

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



export default function HomeScreen() {
  const router = useRouter();

  const { colors, spacing, radius } =
    useHomeFlowTheme();

  const { t } = useTranslation();

  const {
    state,
    clearSaveError,
  } = useProperty();


  const propertyId =
    state.status === "ready"
      ? state.property.id
      : null;

  const {
    state: financialState,
    month,
    refresh,
  } = useFinancialDashboard(propertyId);

  function handleOpenSettings(): void {
    router.push("/settings/preferences");
  }

  function handleCreateTransaction(): void {
    router.push("/transaction/create");
  }

  function handleEdit(): void {
    clearSaveError();
    router.push("/property/edit");
  }

  function handleOpenMoney(): void {
    router.navigate("/money");
  }

  function handleOpenForecast(): void {
    router.navigate("/forecast");
  }

  function handleOpenTransaction(
    transactionId: string,
  ): void {
    router.push({
      pathname: "/transaction/[id]",
      params: {
        id: transactionId,
      },
    });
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

  return (
    <Screen>
      <View style={{ gap: spacing.section }}>

        {/* Dashboard identity */}
        <AnimatedEntrance index={0}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: spacing.md,
            }}
          >
            <View
              style={{
                flex: 1,
                gap: spacing.xs,
              }}
            >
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
                {t("home.welcome")}
              </AppText>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("settings.title")}
              onPress={handleOpenSettings}
              style={({ pressed }) => ({
                width: 44,
                height: 44,
                borderRadius: radius.full,
                backgroundColor: colors.surfaceSecondary,
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.65 : 1,
              })}
            >
              <AppIcon
                name="gearshape"
                size={22}
                tone="accent"
              />
            </Pressable>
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
            <HomeFinancialOverview
              state={financialState}
              month={month}
              onRetry={refresh}
            />

            <AppButton
              label={`+ ${t("finance.addTransaction")}`}
              shape="pill"
              onPress={handleCreateTransaction}
            />
          </View>
        </AnimatedEntrance>

        <Separator />

        {/* Quick navigation */}
        <AnimatedEntrance index={3}>
          <View style={{ gap: spacing.md }}>
            <SectionHeader title={t("home.quickActions")} />

            <View
              style={{
                flexDirection: "row",
                gap: spacing.sm,
              }}
            >
              <QuickAction
                label={t("navigation.money")}
                icon="wallet.bifold.fill"
                onPress={handleOpenMoney}
              />

              <QuickAction
                label={t("navigation.forecast")}
                icon="chart.line.uptrend.xyaxis"
                onPress={handleOpenForecast}
              />

              <QuickAction
                label={t("home.property")}
                icon="house.fill"
                onPress={handleEdit}
              />
            </View>
          </View>
        </AnimatedEntrance>

        <Separator />

        {/* Recent financial activity */}
        <AnimatedEntrance index={4}>
          <HomeRecentActivity
            state={financialState}
            onOpenMoney={handleOpenMoney}
            onOpenTransaction={handleOpenTransaction}
          />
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
              {t("home.tagline")}
            </AppText>
          </View>
        </AnimatedEntrance>

      </View>
    </Screen>
  );
}
