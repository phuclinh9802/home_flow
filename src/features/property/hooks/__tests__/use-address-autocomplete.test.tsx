import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    jest,
} from "@jest/globals";

import {
    act,
    cleanup,
    renderHook,
} from "@testing-library/react-native";

import type {
    AddressSearchProviderPort,
    AddressSuggestion,
} from "@/application/ports/address-search-provider";

import {
    AddressSearchService,
} from "@/application/services/address-search.service";

import {
    ADDRESS_SEARCH_DEBOUNCE_MS,
} from "../../utils/address-search-controller";

import {
    useAddressAutocomplete,
} from "../use-address-autocomplete";

let mockAddressSearchService: AddressSearchService | null;

jest.mock("@/hooks/use-app-services", () => ({
    useAppServices: () => ({
        addressSearchService: mockAddressSearchService,
    }),
}));

const suggestion: AddressSuggestion = {
    id: "address-1",
    label: "1100 Congress Avenue, Austin, TX",
    primaryText: "1100 Congress Avenue",
    secondaryText: "Austin, TX",
};

function createDeferred<T>() {
    let resolve!: (value: T) => void;
    let reject!: (reason: unknown) => void;

    const promise = new Promise<T>((res, rej) => {
        resolve = res;
        reject = rej;
    });

    return {
        promise,
        resolve,
        reject,
    };
}

async function advanceDebounce() {
    await act(async () => {
        await jest.advanceTimersByTimeAsync(
            ADDRESS_SEARCH_DEBOUNCE_MS,
        );
    });
}

