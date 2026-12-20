import { createContext } from "react";

import type {
  CreatePropertyInput,
  UpdatePropertyInput,
} from "@/application/services/property.service";
import type { Property } from "@/domain/models/property";
import type { PropertyErrorTranslationKey } from "@/features/property/utils/property-error-message";

export type PropertyState =
  | { status: "loading" }
  | { status: "setup-required" }
  | { status: "ready"; property: Property }
  | {
      status: "error";
      message: PropertyErrorTranslationKey;
    };

export type PropertyContextValue = {
  state: PropertyState;
  isSaving: boolean;
  saveError: PropertyErrorTranslationKey | null;

  createProperty: (input: CreatePropertyInput) => Promise<void>;

  updateProperty: (input: UpdatePropertyInput) => Promise<boolean>;

  clearSaveError: () => void;

  reload: () => Promise<void>;
};

export const PropertyContext = createContext<PropertyContextValue | null>(null);
