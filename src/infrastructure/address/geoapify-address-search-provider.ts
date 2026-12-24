import type {
    AddressSearchProviderPort,
    AddressSearchRequest,
    AddressSuggestion,
} from "@/application/ports/address-search-provider";

const GEOAPIFY_ENDPOINT =
    "https://api.geoapify.com/v1/geocode/autocomplete";

export const ADDRESS_SEARCH_TIMEOUT_MS = 8_000;

export type FetchClient = (
    input: string,
    init?: RequestInit,
) => Promise<Response>;

function isRecord(
    value: unknown,
): value is Record<string, unknown> {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
    );
}

function readString(value: unknown): string | undefined {
    if (typeof value !== "string") {
        return undefined;
    }

    return value.trim() || undefined;
}

function getAddressRelevance(
    result: Record<string, unknown>,
): number {
    const resultType = readString(
        result.result_type,
    )?.toLowerCase();

    switch (resultType) {
        case "building":
            return 4;

        case "street":
            return 3;

        case "amenity": {
            const street = readString(result.street);
            const houseNumber = readString(
                result.housenumber,
            );

            return street && houseNumber ? 2 : 0;
        }

        default:
            return 1;
    }
}

export class GeoapifyAddressSearchProvider
    implements AddressSearchProviderPort {
    private readonly apiKey: string;

    constructor(
        apiKey: string,
        private readonly fetchClient: FetchClient = fetch,
    ) {
        this.apiKey = apiKey.trim();
    }

    async search(
        request: AddressSearchRequest,
    ): Promise<AddressSuggestion[]> {
        if (request.signal?.aborted) {
            return [];
        }

        if (!this.apiKey) {
            throw new Error("Address search is not configured");
        }

        const query = request.query.trim();

        if (!query) {
            return [];
        }

        if (
            !Number.isInteger(request.limit) ||
            request.limit < 1 ||
            request.limit > 100
        ) {
            throw new Error("Invalid address search limit");
        }

        const url =
            `${GEOAPIFY_ENDPOINT}` +
            `?text=${encodeURIComponent(query)}` +
            `&limit=${request.limit}` +
            `&format=json` +
            `&apiKey=${encodeURIComponent(this.apiKey)}`;

        const controller = new AbortController();

        let timedOut = false;

        let interruptRequest: () => void = () => { };

        const interruption = new Promise<never>(
            (_, reject) => {
                interruptRequest = () => {
                    reject(new Error("Address search interrupted"));
                };
            },
        );

        function handleCancellation(): void {
            interruptRequest();
            controller.abort();
        }

        request.signal?.addEventListener(
            "abort",
            handleCancellation,
            { once: true },
        );

        const timeout = setTimeout(() => {
            timedOut = true;
            handleCancellation();
        }, ADDRESS_SEARCH_TIMEOUT_MS);

        let payload: unknown;

        try {
            const responsePromise = async (): Promise<unknown> => {
                const response = await this.fetchClient(url, {
                    method: "GET",
                    headers: {
                        Accept: "application/json",
                    },
                    signal: controller.signal,
                });

                if (controller.signal.aborted) {
                    return undefined;
                }

                if (!response.ok) {
                    throw new Error("Unsuccessful response");
                }

                return response.json();
            };

            payload = await Promise.race([
                interruption,
                responsePromise(),
            ]);

            if (request.signal?.aborted) {
                return [];
            }
        } catch {
            if (request.signal?.aborted) {
                return [];
            }

            if (timedOut) {
                throw new Error("Address search request timed out");
            }

            throw new Error("Address search request failed");
        } finally {
            clearTimeout(timeout);

            request.signal?.removeEventListener(
                "abort",
                handleCancellation,
            );
        }

        if (
            !isRecord(payload) ||
            !Array.isArray(payload.results)
        ) {
            throw new Error("Invalid address search response");
        }

        const candidates: {
            suggestion: AddressSuggestion;
            relevance: number;
            originalIndex: number;
        }[] = [];

        for (const [index, result] of payload.results.entries()) {
            if (!isRecord(result)) {
                continue;
            }

            const id = readString(result.place_id);
            const label = readString(result.formatted);

            if (!id || !label) {
                continue;
            }

            candidates.push({
                suggestion: {
                    id,
                    label,
                    primaryText:
                        readString(result.address_line1) ?? label,
                    secondaryText:
                        readString(result.address_line2),
                },
                relevance: getAddressRelevance(result),
                originalIndex: index,
            });
        }

        candidates.sort(
            (a, b) =>
                b.relevance - a.relevance ||
                a.originalIndex - b.originalIndex,
        );

        const suggestions: AddressSuggestion[] = [];
        const seenIds = new Set<string>();

        for (const candidate of candidates) {
            const { suggestion } = candidate;

            if (seenIds.has(suggestion.id)) {
                continue;
            }

            seenIds.add(suggestion.id);
            suggestions.push(suggestion);

            if (suggestions.length >= request.limit) {
                break;
            }
        }

        return suggestions;
    }
}
