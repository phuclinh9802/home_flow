export type AddressSuggestion = {
  readonly id: string;
  readonly label: string;
  readonly primaryText: string;
  readonly secondaryText?: string;
};

export type AddressSearchRequest = {
  readonly query: string;
  readonly limit: number;
  readonly signal?: AbortSignal;
};

export interface AddressSearchProviderPort {
  search(
    request: AddressSearchRequest,
  ): Promise<readonly AddressSuggestion[]>;
}
