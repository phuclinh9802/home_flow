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
    fireEvent,
    render,
    screen,
} from "@testing-library/react-native";

import type { i18n } from "i18next";
import { useState } from "react";
import { I18nextProvider } from "react-i18next";

import type {
    AddressSearchProviderPort,
    AddressSuggestion,
} from "@/application/ports/address-search-provider";

import {
    AddressSearchService,
} from "@/application/services/address-search.service";

import {
    createLocalizationInstance,
} from "@/localization/config";

import {
    ADDRESS_SEARCH_DEBOUNCE_MS,
} from "../../utils/address-search-controller";

import {
    PropertyAddressField,
} from "../property-address-field";

let mockAddressSearchService: AddressSearchService | null;

jest.mock("@/hooks/use-app-services", () => ({
    useAppServices: () => ({
        addressSearchService: mockAddressSearchService,
    }),
}));

jest.mock("@/components/ui/app-icon", () => ({
    AppIcon: () => null,
}));

jest.mock("react-native-reanimated", () => {
    const { View } =
        jest.requireActual<typeof import("react-native")>(
            "react-native",
        );

    return {
        __esModule: true,

        default: {
            View,
        },

        Easing: {
            cubic: (value: number) => value,
            out: (easing: unknown) => easing,
        },

        ReduceMotion: {
            System: "system",
        },

        useSharedValue: (initialValue: number) => {
            let value = initialValue;

            return {
                get: () => value,
                set: (nextValue: number) => {
                    value = nextValue;
                },
            };
        },

        useAnimatedStyle: (
            factory: () => object,
        ) => factory(),

        interpolateColor: (
            _value: number,
            _inputRange: number[],
            outputRange: string[],
        ) => outputRange[0],

        withTiming: (value: number) => value,
    };
});

const INITIAL_ADDRESS = "Existing property address";
const QUERY = "1100 Congress";

const suggestion: AddressSuggestion = {
    id: "address-1",
    label: "1100 Congress Avenue, Austin, TX",
    primaryText: "1100 Congress Avenue",
    secondaryText: "Austin, TX",
};

type HarnessProps = {
    localization: i18n;
    editable?: boolean;
};

function Harness({
    localization,
    editable = true,
}: HarnessProps) {
    const [address, setAddress] =
        useState(INITIAL_ADDRESS);

    return (
        <I18nextProvider i18n={localization}>
            <PropertyAddressField
                value={address}
                onChangeText={setAddress}
                editable={editable}
            />
        </I18nextProvider>
    );
}

function createDeferred<T>() {
    let resolve!: (value: T) => void;

    const promise = new Promise<T>((res) => {
        resolve = res;
    });

    return { promise, resolve };
}

async function advanceDebounce() {
    await act(async () => {
        await jest.advanceTimersByTimeAsync(
            ADDRESS_SEARCH_DEBOUNCE_MS,
        );
    });
}

