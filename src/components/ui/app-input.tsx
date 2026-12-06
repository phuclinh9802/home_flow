import { useState } from "react";
import {
    TextInput,
    View,
    type TextInputProps,
} from "react-native";

import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { AppText } from "./app-text";

type AppInputProps = TextInputProps & {
  label: string;
  required?: boolean;
  helperText?: string;
  error?: string;
  prefix?: string;
};

export function AppInput({
  label,
  required = false,
  helperText,
  error,
  prefix,
  editable = true,
  style,
  onFocus,
  onBlur,
  ...props
}: AppInputProps) {
  const {
    colors,
    spacing,
    radius,
    typography,
  } = useHomeFlowTheme();

  const [isFocused, setIsFocused] = useState(false);

  const borderColor = error
    ? colors.error
    : isFocused
      ? colors.primaryLight
      : colors.border;

  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="label">
        {label}
        {required ? " *" : ""}
      </AppText>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.sm,
          minHeight: 52,
          paddingHorizontal: spacing.lg,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor,
          borderRadius: radius.md,
          opacity: editable ? 1 : 0.6,
        }}
      >
        {prefix ? (
          <AppText tone="textSecondary">
            {prefix}
          </AppText>
        ) : null}

        <TextInput
          {...props}
          editable={editable}
          accessibilityLabel={
            props.accessibilityLabel ??
            `${label}${required ? ", required" : ""}`
          }
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.primaryLight}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={[
            {
              flex: 1,
              minHeight: 50,
              paddingVertical: spacing.md,
              fontSize: typography.body.fontSize,
              color: colors.text,
            },
            style,
          ]}
        />
      </View>

      {error ? (
        <AppText variant="caption" tone="error">
          {error}
        </AppText>
      ) : helperText ? (
        <AppText
          variant="caption"
          tone="textSecondary"
        >
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}
