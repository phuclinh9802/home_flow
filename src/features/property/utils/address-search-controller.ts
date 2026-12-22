import type { AddressSuggestion } from "@/application/ports/address-search-provider";

import {
    ADDRESS_SEARCH_MAX_LENGTH,
    ADDRESS_SEARCH_MIN_LENGTH,
    type AddressSearchService,
} from "@/application/services/address-search.service";

export const ADDRESS_SEARCH_DEBOUNCE_MS = 350;

export type AddressSearchState =
  | { status: "idle" }
  | { status: "waiting" }
  | { status: "loading" }
  | { status: "success"; suggestions: AddressSuggestion[] }
  | { status: "empty" }
  | { status: "error" };

type SearchService = Pick<AddressSearchService, "search">;

export class AddressSearchController {
  private timer: ReturnType<typeof setTimeout> | undefined;
  private request: AbortController | undefined;
  private revision = 0;

  constructor(
    private readonly service: SearchService,
    private readonly onStateChange: (
      state: AddressSearchState,
    ) => void,
  ) {}

  search(query: string): void {
    this.cancel();

    const normalizedQuery = query
      .trim()
      .replace(/\s+/g, " ");

    if (
      normalizedQuery.length < ADDRESS_SEARCH_MIN_LENGTH ||
      normalizedQuery.length > ADDRESS_SEARCH_MAX_LENGTH
    ) {
      this.onStateChange({ status: "idle" });
      return;
    }

    const revision = this.revision;

    this.onStateChange({ status: "waiting" });

    this.timer = setTimeout(() => {
      this.timer = undefined;

      void this.execute(normalizedQuery, revision);
    }, ADDRESS_SEARCH_DEBOUNCE_MS);
  }

  cancel(): void {
    this.revision += 1;

    if (this.timer !== undefined) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }

    this.request?.abort();
    this.request = undefined;
  }

  private async execute(
    query: string,
    revision: number,
  ): Promise<void> {
    if (revision !== this.revision) {
      return;
    }

    const request = new AbortController();

    this.request = request;

    this.onStateChange({ status: "loading" });

    try {
      const suggestions = await this.service.search(
        query,
        request.signal,
      );

      if (
        revision !== this.revision ||
        request.signal.aborted
      ) {
        return;
      }

      this.onStateChange(
        suggestions.length > 0
          ? { status: "success", suggestions }
          : { status: "empty" },
      );
    } catch {
      if (
        revision === this.revision &&
        !request.signal.aborted
      ) {
        this.onStateChange({ status: "error" });
      }
    } finally {
      if (this.request === request) {
        this.request = undefined;
      }
    }
  }
}
