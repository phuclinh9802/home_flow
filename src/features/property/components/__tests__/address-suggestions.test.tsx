import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    jest,
} from "@jest/globals";

import {
    cleanup,
    fireEvent,
    render,
    screen,
} from "@testing-library/react-native";

import type { i18n } from "i18next";
import { I18nextProvider } from "react-i18next";
import { Linking } from "react-native";

import type {
    AddressSuggestion,
} from "@/application/ports/address-search-provider";

import {
    createLocalizationInstance,
} from "@/localization/config";

import type {
    AddressSearchState,
} from "../../utils/address-search-controller";

import {
    AddressSuggestions,
} from "../address-suggestions";

jest.mock("@/components/ui/app-icon", () => ({
    AppIcon: () => null,
}));

const suggestion: AddressSuggestion = {
    id: "address-1",
    label: "1100 Congress Avenue, Austin, TX",
    primaryText: "1100 Congress Avenue",
    secondaryText: "Austin, TX",
};

const secondSuggestion: AddressSuggestion = {
    id: "address-2",
    label: "Example Street, Hanoi, Vietnam",
    primaryText: "Example Street",
};

const successState: AddressSearchState = {
    status: "success",
    suggestions: [suggestion, secondSuggestion],
};

describe("AddressSuggestions", () => {
    let localization: i18n;

    const onSelect =
        jest.fn<(value: AddressSuggestion) => void>();

    const onManualEntry = jest.fn<() => void>();
    const onRetry = jest.fn<() => void>();

    beforeEach(async () => {
        jest.clearAllMocks();

        localization =
            await createLocalizationInstance("en");
    });

    afterEach(async () => {
        try {
            await cleanup();
        } finally {
            jest.restoreAllMocks();
        }
    });

    async function renderSuggestions(
        state: AddressSearchState,
        disabled = false,
    ) {
        return render(
            <I18nextProvider i18n={localization}>
                <AddressSuggestions
                    state={state}
                    disabled={disabled}
                    onSelect={onSelect}
                    onManualEntry={onManualEntry}
                    onRetry={onRetry}
                />
            </I18nextProvider>,
        );
    }

    function manualEntryLabel() {
        return localization.t(
            "property.addressSearch.manualEntry",
        );
    }

    function retryLabel() {
        return localization.t(
            "property.addressSearch.retry",
        );
    }

    function selectionLabel(
        value: AddressSuggestion,
    ) {
        return localization.t(
            "property.addressSearch.selectSuggestion",
            { address: value.label },
        );
    }

    it("renders nothing in the idle state", async () => {
        await renderSuggestions({
            status: "idle",
        });

        expect(screen.toJSON()).toBeNull();
    });

    it("renders nothing during debounce waiting", async () => {
        await renderSuggestions({
            status: "waiting",
        });

        expect(screen.toJSON()).toBeNull();
    });

    it("renders nothing when disabled", async () => {
        await renderSuggestions(successState, true);

        expect(screen.toJSON()).toBeNull();
    });

    it("renders loading feedback and manual entry", async () => {
        await renderSuggestions({
            status: "loading",
        });

        expect(
            screen.getByText(
                localization.t(
                    "property.addressSearch.searching",
                ),
            ),
        ).toBeTruthy();

        expect(
            screen.getByRole("button", {
                name: manualEntryLabel(),
            }),
        ).toBeTruthy();

        expect(
            screen.queryByRole("button", {
                name: retryLabel(),
            }),
        ).toBeNull();
    });

    it("renders accessible address suggestions", async () => {
        await renderSuggestions(successState);

        expect(
            screen.getByRole("header", {
                name: localization.t(
                    "property.addressSearch.suggestions",
                ),
            }),
        ).toBeTruthy();

        expect(
            screen.getByText(suggestion.primaryText),
        ).toBeTruthy();

        expect(
            screen.getByText("Austin, TX"),
        ).toBeTruthy();

        expect(
            screen.getByRole("button", {
                name: selectionLabel(suggestion),
            }),
        ).toBeTruthy();

        expect(
            screen.getByRole("button", {
                name: selectionLabel(secondSuggestion),
            }),
        ).toBeTruthy();

        expect(
            screen.getByText(
                secondSuggestion.primaryText,
            ),
        ).toBeTruthy();
    });

    it("returns the selected suggestion", async () => {
        await renderSuggestions(successState);

        await fireEvent.press(
            screen.getByRole("button", {
                name: selectionLabel(secondSuggestion),
            }),
        );

        expect(onSelect).toHaveBeenCalledTimes(1);

        expect(onSelect).toHaveBeenCalledWith(
            secondSuggestion,
        );

        expect(onManualEntry).not.toHaveBeenCalled();
        expect(onRetry).not.toHaveBeenCalled();
    });

    it("renders empty results with manual fallback", async () => {
        await renderSuggestions({
            status: "empty",
        });

        expect(
            screen.getByText(
                localization.t(
                    "property.addressSearch.noResults",
                ),
            ),
        ).toBeTruthy();

        expect(
            screen.getByText(
                localization.t(
                    "property.addressSearch.manualEntryHint",
                ),
            ),
        ).toBeTruthy();

        expect(
            screen.queryByRole("button", {
                name: retryLabel(),
            }),
        ).toBeNull();

        await fireEvent.press(
            screen.getByRole("button", {
                name: manualEntryLabel(),
            }),
        );

        expect(onManualEntry).toHaveBeenCalledTimes(1);
    });

    it("renders error feedback and supports retry", async () => {
        await renderSuggestions({
            status: "error",
        });

        expect(
            screen.getByText(
                localization.t(
                    "property.addressSearch.unavailable",
                ),
            ),
        ).toBeTruthy();

        await fireEvent.press(
            screen.getByRole("button", {
                name: retryLabel(),
            }),
        );

        expect(onRetry).toHaveBeenCalledTimes(1);
        expect(onSelect).not.toHaveBeenCalled();
        expect(onManualEntry).not.toHaveBeenCalled();
    });

    it("supports manual entry during an active search", async () => {
        await renderSuggestions({
            status: "loading",
        });

        await fireEvent.press(
            screen.getByRole("button", {
                name: manualEntryLabel(),
            }),
        );

        expect(onManualEntry).toHaveBeenCalledTimes(1);
        expect(onRetry).not.toHaveBeenCalled();
        expect(onSelect).not.toHaveBeenCalled();
    });

    it("opens the Geoapify attribution link", async () => {
        const openURL = jest
            .spyOn(Linking, "openURL")
            .mockResolvedValue(undefined);

        await renderSuggestions(successState);

        await fireEvent.press(
            screen.getByRole("link", {
                name: localization.t(
                    "property.addressSearch.attribution",
                ),
            }),
        );

        expect(openURL).toHaveBeenCalledTimes(1);

        expect(openURL).toHaveBeenCalledWith(
            "https://www.geoapify.com/",
        );
    });

    it("opens the OpenStreetMap attribution link", async () => {
        const openURL = jest
            .spyOn(Linking, "openURL")
            .mockResolvedValue(undefined);

        await renderSuggestions(successState);

        await fireEvent.press(
            screen.getByRole("link", {
                name: localization.t(
                    "property.addressSearch.dataAttribution",
                ),
            }),
        );

        expect(openURL).toHaveBeenCalledTimes(1);

        expect(openURL).toHaveBeenCalledWith(
            "https://www.openstreetmap.org/copyright",
        );
    });

    it("handles attribution link failures without crashing", async () => {
        const openURL = jest
            .spyOn(Linking, "openURL")
            .mockRejectedValue(
                new Error("Unable to open URL"),
            );

        await renderSuggestions(successState);

        await fireEvent.press(
            screen.getByRole("link", {
                name: localization.t(
                    "property.addressSearch.attribution",
                ),
            }),
        );

        expect(openURL).toHaveBeenCalledTimes(1);

        expect(
            screen.getByRole("button", {
                name: selectionLabel(suggestion),
            }),
        ).toBeTruthy();
    });

    it("renders Vietnamese address search feedback", async () => {
        localization =
            await createLocalizationInstance("vi");

        await renderSuggestions({
            status: "error",
        });

        expect(
            screen.getByText(
                "Không thể tìm kiếm địa chỉ",
            ),
        ).toBeTruthy();

        expect(
            screen.getByRole("button", {
                name: "Thử lại",
            }),
        ).toBeTruthy();

        expect(
            screen.getByRole("button", {
                name: "Nhập địa chỉ thủ công",
            }),
        ).toBeTruthy();
    });
});