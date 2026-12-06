import { useContext } from "react";

import { PropertyContext } from "@/providers/property-context";

export function useProperty() {
  const context = useContext(PropertyContext);

  if (context === null) {
    throw new Error(
      "useProperty must be used within PropertyProvider.",
    );
  }

  return context;
}
