import { useContext } from "react";

import { LocalizationContext } from "@/providers/localization-context";

export function useLanguage() {
  const context = useContext(
    LocalizationContext,
  );

  if (context === null) {
    throw new Error(
      "useLanguage must be used within LocalizationProvider.",
    );
  }

  return context;
}