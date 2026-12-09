
import {
    StyleSheet,
    View,
    type StyleProp,
    type ViewStyle,
} from "react-native";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

type SeparatorProps = {
  orientation?: "horizontal" | "vertical";
  style?: StyleProp<ViewStyle>;
};

export function Separator({
  orientation = "horizontal",
  style,
}: SeparatorProps) {
  const { colors } = useHomeFlowTheme();

  const isHorizontal =
    orientation === "horizontal";

  return (
    <View
      accessible={false}
      style={[
        {
          backgroundColor: colors.separator,
          alignSelf: "stretch",
          width: isHorizontal
            ? undefined
            : StyleSheet.hairlineWidth,
          height: isHorizontal
            ? StyleSheet.hairlineWidth
            : undefined,
        },
        style,
      ]}
    />
  );
}
