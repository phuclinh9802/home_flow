import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, View } from "react-native";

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
  const { spacing } = useHomeFlowTheme();

  const {
    isAvailable,
    state,
    search,
    reset,
  } = useAddressAutocomplete();

  const [manualEntry, setManualEntry] =
    useState(false);

  function handleChangeText(
    nextValue: string,
  ): void {
    if (!editable) {
      return;
    }

    onChangeText(nextValue);

    if (isAvailable && !manualEntry) {
      search(nextValue);
    }
  }

  function handleSelect(
    suggestion: AddressSuggestion,
  ): void {
    if (!editable) {
      return;
    }

    reset();

    onChangeText(suggestion.label);

    Keyboard.dismiss();
  }

  function handleManualEntry(): void {
    if (!editable) {
      return;
    }

    setManualEntry(true);
    reset();
  }

  function handleFocus(): void {
    setManualEntry(false);
  }

  function handleRetry(): void {
    if (!editable || !isAvailable || manualEntry) {
      return;
    }

    search(value);
  }

  return (
    <View style={{ gap: spacing.sm }}>
      <AppInput
        label={t("property.address")}
        icon="mappin.and.ellipse"
        variant="underline"
        required
        value={value}
        onChangeText={handleChangeText}
        onFocus={handleFocus}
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

      {isAvailable && !manualEntry ? (
        <AddressSuggestions
          state={state}
          onSelect={handleSelect}
          onManualEntry={handleManualEntry}
          onRetry={handleRetry}
          disabled={!editable}
        />
      ) : null}

      {isAvailable ? (
        <AppText
          variant="caption"
          tone="textTertiary"
        >
          {t("property.addressSearch.privacyNotice")}
        </AppText>
      ) : null}
    </View>
  );
}
