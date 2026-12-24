import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import type { AddressSearchService } from "@/application/services/address-search.service";

import { useAppServices } from "@/hooks/use-app-services";

import {
    AddressSearchController,
    type AddressSearchState,
} from "../utils/address-search-controller";

const IDLE_STATE: AddressSearchState = {
  status: "idle",
};

type SearchSnapshot = {
  service: AddressSearchService | null;
  state: AddressSearchState;
};

export function useAddressAutocomplete() {
  const { addressSearchService } = useAppServices();

  const [snapshot, setSnapshot] =
    useState<SearchSnapshot>({
      service: addressSearchService,
      state: IDLE_STATE,
    });

  const controllerRef =
    useRef<AddressSearchController | null>(null);

  useEffect(() => {
    if (!addressSearchService) {
      return;
    }

    const controller = new AddressSearchController(
      addressSearchService,
      (state) => {
        setSnapshot({
          service: addressSearchService,
          state,
        });
      },
    );

    controllerRef.current = controller;

    return () => {
      controller.cancel();
      controllerRef.current = null;
    };
  }, [addressSearchService]);

  const search = useCallback((query: string) => {
    controllerRef.current?.search(query);
  }, []);

  const reset = useCallback(() => {
    controllerRef.current?.cancel();

    setSnapshot({
      service: addressSearchService,
      state: IDLE_STATE,
    });
  }, [addressSearchService]);

  const state =
    addressSearchService !== null &&
    snapshot.service === addressSearchService
      ? snapshot.state
      : IDLE_STATE;

  return {
    isAvailable: addressSearchService !== null,
    state,
    search,
    reset,
  };
}
