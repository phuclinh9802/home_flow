import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    jest,
} from "@jest/globals";

import type { AddressSuggestion } from "@/application/ports/address-search-provider";
import type { AddressSearchService } from "@/application/services/address-search.service";

import {
    ADDRESS_SEARCH_DEBOUNCE_MS,
    AddressSearchController,
    type AddressSearchState,
} from "../address-search-controller";

const suggestion: AddressSuggestion = {
  id: "address-1",
  label: "123 Example Street, Austin, TX",
  primaryText: "123 Example Street",
  secondaryText: "Austin, TX",
};

describe("AddressSearchController", () => {
  const search = jest.fn<AddressSearchService["search"]>();
  const onStateChange =
    jest.fn<(state: AddressSearchState) => void>();

  let controller: AddressSearchController;

  beforeEach(() => {
    jest.useFakeTimers();

    search.mockReset();
    search.mockResolvedValue([suggestion]);

    onStateChange.mockClear();

    controller = new AddressSearchController(
      { search },
      onStateChange,
    );
  });

  afterEach(() => {
    controller.cancel();
    jest.useRealTimers();
  });

  async function advanceDebounce(): Promise<void> {
    await jest.advanceTimersByTimeAsync(
      ADDRESS_SEARCH_DEBOUNCE_MS,
    );
  }

  it("does not search for short queries", async () => {
    controller.search("ab");

    await advanceDebounce();

    expect(search).not.toHaveBeenCalled();

    expect(onStateChange).toHaveBeenLastCalledWith({
      status: "idle",
    });
  });

  it("does not search for oversized queries", async () => {
    controller.search("a".repeat(501));

    await advanceDebounce();

    expect(search).not.toHaveBeenCalled();
  });

  it("waits for the debounce interval", async () => {
    controller.search("123 Main");

    await jest.advanceTimersByTimeAsync(349);

    expect(search).not.toHaveBeenCalled();

    await jest.advanceTimersByTimeAsync(1);

    expect(search).toHaveBeenCalledTimes(1);
  });

  it("searches only the latest typed query", async () => {
    controller.search("123");
    controller.search("123 Main");
    controller.search("123 Main Street");

    await advanceDebounce();

    expect(search).toHaveBeenCalledTimes(1);

    expect(search).toHaveBeenCalledWith(
      "123 Main Street",
      expect.anything(),
    );
  });

  it("normalizes whitespace", async () => {
    controller.search("  123   Main  ");

    await advanceDebounce();

    expect(search).toHaveBeenCalledWith(
      "123 Main",
      expect.anything(),
    );
  });

  it("emits waiting, loading and success", async () => {
    controller.search("123 Main");

    await advanceDebounce();

    expect(onStateChange.mock.calls).toEqual([
      [{ status: "waiting" }],
      [{ status: "loading" }],
      [{ status: "success", suggestions: [suggestion] }],
    ]);
  });

  it("emits empty when no suggestions exist", async () => {
    search.mockResolvedValue([]);

    controller.search("Unknown");

    await advanceDebounce();

    expect(onStateChange).toHaveBeenLastCalledWith({
      status: "empty",
    });
  });

  it("emits error when the provider fails", async () => {
    search.mockRejectedValue(new Error("Network failure"));

    controller.search("123 Main");

    await advanceDebounce();

    expect(onStateChange).toHaveBeenLastCalledWith({
      status: "error",
    });
  });

  it("cancels a pending debounce", async () => {
    controller.search("123 Main");
    controller.cancel();

    await advanceDebounce();

    expect(search).not.toHaveBeenCalled();
  });

  it("aborts an active request", async () => {
    search.mockImplementation(
      () => new Promise(() => {}),
    );

    controller.search("123 Main");

    await advanceDebounce();

    const signal = search.mock.calls[0][1];

    controller.cancel();

    expect(signal?.aborted).toBe(true);
  });

  it("ignores outdated successful responses", async () => {
    let resolveOld!: (value: AddressSuggestion[]) => void;

    search.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveOld = resolve;
        }),
    );

    controller.search("Old address");
    await advanceDebounce();

    controller.search("New address");
    await advanceDebounce();

    onStateChange.mockClear();

    resolveOld([suggestion]);

    await Promise.resolve();

    expect(onStateChange).not.toHaveBeenCalled();
  });

  it("ignores outdated request failures", async () => {
    let rejectOld!: (error: Error) => void;

    search.mockImplementationOnce(
      () =>
        new Promise((_, reject) => {
          rejectOld = reject;
        }),
    );

    controller.search("Old address");
    await advanceDebounce();

    controller.search("New address");
    await advanceDebounce();

    onStateChange.mockClear();

    rejectOld(new Error("Outdated request"));

    await Promise.resolve();

    expect(onStateChange).not.toHaveBeenCalled();
  });

  it("allows searching again after an error", async () => {
    search.mockRejectedValueOnce(new Error("Offline"));

    controller.search("123 Main");
    await advanceDebounce();

    controller.search("123 Main");
    await advanceDebounce();

    expect(onStateChange).toHaveBeenLastCalledWith({
      status: "success",
      suggestions: [suggestion],
    });
  });
});
