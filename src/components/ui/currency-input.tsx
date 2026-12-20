import { useState, type ComponentProps } from "react";

import { useFormatters } from "@/localization/formatting";

import {
  formatCurrencyInputDisplay,
  getCurrencyInputPrefix,
  normalizeCurrencyInput,
} from "@/localization/formatting/currency-input-format";

import { AppInput } from "./app-input";

type CurrencyInputProps = Omit<
  ComponentProps<typeof AppInput>,
  "prefix" | "emphasis" | "keyboardType" | "value" | "onChangeText"
> & {
  value: string;
  onChangeText: (value: string) => void;
};

export function CurrencyInput({
  value,
  onChangeText,
  onFocus,
  onBlur,
  ...props
}: CurrencyInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const { locale } = useFormatters();

  return (
    <AppInput
      {...props}
      prefix={getCurrencyInputPrefix(locale)}
      emphasis="financial"
      keyboardType="decimal-pad"
      value={isFocused ? value : formatCurrencyInputDisplay(value, locale)}
      onChangeText={(nextValue) => {
        onChangeText(normalizeCurrencyInput(nextValue, locale));
      }}
      onFocus={(event) => {
        setIsFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setIsFocused(false);
        onBlur?.(event);
      }}
    />
  );
}
