import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    jest,
} from "@jest/globals";

import {
    ADDRESS_SEARCH_TIMEOUT_MS,
    GeoapifyAddressSearchProvider,
    type FetchClient,
} from "../geoapify-address-search-provider";

const apiKey = "test-api-key";

const result = {
    place_id: "place-123",
    formatted: "123 Example Street, Austin, TX",
    address_line1: "123 Example Street",
    address_line2: "Austin, TX",
};

function makeResponse(
    payload: unknown,
    status = 200,
): Response {
    return {
        ok: status >= 200 && status < 300,
        status,
        json: async () => payload,
    } as Response;
}

describe("GeoapifyAddressSearchProvider", () => {
    const fetchClient = jest.fn<FetchClient>();
    let provider: GeoapifyAddressSearchProvider;

    beforeEach(() => {
        fetchClient.mockReset();

        fetchClient.mockResolvedValue(
            makeResponse({ results: [result] }),
        );

        provider = new GeoapifyAddressSearchProvider(
            apiKey,
            fetchClient,
        );
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it("calls the autocomplete endpoint", async () => {
        await provider.search({
            query: "123 Main",
            limit: 5,
        });

        expect(fetchClient).toHaveBeenCalledWith(
            "https://api.geoapify.com/v1/geocode/autocomplete" +
            "?text=123%20Main&limit=5&format=json" +
            "&apiKey=test-api-key",
            expect.objectContaining({
                method: "GET",
            }),
        );
    });

    it("maps provider results", async () => {
        const suggestions = await provider.search({
            query: "123 Main",
            limit: 5,
        });

        expect(suggestions).toEqual([
            {
                id: "place-123",
                label: "123 Example Street, Austin, TX",
                primaryText: "123 Example Street",
                secondaryText: "Austin, TX",
            },
        ]);
    });

    it("encodes Vietnamese characters", async () => {
        const query = "Đường Nguyễn Huệ";

        await provider.search({ query, limit: 5 });

        expect(fetchClient.mock.calls[0][0]).toContain(
            `text=${encodeURIComponent(query)}`,
        );
    });

    it("encodes reserved URL characters", async () => {
        await provider.search({
            query: "A & B #123",
            limit: 5,
        });

        expect(fetchClient.mock.calls[0][0]).toContain(
            "text=A%20%26%20B%20%23123",
        );
    });

    it("rejects a missing API key", async () => {
        provider = new GeoapifyAddressSearchProvider(
            " ",
            fetchClient,
        );

        await expect(
            provider.search({ query: "Austin", limit: 5 }),
        ).rejects.toThrow(
            "Address search is not configured",
        );

        expect(fetchClient).not.toHaveBeenCalled();
    });

    it("does not request an empty query", async () => {
        await expect(
            provider.search({ query: " ", limit: 5 }),
        ).resolves.toEqual([]);

        expect(fetchClient).not.toHaveBeenCalled();
    });

    it.each([0, -1, 101, 1.5, NaN])(
        "rejects invalid limit %s",
        async (limit) => {
            await expect(
                provider.search({ query: "Austin", limit }),
            ).rejects.toThrow("Invalid address search limit");

            expect(fetchClient).not.toHaveBeenCalled();
        },
    );

    it("uses a provider-owned cancellation signal", async () => {
        const controller = new AbortController();

        await provider.search({
            query: "Austin",
            limit: 5,
            signal: controller.signal,
        });

        const signal =
            fetchClient.mock.calls[0][1]?.signal;

        expect(signal).toBeDefined();
        expect(signal).not.toBe(controller.signal);
        expect(signal?.aborted).toBe(false);
    });

    it("does not request when already cancelled", async () => {
        const controller = new AbortController();

        controller.abort();

        await expect(
            provider.search({
                query: "Austin",
                limit: 5,
                signal: controller.signal,
            }),
        ).resolves.toEqual([]);

        expect(fetchClient).not.toHaveBeenCalled();
    });

    it("discards responses after cancellation", async () => {
        const controller = new AbortController();

        fetchClient.mockImplementation(async () => {
            controller.abort();

            return makeResponse({ results: [result] });
        });

        await expect(
            provider.search({
                query: "Austin",
                limit: 5,
                signal: controller.signal,
            }),
        ).resolves.toEqual([]);
    });

    it.each([401, 403, 429, 500])(
        "handles HTTP failure %s",
        async (status) => {
            fetchClient.mockResolvedValue(
                makeResponse({}, status),
            );

            await expect(
                provider.search({ query: "Austin", limit: 5 }),
            ).rejects.toThrow("Address search request failed");
        },
    );

    it("sanitizes network errors", async () => {
        fetchClient.mockRejectedValue(
            new Error(`Failed request: apiKey=${apiKey}`),
        );

        await expect(
            provider.search({ query: "Austin", limit: 5 }),
        ).rejects.toThrow(
            /^Address search request failed$/,
        );
    });

    it.each([null, [], {}, { results: "invalid" }])(
        "rejects malformed response %j",
        async (payload) => {
            fetchClient.mockResolvedValue(
                makeResponse(payload),
            );

            await expect(
                provider.search({ query: "Austin", limit: 5 }),
            ).rejects.toThrow("Invalid address search response");
        },
    );

    it("supports empty results", async () => {
        fetchClient.mockResolvedValue(
            makeResponse({ results: [] }),
        );

        await expect(
            provider.search({ query: "Austin", limit: 5 }),
        ).resolves.toEqual([]);
    });

    it("skips malformed result entries", async () => {
        fetchClient.mockResolvedValue(
            makeResponse({
                results: [
                    null,
                    "invalid",
                    {},
                    { place_id: 123, formatted: "Austin" },
                    { place_id: "blank", formatted: " " },
                    result,
                ],
            }),
        );

        const suggestions = await provider.search({
            query: "Austin",
            limit: 5,
        });

        expect(suggestions).toHaveLength(1);
        expect(suggestions[0].id).toBe("place-123");
    });

    it("falls back to the formatted address", async () => {
        fetchClient.mockResolvedValue(
            makeResponse({
                results: [
                    {
                        place_id: "place-123",
                        formatted: "Austin, TX",
                    },
                ],
            }),
        );

        await expect(
            provider.search({ query: "Austin", limit: 5 }),
        ).resolves.toEqual([
            {
                id: "place-123",
                label: "Austin, TX",
                primaryText: "Austin, TX",
                secondaryText: undefined,
            },
        ]);
    });

    it("removes duplicate provider IDs", async () => {
        fetchClient.mockResolvedValue(
            makeResponse({
                results: [result, result],
            }),
        );

        const suggestions = await provider.search({
            query: "Austin",
            limit: 5,
        });

        expect(suggestions).toHaveLength(1);
    });

    it("preserves ranking and respects the limit", async () => {
        fetchClient.mockResolvedValue(
            makeResponse({
                results: [
                    { ...result, place_id: "first" },
                    { ...result, place_id: "second" },
                    { ...result, place_id: "third" },
                ],
            }),
        );

        const suggestions = await provider.search({
            query: "Austin",
            limit: 2,
        });

        expect(suggestions.map((item) => item.id)).toEqual([
            "first",
            "second",
        ]);
    });
    it("times out an unresponsive network request", async () => {
        jest.useFakeTimers();

        fetchClient.mockImplementation(
            () => new Promise<Response>(() => { }),
        );

        const pending = provider.search({
            query: "Austin",
            limit: 5,
        });

        const assertion = expect(pending).rejects.toThrow(
            /^Address search request timed out$/,
        );

        await jest.advanceTimersByTimeAsync(
            ADDRESS_SEARCH_TIMEOUT_MS,
        );

        await assertion;

        expect(
            fetchClient.mock.calls[0][1]?.signal?.aborted,
        ).toBe(true);

        expect(jest.getTimerCount()).toBe(0);
    });

    it("does not time out before the deadline", async () => {
        jest.useFakeTimers();

        fetchClient.mockImplementation(
            () => new Promise<Response>(() => { }),
        );

        const pending = provider.search({
            query: "Austin",
            limit: 5,
        });

        const assertion = expect(pending).rejects.toThrow(
            "Address search request timed out",
        );

        await jest.advanceTimersByTimeAsync(
            ADDRESS_SEARCH_TIMEOUT_MS - 1,
        );

        expect(
            fetchClient.mock.calls[0][1]?.signal?.aborted,
        ).toBe(false);

        await jest.advanceTimersByTimeAsync(1);

        await assertion;
    });

    it("times out when response body parsing stalls", async () => {
        jest.useFakeTimers();

        fetchClient.mockResolvedValue({
            ok: true,
            status: 200,
            json: () => new Promise<unknown>(() => { }),
        } as Response);

        const pending = provider.search({
            query: "Austin",
            limit: 5,
        });

        const assertion = expect(pending).rejects.toThrow(
            "Address search request timed out",
        );

        await jest.advanceTimersByTimeAsync(
            ADDRESS_SEARCH_TIMEOUT_MS,
        );

        await assertion;

        expect(
            fetchClient.mock.calls[0][1]?.signal?.aborted,
        ).toBe(true);

        expect(jest.getTimerCount()).toBe(0);
    });

    it("settles immediately after external cancellation", async () => {
        jest.useFakeTimers();

        const controller = new AbortController();

        fetchClient.mockImplementation(
            () => new Promise<Response>(() => { }),
        );

        const pending = provider.search({
            query: "Austin",
            limit: 5,
            signal: controller.signal,
        });

        controller.abort();

        await expect(pending).resolves.toEqual([]);

        expect(
            fetchClient.mock.calls[0][1]?.signal?.aborted,
        ).toBe(true);

        expect(jest.getTimerCount()).toBe(0);
    });

    it("cleans up the timeout after a successful request", async () => {
        jest.useFakeTimers();

        await expect(
            provider.search({
                query: "Austin",
                limit: 5,
            }),
        ).resolves.toHaveLength(1);

        expect(jest.getTimerCount()).toBe(0);

        await jest.advanceTimersByTimeAsync(
            ADDRESS_SEARCH_TIMEOUT_MS,
        );

        expect(
            fetchClient.mock.calls[0][1]?.signal?.aborted,
        ).toBe(false);
    });

    it("cleans up the timeout after a network failure", async () => {
        jest.useFakeTimers();

        fetchClient.mockRejectedValue(
            new Error("Network unavailable"),
        );

        await expect(
            provider.search({
                query: "Austin",
                limit: 5,
            }),
        ).rejects.toThrow(
            "Address search request failed",
        );

        expect(jest.getTimerCount()).toBe(0);
    });

    it("supports a fresh request after a timeout", async () => {
        jest.useFakeTimers();

        fetchClient.mockImplementationOnce(
            () => new Promise<Response>(() => { }),
        );

        const pending = provider.search({
            query: "Austin",
            limit: 5,
        });

        const assertion = expect(pending).rejects.toThrow(
            "Address search request timed out",
        );

        await jest.advanceTimersByTimeAsync(
            ADDRESS_SEARCH_TIMEOUT_MS,
        );

        await assertion;

        await expect(
            provider.search({
                query: "Austin",
                limit: 5,
            }),
        ).resolves.toHaveLength(1);

        expect(fetchClient).toHaveBeenCalledTimes(2);

        const firstSignal =
            fetchClient.mock.calls[0][1]?.signal;

        const secondSignal =
            fetchClient.mock.calls[1][1]?.signal;

        expect(firstSignal?.aborted).toBe(true);
        expect(secondSignal?.aborted).toBe(false);
        expect(firstSignal).not.toBe(secondSignal);

        expect(jest.getTimerCount()).toBe(0);
    });
    it("prioritizes buildings over streets and localities", async () => {
        fetchClient.mockResolvedValue(
            makeResponse({
                results: [
                    {
                        ...result,
                        place_id: "city",
                        result_type: "city",
                    },
                    {
                        ...result,
                        place_id: "street",
                        result_type: "street",
                    },
                    {
                        ...result,
                        place_id: "building",
                        result_type: "building",
                    },
                ],
            }),
        );

        const suggestions = await provider.search({
            query: "Austin",
            limit: 5,
        });

        expect(suggestions.map((item) => item.id)).toEqual([
            "building",
            "street",
            "city",
        ]);
    });

    it("prioritizes amenities with complete street addresses", async () => {
        fetchClient.mockResolvedValue(
            makeResponse({
                results: [
                    {
                        ...result,
                        place_id: "landmark",
                        result_type: "amenity",
                    },
                    {
                        ...result,
                        place_id: "district",
                        result_type: "district",
                    },
                    {
                        ...result,
                        place_id: "apartment",
                        result_type: "amenity",
                        street: "Example Street",
                        housenumber: "123",
                    },
                ],
            }),
        );

        const suggestions = await provider.search({
            query: "Austin",
            limit: 5,
        });

        expect(suggestions.map((item) => item.id)).toEqual([
            "apartment",
            "district",
            "landmark",
        ]);
    });

    it("preserves provider ranking within equal relevance", async () => {
        fetchClient.mockResolvedValue(
            makeResponse({
                results: [
                    {
                        ...result,
                        place_id: "first",
                        result_type: "building",
                    },
                    {
                        ...result,
                        place_id: "second",
                        result_type: "building",
                    },
                    {
                        ...result,
                        place_id: "third",
                        result_type: "building",
                    },
                ],
            }),
        );

        const suggestions = await provider.search({
            query: "Austin",
            limit: 5,
        });

        expect(suggestions.map((item) => item.id)).toEqual([
            "first",
            "second",
            "third",
        ]);
    });

    it("ranks candidates before applying the result limit", async () => {
        fetchClient.mockResolvedValue(
            makeResponse({
                results: [
                    {
                        ...result,
                        place_id: "city",
                        result_type: "city",
                    },
                    {
                        ...result,
                        place_id: "street",
                        result_type: "street",
                    },
                    {
                        ...result,
                        place_id: "building",
                        result_type: "building",
                    },
                ],
            }),
        );

        const suggestions = await provider.search({
            query: "Austin",
            limit: 1,
        });

        expect(suggestions.map((item) => item.id)).toEqual([
            "building",
        ]);
    });

    it("retains the highest relevance duplicate", async () => {
        fetchClient.mockResolvedValue(
            makeResponse({
                results: [
                    {
                        ...result,
                        formatted: "Lower relevance address",
                        result_type: "city",
                    },
                    {
                        ...result,
                        formatted: "Higher relevance address",
                        result_type: "building",
                    },
                ],
            }),
        );

        const suggestions = await provider.search({
            query: "Austin",
            limit: 5,
        });

        expect(suggestions).toHaveLength(1);

        expect(suggestions[0].label).toBe(
            "Higher relevance address",
        );
    });

    it("retains international and unclassified addresses", async () => {
        fetchClient.mockResolvedValue(
            makeResponse({
                results: [
                    {
                        place_id: "vietnam",
                        formatted:
                            "Nguyễn Huệ, Hồ Chí Minh, Việt Nam",
                        result_type: "street",
                        country_code: "vn",
                    },
                    {
                        place_id: "unknown",
                        formatted: "Example international address",
                        result_type: "future-provider-type",
                    },
                    {
                        place_id: "missing-type",
                        formatted: "Another international address",
                    },
                ],
            }),
        );

        const suggestions = await provider.search({
            query: "Nguyễn Huệ",
            limit: 5,
        });

        expect(suggestions.map((item) => item.id)).toEqual([
            "vietnam",
            "unknown",
            "missing-type",
        ]);
    });

});
