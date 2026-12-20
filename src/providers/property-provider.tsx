import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type {
  CreatePropertyInput,
  PropertyService,
  UpdatePropertyInput,
} from "@/application/services/property.service";
import {
  getPropertyErrorTranslationKey,
  type PropertyErrorTranslationKey,
} from "@/features/property/utils/property-error-message";
import { useAppServices } from "@/hooks/use-app-services";

import { PropertyContext, type PropertyState } from "./property-context";

type PropertyProviderProps = {
  children: ReactNode;
};

const MULTIPLE_PROPERTIES_MESSAGE =
  "property.errors.multipleProperties" as const;

async function readPropertyState(
  propertyService: PropertyService,
): Promise<PropertyState> {
  try {
    const properties = await propertyService.getProperties();

    if (properties.length === 0) {
      return { status: "setup-required" };
    }

    if (properties.length === 1) {
      return {
        status: "ready",
        property: properties[0],
      };
    }

    return {
      status: "error",
      message: MULTIPLE_PROPERTIES_MESSAGE,
    };
  } catch (error) {
    if (__DEV__) {
      console.warn("Unable to load property:", error);
    }

    return {
      status: "error",
      message: "property.errors.loadFailed",
    };
  }
}

export function PropertyProvider({ children }: PropertyProviderProps) {
  const { propertyService } = useAppServices();

  const [state, setState] = useState<PropertyState>({
    status: "loading",
  });

  const [isSaving, setIsSaving] = useState(false);

  const [saveError, setSaveError] =
    useState<PropertyErrorTranslationKey | null>(null);

  const operationInProgress = useRef(false);

  useEffect(() => {
    let cancelled = false;

    operationInProgress.current = true;

    void readPropertyState(propertyService).then((nextState) => {
      if (cancelled) {
        return;
      }

      setState(nextState);
      operationInProgress.current = false;
    });

    return () => {
      cancelled = true;
    };
  }, [propertyService]);

  const reload = useCallback(async (): Promise<void> => {
    if (operationInProgress.current) {
      return;
    }

    operationInProgress.current = true;

    setState({ status: "loading" });
    setSaveError(null);

    try {
      const nextState = await readPropertyState(propertyService);

      setState(nextState);
    } finally {
      operationInProgress.current = false;
    }
  }, [propertyService]);

  const createProperty = useCallback(
    async (input: CreatePropertyInput): Promise<void> => {
      if (operationInProgress.current || state.status !== "setup-required") {
        return;
      }

      operationInProgress.current = true;

      setIsSaving(true);
      setSaveError(null);

      try {
        const existing = await propertyService.getProperties();

        if (existing.length === 1) {
          setState({
            status: "ready",
            property: existing[0],
          });

          return;
        }

        if (existing.length > 1) {
          setState({
            status: "error",
            message: MULTIPLE_PROPERTIES_MESSAGE,
          });

          return;
        }

        const property = await propertyService.createProperty(input);

        setState({
          status: "ready",
          property,
        });
      } catch (error) {
        if (__DEV__) {
          console.warn("Unable to create property:", error);
        }

        setSaveError(getPropertyErrorTranslationKey(error, "create"));
      } finally {
        operationInProgress.current = false;
        setIsSaving(false);
      }
    },
    [propertyService, state.status],
  );

  const updateProperty = useCallback(
    async (input: UpdatePropertyInput): Promise<boolean> => {
      if (operationInProgress.current || state.status !== "ready") {
        return false;
      }

      operationInProgress.current = true;

      setIsSaving(true);
      setSaveError(null);

      try {
        const updatedProperty = await propertyService.updateProperty(
          state.property.id,
          input,
        );

        setState({
          status: "ready",
          property: updatedProperty,
        });

        return true;
      } catch (error) {
        if (__DEV__) {
          console.warn("Unable to update property:", error);
        }

        setSaveError(getPropertyErrorTranslationKey(error, "update"));

        return false;
      } finally {
        operationInProgress.current = false;
        setIsSaving(false);
      }
    },
    [propertyService, state],
  );

  const clearSaveError = useCallback(() => {
    setSaveError(null);
  }, []);

  return (
    <PropertyContext.Provider
      value={{
        state,
        isSaving,
        saveError,
        createProperty,
        updateProperty,
        clearSaveError,
        reload,
      }}
    >
      {children}
    </PropertyContext.Provider>
  );
}