describe("useAddressAutocomplete", () => {
    const providerSearch =
        jest.fn<AddressSearchProviderPort["search"]>();

    beforeEach(() => {
        jest.useFakeTimers();

        providerSearch.mockReset();
        providerSearch.mockResolvedValue([suggestion]);

        mockAddressSearchService =
            new AddressSearchService({
                search: providerSearch,
            });
    });

    afterEach(async () => {
        try {
            await cleanup();
        } finally {
            jest.clearAllTimers();
            jest.useRealTimers();
        }
    });

    it("returns idle state without searching on mount", async () => {
        const { result } = await renderHook(
            () => useAddressAutocomplete(),
        );

        expect(result.current.isAvailable).toBe(true);
        expect(result.current.state).toEqual({
            status: "idle",
        });

        await advanceDebounce();

        expect(providerSearch).not.toHaveBeenCalled();
    });

    it("supports missing address search configuration", async () => {
        mockAddressSearchService = null;

        const { result } = await renderHook(
            () => useAddressAutocomplete(),
        );

        expect(result.current.isAvailable).toBe(false);

        await act(async () => {
            result.current.search("Austin");
        });

        await advanceDebounce();

        expect(result.current.state.status).toBe("idle");
        expect(providerSearch).not.toHaveBeenCalled();
    });

    it("does not search when disabled", async () => {
        const { result } = await renderHook(
            () => useAddressAutocomplete(false),
        );

        expect(result.current.isAvailable).toBe(true);

        await act(async () => {
            result.current.search("Austin");
        });

        await advanceDebounce();

        expect(result.current.state.status).toBe("idle");
        expect(providerSearch).not.toHaveBeenCalled();
    });

    it("does not automatically search when enabled", async () => {
        const { result, rerender } = await renderHook(
    ({ enabled }: { enabled: boolean }) =>
        useAddressAutocomplete(enabled),
            {
                initialProps: {
                    enabled: false,
                },
            },
        );

        await rerender({ enabled: true });
        await advanceDebounce();

        expect(result.current.state.status).toBe("idle");
        expect(providerSearch).not.toHaveBeenCalled();
    });

    it("transitions through waiting, loading and success", async () => {
        const deferred =
            createDeferred<readonly AddressSuggestion[]>();

        providerSearch.mockReturnValueOnce(
            deferred.promise,
        );

        const { result } = await renderHook(
            () => useAddressAutocomplete(),
        );

        await act(async () => {
            result.current.search("  Austin   Texas  ");
        });

        expect(result.current.state.status).toBe("waiting");
        expect(providerSearch).not.toHaveBeenCalled();

        await advanceDebounce();

        expect(result.current.state.status).toBe("loading");

        expect(providerSearch).toHaveBeenCalledTimes(1);

        expect(providerSearch).toHaveBeenCalledWith(
            expect.objectContaining({
                query: "Austin Texas",
                limit: 5,
            }),
        );

        await act(async () => {
            deferred.resolve([suggestion]);
        });

        expect(result.current.state).toEqual({
            status: "success",
            suggestions: [suggestion],
        });
    });

    it("cancels pending work when reset", async () => {
        const { result } = await renderHook(
            () => useAddressAutocomplete(),
        );

        await act(async () => {
            result.current.search("Austin");
        });

        expect(result.current.state.status).toBe("waiting");

        await act(async () => {
            result.current.reset();
        });

        await advanceDebounce();

        expect(result.current.state.status).toBe("idle");
        expect(providerSearch).not.toHaveBeenCalled();
    });

    it("cancels active requests when disabled", async () => {
        const deferred =
            createDeferred<readonly AddressSuggestion[]>();

        providerSearch.mockReturnValueOnce(
            deferred.promise,
        );

        const { result, rerender } = await renderHook(
    ({ enabled }: { enabled: boolean }) =>
        useAddressAutocomplete(enabled),
            {
                initialProps: {
                    enabled: true,
                },
            },
        );

        await act(async () => {
            result.current.search("Austin");
        });

        await advanceDebounce();

        const signal =
            providerSearch.mock.calls[0][0].signal;

        expect(signal?.aborted).toBe(false);

        await rerender({ enabled: false });

        expect(signal?.aborted).toBe(true);
        expect(result.current.state.status).toBe("idle");

        await act(async () => {
            deferred.resolve([suggestion]);
        });

        expect(result.current.state.status).toBe("idle");
    });

    it("does not restore stale results when re-enabled", async () => {
        const { result, rerender } = await renderHook(
    ({ enabled }: { enabled: boolean }) =>
        useAddressAutocomplete(enabled),
            {
                initialProps: {
                    enabled: true,
                },
            },
        );

        await act(async () => {
            result.current.search("Austin");
        });

        await advanceDebounce();

        expect(result.current.state.status).toBe("success");

        await rerender({ enabled: false });

        expect(result.current.state.status).toBe("idle");

        await rerender({ enabled: true });

        expect(result.current.state.status).toBe("idle");

        await advanceDebounce();

        expect(providerSearch).toHaveBeenCalledTimes(1);
    });

    it("cancels active requests on unmount", async () => {
        const deferred =
            createDeferred<readonly AddressSuggestion[]>();

        providerSearch.mockReturnValueOnce(
            deferred.promise,
        );

        const { result, unmount } = await renderHook(
            () => useAddressAutocomplete(),
        );

        await act(async () => {
            result.current.search("Austin");
        });

        await advanceDebounce();

        const signal =
            providerSearch.mock.calls[0][0].signal;

        expect(signal?.aborted).toBe(false);

        await unmount();

        expect(signal?.aborted).toBe(true);

        await act(async () => {
            deferred.resolve([suggestion]);
        });
    });

    it("cancels old requests when the service changes", async () => {
        const deferred =
            createDeferred<readonly AddressSuggestion[]>();

        providerSearch.mockReturnValueOnce(
            deferred.promise,
        );

        const { result, rerender } = await renderHook(
            () => useAddressAutocomplete(),
        );

        await act(async () => {
            result.current.search("Austin");
        });

        await advanceDebounce();

        const signal =
            providerSearch.mock.calls[0][0].signal;

        const replacementSearch =
            jest.fn<AddressSearchProviderPort["search"]>();

        replacementSearch.mockResolvedValue([]);

        mockAddressSearchService =
            new AddressSearchService({
                search: replacementSearch,
            });

        await rerender(undefined);

        expect(signal?.aborted).toBe(true);
        expect(result.current.state.status).toBe("idle");
        expect(replacementSearch).not.toHaveBeenCalled();

        await act(async () => {
            deferred.resolve([suggestion]);
        });

        expect(result.current.state.status).toBe("idle");
    });

    it("ignores outdated responses after service replacement", async () => {
        const deferred =
            createDeferred<readonly AddressSuggestion[]>();

        providerSearch.mockReturnValueOnce(
            deferred.promise,
        );

        const { result, rerender } = await renderHook(
            () => useAddressAutocomplete(),
        );

        await act(async () => {
            result.current.search("Austin");
        });

        await advanceDebounce();

        const replacementSuggestion: AddressSuggestion = {
            id: "address-2",
            label: "Example Street, Hanoi, Vietnam",
            primaryText: "Example Street",
            secondaryText: "Hanoi, Vietnam",
        };

        const replacementSearch =
            jest.fn<AddressSearchProviderPort["search"]>();

        replacementSearch.mockResolvedValue([
            replacementSuggestion,
        ]);

        mockAddressSearchService =
            new AddressSearchService({
                search: replacementSearch,
            });

        await rerender(undefined);

        await act(async () => {
            result.current.search("Hanoi");
        });

        await advanceDebounce();

        expect(result.current.state).toEqual({
            status: "success",
            suggestions: [replacementSuggestion],
        });

        await act(async () => {
            deferred.resolve([suggestion]);
        });

        expect(result.current.state).toEqual({
            status: "success",
            suggestions: [replacementSuggestion],
        });
    });

    it("supports retry after a failed search", async () => {
        providerSearch.mockRejectedValueOnce(
            new Error("Network unavailable"),
        );

        const { result } = await renderHook(
            () => useAddressAutocomplete(),
        );

        await act(async () => {
            result.current.search("Austin");
        });

        await advanceDebounce();

        expect(result.current.state.status).toBe("error");

        await act(async () => {
            result.current.search("Austin");
        });

        await advanceDebounce();

        expect(result.current.state).toEqual({
            status: "success",
            suggestions: [suggestion],
        });

        expect(providerSearch).toHaveBeenCalledTimes(2);
    });
});