describe("PropertyAddressField", () => {
    const providerSearch =
        jest.fn<AddressSearchProviderPort["search"]>();

    let localization: i18n;

    beforeEach(async () => {
        localization =
            await createLocalizationInstance("en");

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

    function getToggle() {
        return screen.getByLabelText(
            localization.t(
                "property.addressSearch.onlineSuggestions",
            ),
        );
    }

    function getInput() {
        return screen.getByPlaceholderText(
            localization.t(
                "property.addressPlaceholder",
            ),
        );
    }

    async function enableSearch() {
        await fireEvent(
            getToggle(),
            "valueChange",
            true,
        );
    }

    async function typeAddress(
        value: string = QUERY,
    ) {
        await fireEvent.changeText(
            getInput(),
            value,
        );
    }

    async function searchAddress() {
        await enableSearch();
        await typeAddress();
        await advanceDebounce();
    }

    function getSuggestion() {
        return screen.getByRole("button", {
            name: localization.t(
                "property.addressSearch.selectSuggestion",
                {
                    address: suggestion.label,
                },
            ),
        });
    }

    function querySuggestion() {
        return screen.queryByRole("button", {
            name: localization.t(
                "property.addressSearch.selectSuggestion",
                {
                    address: suggestion.label,
                },
            ),
        });
    }

    it("disables online suggestions by default", async () => {
        await render(
            <Harness localization={localization} />,
        );

        expect(getToggle().props.value).toBe(false);

        expect(getInput().props.value).toBe(
            INITIAL_ADDRESS,
        );

        expect(
            screen.getByText(
                localization.t(
                    "property.addressSearch.manualModeHint",
                ),
            ),
        ).toBeTruthy();

        await advanceDebounce();

        expect(providerSearch).not.toHaveBeenCalled();
    });

    it("supports manual typing without network requests", async () => {
        await render(
            <Harness localization={localization} />,
        );

        await typeAddress("Manually entered address");
        await advanceDebounce();

        expect(getInput().props.value).toBe(
            "Manually entered address",
        );

        expect(providerSearch).not.toHaveBeenCalled();
    });

    it("does not submit the existing address when enabled", async () => {
        await render(
            <Harness localization={localization} />,
        );

        await enableSearch();
        await advanceDebounce();

        expect(getToggle().props.value).toBe(true);

        expect(getInput().props.value).toBe(
            INITIAL_ADDRESS,
        );

        expect(
            screen.getByText(
                localization.t(
                    "property.addressSearch.privacyNotice",
                ),
            ),
        ).toBeTruthy();

        expect(providerSearch).not.toHaveBeenCalled();
    });

    it("searches after typing with explicit consent", async () => {
        await render(
            <Harness localization={localization} />,
        );

        await enableSearch();
        await typeAddress();

        expect(providerSearch).not.toHaveBeenCalled();

        await advanceDebounce();

        expect(providerSearch).toHaveBeenCalledTimes(1);

        expect(providerSearch).toHaveBeenCalledWith(
            expect.objectContaining({
                query: QUERY,
                limit: 5,
            }),
        );

        expect(getSuggestion()).toBeTruthy();
    });

    it("updates the address when selecting a suggestion", async () => {
        await render(
            <Harness localization={localization} />,
        );

        await searchAddress();

        await fireEvent.press(getSuggestion());

        expect(getInput().props.value).toBe(
            suggestion.label,
        );

        expect(querySuggestion()).toBeNull();
    });

    it("does not search again after selecting a suggestion", async () => {
        await render(
            <Harness localization={localization} />,
        );

        await searchAddress();

        expect(providerSearch).toHaveBeenCalledTimes(1);

        await fireEvent.press(getSuggestion());

        await advanceDebounce();

        expect(providerSearch).toHaveBeenCalledTimes(1);
        expect(querySuggestion()).toBeNull();
    });

    it("cancels pending search when online suggestions are disabled", async () => {
        await render(
            <Harness localization={localization} />,
        );

        await enableSearch();
        await typeAddress();

        await fireEvent(
            getToggle(),
            "valueChange",
            false,
        );

        await advanceDebounce();

        expect(getToggle().props.value).toBe(false);
        expect(getInput().props.value).toBe(QUERY);
        expect(providerSearch).not.toHaveBeenCalled();
    });

    it("disables editing and cancels active requests during saving", async () => {
        const deferred =
            createDeferred<readonly AddressSuggestion[]>();

        providerSearch.mockReturnValueOnce(
            deferred.promise,
        );

        const { rerender } = await render(
            <Harness localization={localization} />,
        );

        await searchAddress();

        const signal =
            providerSearch.mock.calls[0][0].signal;

        expect(signal?.aborted).toBe(false);

        await rerender(
            <Harness
                localization={localization}
                editable={false}
            />,
        );

        expect(getInput().props.editable).toBe(false);
        expect(getToggle().props.disabled).toBe(true);
        expect(signal?.aborted).toBe(true);

        await act(async () => {
            deferred.resolve([suggestion]);
        });

        expect(querySuggestion()).toBeNull();
    });

    it("does not restore stale suggestions after saving ends", async () => {
        const { rerender } = await render(
            <Harness localization={localization} />,
        );

        await searchAddress();

        expect(getSuggestion()).toBeTruthy();

        await rerender(
            <Harness
                localization={localization}
                editable={false}
            />,
        );

        expect(querySuggestion()).toBeNull();

        await rerender(
            <Harness
                localization={localization}
                editable
            />,
        );

        await advanceDebounce();

        expect(getInput().props.editable).toBe(true);
        expect(getToggle().props.value).toBe(true);
        expect(getInput().props.value).toBe(QUERY);
        expect(querySuggestion()).toBeNull();

        expect(providerSearch).toHaveBeenCalledTimes(1);
    });

    it("preserves manual entry without API configuration", async () => {
        mockAddressSearchService = null;

        await render(
            <Harness localization={localization} />,
        );

        expect(
            screen.queryByLabelText(
                localization.t(
                    "property.addressSearch.onlineSuggestions",
                ),
            ),
        ).toBeNull();

        await typeAddress("Offline property address");

        await advanceDebounce();

        expect(getInput().props.value).toBe(
            "Offline property address",
        );

        expect(providerSearch).not.toHaveBeenCalled();
    });

    it("retries a failed search using the current address", async () => {
        providerSearch.mockRejectedValueOnce(
            new Error("Network unavailable"),
        );

        await render(
            <Harness localization={localization} />,
        );

        await searchAddress();

        expect(
            screen.getByText(
                localization.t(
                    "property.addressSearch.unavailable",
                ),
            ),
        ).toBeTruthy();

        await fireEvent.press(
            screen.getByRole("button", {
                name: localization.t(
                    "property.addressSearch.retry",
                ),
            }),
        );

        await advanceDebounce();

        expect(providerSearch).toHaveBeenCalledTimes(2);

        expect(providerSearch).toHaveBeenLastCalledWith(
            expect.objectContaining({
                query: QUERY,
            }),
        );

        expect(getSuggestion()).toBeTruthy();
    });
});