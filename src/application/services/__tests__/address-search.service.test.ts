import { beforeEach, describe, expect, it, jest, test } from "@jest/globals";
import type {
    AddressSearchProviderPort,
    AddressSuggestion,
} from "../../ports/address-search-provider";

import { AddressSearchService } from "../address-search.service";

function makeSuggestion(index: number): AddressSuggestion {
    return {
        id: `address-${index}`,
        label: `${index} Example Street, Austin, TX`,
        primaryText: `${index} Example Street`,
        secondaryText: "Austin, TX",
    };
}

describe("AddressSearchService", () => {
    let provider: jest.Mocked<AddressSearchProviderPort>;
    let service: AddressSearchService;

    beforeEach(() => {
        provider = {
            search: jest
                .fn<AddressSearchProviderPort["search"]>()
                .mockResolvedValue([]),
        };

        service = new AddressSearchService(provider);
    });

    test.each(["", " ", "a", "ab", "  ab  "])(
        "does not search for short query %j",
        async (query) => {
            expect(await service.search(query)).toEqual([]);
            expect(provider.search).not.toHaveBeenCalled();
        },
    );

    it("rejects excessively long queries", async () => {
        expect(await service.search("a".repeat(501))).toEqual([]);
        expect(provider.search).not.toHaveBeenCalled();
    });

    it("accepts a three-character query", async () => {
        await service.search("123");

        expect(provider.search).toHaveBeenCalledTimes(1);
    });

    it("accepts a query of 500 characters", async () => {
        await service.search("a".repeat(500));

        expect(provider.search).toHaveBeenCalledTimes(1);
    });

    it("normalizes whitespace before searching", async () => {
        await service.search("  123   Main   Street  ");

        expect(provider.search).toHaveBeenCalledWith({
            query: "123 Main Street",
            limit: 5,
            signal: undefined,
        });
    });

    it("preserves Vietnamese characters", async () => {
        await service.search("  Đường   Nguyễn Huệ  ");

        expect(provider.search).toHaveBeenCalledWith({
            query: "Đường Nguyễn Huệ",
            limit: 5,
            signal: undefined,
        });
    });

    it("returns provider suggestions", async () => {
        const suggestion = makeSuggestion(1);

        provider.search.mockResolvedValue([suggestion]);

        expect(await service.search("Example")).toEqual([
            suggestion,
        ]);
    });

    it("limits results to five suggestions", async () => {
        const suggestions = Array.from(
            { length: 10 },
            (_, index) => makeSuggestion(index + 1),
        );

        provider.search.mockResolvedValue(suggestions);

        expect(await service.search("Example")).toEqual(
            suggestions.slice(0, 5),
        );
    });

    it("preserves provider ranking", async () => {
        const suggestions = [
            makeSuggestion(9),
            makeSuggestion(2),
            makeSuggestion(5),
        ];

        provider.search.mockResolvedValue(suggestions);

        expect(await service.search("Example")).toEqual(
            suggestions,
        );
    });

    it("removes duplicate address labels", async () => {
        const first = makeSuggestion(1);

        provider.search.mockResolvedValue([
            first,
            {
                ...first,
                id: "duplicate",
                label: first.label.toUpperCase(),
            },
            {
                ...first,
                id: "duplicate-spacing",
                label: first.label.replace("Example", " Example "),
            },
            makeSuggestion(2),
        ]);

        expect(await service.search("Example")).toEqual([
            first,
            makeSuggestion(2),
        ]);
    });

    it("excludes invalid suggestions", async () => {
        const valid = makeSuggestion(1);

        provider.search.mockResolvedValue([
            { ...valid, id: "" },
            { ...valid, label: " " },
            { ...valid, primaryText: "" },
            { ...valid, label: "a".repeat(501) },
            valid,
        ]);

        expect(await service.search("Example")).toEqual([
            valid,
        ]);
    });

    it("trims returned suggestion fields", async () => {
        const valid = makeSuggestion(1);

        provider.search.mockResolvedValue([
            {
                id: ` ${valid.id} `,
                label: ` ${valid.label} `,
                primaryText: ` ${valid.primaryText} `,
                secondaryText: ` ${valid.secondaryText} `,
            },
        ]);

        expect(await service.search("Example")).toEqual([
            valid,
        ]);
    });

    it("supports missing secondary text", async () => {
        const suggestion = {
            id: "address-1",
            label: "123 Example Street",
            primaryText: "123 Example Street",
        };

        provider.search.mockResolvedValue([suggestion]);

        expect(await service.search("Example")).toEqual([
            suggestion,
        ]);
    });

    it("returns an empty array when no results exist", async () => {
        expect(await service.search("Unknown")).toEqual([]);
    });

    it("forwards the cancellation signal", async () => {
        const controller = new AbortController();

        await service.search("Example", controller.signal);

        expect(provider.search).toHaveBeenCalledWith({
            query: "Example",
            limit: 5,
            signal: controller.signal,
        });
    });

    it("does not search when already cancelled", async () => {
        const controller = new AbortController();

        controller.abort();

        expect(
            await service.search("Example", controller.signal),
        ).toEqual([]);

        expect(provider.search).not.toHaveBeenCalled();
    });

    it("discards results after cancellation", async () => {
        const controller = new AbortController();

        provider.search.mockImplementation(async () => {
            controller.abort();
            return [makeSuggestion(1)];
        });

        expect(
            await service.search("Example", controller.signal),
        ).toEqual([]);
    });

    it("propagates provider failures", async () => {
        provider.search.mockRejectedValue(
            new Error("Network unavailable"),
        );

        await expect(service.search("Example")).rejects.toThrow(
            "Network unavailable",
        );
    });
});
