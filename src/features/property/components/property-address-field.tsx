import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
    Keyboard,
    Switch,
    View,
} from "react-native";

import type { AddressSuggestion } from "@/application/ports/address-search-provider";
import { AppInput } from "@/components/ui/app-input";
import { AppText } from "@/components/ui/app-text";
import { useHomeFlowTheme } from "@/hooks/use-homeflow-theme";

import { useAddressAutocomplete } from "../hooks/use-address-autocomplete";
import { AddressSuggestions } from "./address-suggestions";

type PropertyAddressFieldProps = {
  value: string;
  onChangeText: (value: string) => void;
  editable?: boolean;
};

export function PropertyAddressField({
  value,
  onChangeText,
  editable = true,
}: PropertyAddressFieldProps) {
  const { t } = useTranslation();
  const { colors, spacing } = useHomeFlowTheme();

  const [searchEnabled, setSearchEnabled] =
    useState(false);

  const {
    isAvailable,
    state,
    search,
    reset,
  } = useAddressAutocomplete(
    searchEnabled && editable,
  );

  function handleSearchPreference(
    enabled: boolean,
  ): void {
    if (!editable || !isAvailable) {
      return;
    }

    reset();
    setSearchEnabled(enabled);
  }

  function handleChangeText(
    nextValue: string,
  ): void {
    if (!editable) {
      return;
    }

    onChangeText(nextValue);

    if (isAvailable && searchEnabled) {
      search(nextValue);
    }
  }

  function handleSelect(
    suggestion: AddressSuggestion,
  ): void {
    if (
      !editable ||
      !isAvailable ||
      !searchEnabled
    ) {
      return;
    }

    reset();
    onChangeText(suggestion.label);

    Keyboard.dismiss();
  }

  function handleManualEntry(): void {
    handleSearchPreference(false);
  }

  function handleRetry(): void {
    if (
      !editable ||
      !isAvailable ||
      !searchEnabled
    ) {
      return;
    }

    search(value);
  }

  return (
    <View style={{ gap: spacing.sm }}>
      {isAvailable ? (
        <View style={{ gap: spacing.xs }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.md,
              minHeight: 44,
            }}
          >
            <AppText
              variant="bodySmall"
              style={{ flex: 1 }}
            >
              {t(
                "property.addressSearch.onlineSuggestions",
              )}
            </AppText>

            <Switch
              value={searchEnabled}
              onValueChange={handleSearchPreference}
              disabled={!editable}
              accessibilityLabel={t(
                "property.addressSearch.onlineSuggestions",
              )}
              trackColor={{
                false: colors.border,
                true: colors.primaryLight,
              }}
              ios_backgroundColor={colors.border}
            />
          </View>

          <AppText
            variant="caption"
            tone="textSecondary"
          >
            {t(
              searchEnabled
                ? "property.addressSearch.privacyNotice"
                : "property.addressSearch.manualModeHint",
            )}
          </AppText>
        </View>
      ) : null}

      <AppInput
        label={t("property.address")}
        icon="mappin.and.ellipse"
        variant="underline"
        required
        value={value}
        onChangeText={handleChangeText}
        placeholder={t("property.addressPlaceholder")}
        autoCapitalize="words"
        autoCorrect={false}
        maxLength={500}
        editable={editable}
        multiline
        style={{
          minHeight: 44,
          textAlignVertical: "top",
        }}
      />

      {isAvailable && searchEnabled && editable ? (
        <AddressSuggestions
          state={state}
          onSelect={handleSelect}
          onManualEntry={handleManualEntry}
          onRetry={handleRetry}
        />
      ) : null}
    </View>
  );
}
