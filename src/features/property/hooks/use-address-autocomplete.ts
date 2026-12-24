import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import { useAppServices } from "@/hooks/use-app-services";

import {
    AddressSearchController,
    type AddressSearchState,
} from "../utils/address-search-controller";

const IDLE_STATE: AddressSearchState = {
    status: "idle",
};

type SearchSnapshot = {
    controller: AddressSearchController;
    state: AddressSearchState;
};

export function useAddressAutocomplete(
    enabled = true,
) {
    const { addressSearchService } = useAppServices();

    const [snapshot, setSnapshot] =
        useState<SearchSnapshot | null>(null);

    const controllerRef =
        useRef<AddressSearchController | null>(null);

    useEffect(() => {
        if (!enabled || !addressSearchService) {
            return;
        }

        const controller = new AddressSearchController(
            addressSearchService,
            (state) => {
                setSnapshot({
                    controller,
                    state,
                });
            },
        );

        controllerRef.current = controller;

        return () => {
            controller.cancel();
            setSnapshot((previous) =>
                previous?.controller === controller
                    ? null
                    : previous,
            );

            if (controllerRef.current === controller) {
                controllerRef.current = null;
            }
        };
    }, [addressSearchService, enabled]);

    const search = useCallback(
        (query: string) => {
            if (!enabled || !addressSearchService) {
                return;
            }

            controllerRef.current?.search(query);
        },
        [enabled, addressSearchService],
    );

    const reset = useCallback(() => {
        controllerRef.current?.cancel();
        setSnapshot(null);
    }, []);

    const state =
        enabled &&
            addressSearchService !== null &&
            snapshot !== null
            ? snapshot.state
            : IDLE_STATE;

    return {
        isAvailable: addressSearchService !== null,
        state,
        search,
        reset,
    };
}
