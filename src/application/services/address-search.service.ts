import type {
    AddressSearchProviderPort,
    AddressSuggestion,
} from "../ports/address-search-provider";

export const ADDRESS_SEARCH_MIN_LENGTH = 3;
export const ADDRESS_SEARCH_MAX_LENGTH = 500;
export const ADDRESS_SEARCH_RESULT_LIMIT = 5;

export class AddressSearchService {
  constructor(
    private readonly provider: AddressSearchProviderPort,
  ) {}

  async search(
    query: string,
    signal?: AbortSignal,
  ): Promise<AddressSuggestion[]> {
    const normalizedQuery = query
      .trim()
      .replace(/\s+/g, " ");

    if (
      normalizedQuery.length < ADDRESS_SEARCH_MIN_LENGTH ||
      normalizedQuery.length > ADDRESS_SEARCH_MAX_LENGTH ||
      signal?.aborted
    ) {
      return [];
    }

    const suggestions = await this.provider.search({
      query: normalizedQuery,
      limit: ADDRESS_SEARCH_RESULT_LIMIT,
      signal,
    });

    if (signal?.aborted) {
      return [];
    }

    const results: AddressSuggestion[] = [];
    const seenLabels = new Set<string>();

    for (const suggestion of suggestions) {
      const id = suggestion.id.trim();
      const label = suggestion.label.trim();
      const primaryText = suggestion.primaryText.trim();
      const secondaryText = suggestion.secondaryText?.trim();

      if (
        !id ||
        !label ||
        !primaryText ||
        label.length > ADDRESS_SEARCH_MAX_LENGTH
      ) {
        continue;
      }

      const normalizedLabel = label
        .replace(/\s+/g, " ")
        .toLowerCase();

      if (seenLabels.has(normalizedLabel)) {
        continue;
      }

      seenLabels.add(normalizedLabel);

      results.push({
        id,
        label,
        primaryText,
        secondaryText: secondaryText || undefined,
      });

      if (results.length >= ADDRESS_SEARCH_RESULT_LIMIT) {
        break;
      }
    }

    return results;
  }
}
