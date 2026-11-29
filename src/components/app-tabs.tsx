import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";
import { NativeTabs } from "expo-router/native-tabs";

export default function AppTabs() {
  const { colors, isDark } = useHomeFlowTheme();

  return (
    <NativeTabs
      tintColor={isDark ? colors.accent : colors.primary}
      backgroundColor={colors.surface}
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>
          Home
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="house.fill"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="money">
        <NativeTabs.Trigger.Label>
          Money
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="wallet.bifold.fill"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="forecast">
        <NativeTabs.Trigger.Label>
          Forecast
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="chart.line.uptrend.xyaxis"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="projects">
        <NativeTabs.Trigger.Label>
          Projects
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="hammer.fill"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="services">
        <NativeTabs.Trigger.Label>
          Services
        </NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf="wrench.and.screwdriver.fill"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}