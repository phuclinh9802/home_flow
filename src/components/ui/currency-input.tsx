
import { useState, type ComponentProps } from "react";

import {
    formatMoney,
    fromDollars,
} from "@/domain/value-objects/money";

import { AppInput } from "./app-input";

type CurrencyInputProps = Omit<
  ComponentProps<typeof AppInput>,
  | "prefix"
  | "emphasis"
  | "keyboardType"
  | "value"
  | "onChangeText"
> & {
  value: string;
  onChangeText: (value: string) => void;
};

function formatDisplayValue(value: string): string {
  if (value.trim() === "") {
    return "";
  }

  try {
    return formatMoney(
      fromDollars(value),
    ).replace(/^\$/, "");
  } catch {
    return value;
  }
}

export function CurrencyInput({
  value,
  onChangeText,
  onFocus,
  onBlur,
  ...props
}: CurrencyInputProps) {
  const [isFocused, setIsFocused] =
    useState(false);

  return (
    <AppInput
      {...props}
      prefix="$"
      emphasis="financial"
      keyboardType="decimal-pad"
      value={
        isFocused
          ? value
          : formatDisplayValue(value)
      }
      onChangeText={onChangeText}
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
