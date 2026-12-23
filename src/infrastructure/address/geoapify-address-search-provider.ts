import type {
    AddressSearchProviderPort,
    AddressSearchRequest,
    AddressSuggestion,
} from "@/application/ports/address-search-provider";

const GEOAPIFY_ENDPOINT =
    "https://api.geoapify.com/v1/geocode/autocomplete";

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

        let payload: unknown;

        try {
            const response = await this.fetchClient(url, {
                method: "GET",
                headers: {
                    Accept: "application/json",
                },
                signal: request.signal,
            });

            if (request.signal?.aborted) {
                return [];
            }

            if (!response.ok) {
                throw new Error("Unsuccessful response");
            }

            payload = await response.json();
        } catch {
            if (request.signal?.aborted) {
                return [];
            }

            throw new Error("Address search request failed");
        }

        if (request.signal?.aborted) {
            return [];
        }

        if (
            !isRecord(payload) ||
            !Array.isArray(payload.results)
        ) {
            throw new Error("Invalid address search response");
        }

        const suggestions: AddressSuggestion[] = [];
        const seenIds = new Set<string>();

        for (const result of payload.results) {
            if (!isRecord(result)) {
                continue;
            }

            const id = readString(result.place_id);
            const label = readString(result.formatted);

            if (!id || !label || seenIds.has(id)) {
                continue;
            }

            seenIds.add(id);

            suggestions.push({
                id,
                label,
                primaryText:
                    readString(result.address_line1) ?? label,
                secondaryText:
                    readString(result.address_line2),
            });

            if (suggestions.length >= request.limit) {
                break;
            }
        }

        return suggestions;
    }
}
