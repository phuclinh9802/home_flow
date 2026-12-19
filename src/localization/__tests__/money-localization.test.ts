import { describe, expect, test } from "@jest/globals";

import { createLocalizationInstance } from "../config";

describe("Money localization", () => {
  describe("Reporting periods", () => {
    test.each([
      ["en", ["1M", "3M", "6M", "YTD", "ALL"]],
      ["vi", ["1T", "3T", "6T", "TĐN", "Tất cả"]],
    ] as const)(
      "translates reporting controls in %s",
      async (language, expected) => {
        const instance = await createLocalizationInstance(language);

        expect([
          instance.t("periods.month"),
          instance.t("periods.threeMonths"),
          instance.t("periods.sixMonths"),
          instance.t("periods.yearToDate"),
          instance.t("periods.allTime"),
        ]).toEqual(expected);
      },
    );

    test.each([
      ["en", "All recorded history"],
      ["vi", "Toàn bộ lịch sử giao dịch"],
    ] as const)(
      "translates all-time reporting in %s",
      async (language, expected) => {
        const instance = await createLocalizationInstance(language);

        expect(instance.t("periods.allRecordedHistory")).toBe(expected);
      },
    );
  });

  describe("Filtered transaction counts", () => {
    test.each([
      [0, 0, "0 of 0 transactions"],
      [1, 1, "1 of 1 transaction"],
      [2, 8, "2 of 8 transactions"],
      [0, 8, "0 of 8 transactions"],
    ])(
      "translates English results %i of %i",
      async (filtered, count, expected) => {
        const instance = await createLocalizationInstance("en");

        expect(
          instance.t("transactionHistory.results", {
            filtered,
            count,
          }),
        ).toBe(expected);
      },
    );

    test.each([
      [0, 0, "0 trên 0 giao dịch"],
      [1, 1, "1 trên 1 giao dịch"],
      [2, 8, "2 trên 8 giao dịch"],
      [0, 8, "0 trên 8 giao dịch"],
    ])(
      "translates Vietnamese results %i of %i",
      async (filtered, count, expected) => {
        const instance = await createLocalizationInstance("vi");

        expect(
          instance.t("transactionHistory.results", {
            filtered,
            count,
          }),
        ).toBe(expected);
      },
    );
  });

  describe("Record counts", () => {
    test.each([
      [0, "0 records"],
      [1, "1 record"],
      [12, "12 records"],
    ])("translates English record count %i", async (count, expected) => {
      const instance = await createLocalizationInstance("en");

      expect(
        instance.t("transactionHistory.records", {
          count,
        }),
      ).toBe(expected);
    });

    test.each([
      [0, "0 giao dịch"],
      [1, "1 giao dịch"],
      [12, "12 giao dịch"],
    ])("translates Vietnamese record count %i", async (count, expected) => {
      const instance = await createLocalizationInstance("vi");

      expect(
        instance.t("transactionHistory.records", {
          count,
        }),
      ).toBe(expected);
    });
  });

  describe("Relative dates", () => {
    test.each([
      ["en", "Today", "Yesterday"],
      ["vi", "Hôm nay", "Hôm qua"],
    ] as const)(
      "translates relative dates in %s",
      async (language, today, yesterday) => {
        const instance = await createLocalizationInstance(language);

        expect(instance.t("common.today")).toBe(today);
        expect(instance.t("common.yesterday")).toBe(yesterday);
      },
    );
  });

  describe("Transaction accessibility", () => {
    test.each(["en", "vi"] as const)(
      "preserves transaction data in %s",
      async (language) => {
        const instance = await createLocalizationInstance(language);

        expect(
          instance.t("transactionHistory.transactionAccessibilityLabel", {
            description: "Sửa bếp & kitchen repair",
            category: "Home Maintenance",
            amount: "−$100.00",
            date: "Dec 11",
          }),
        ).toBe("Sửa bếp & kitchen repair, Home Maintenance, −$100.00, Dec 11");
      },
    );

    test.each(["en", "vi"] as const)(
      "preserves category and date in %s",
      async (language) => {
        const instance = await createLocalizationInstance(language);

        expect(
          instance.t("transactionHistory.categoryWithDate", {
            category: "Electricity",
            date: "Dec 11",
          }),
        ).toBe("Electricity · Dec 11");
      },
    );
  });

  describe("History states", () => {
    test.each([
      [
        "en",
        "No transactions",
        "No matching transactions",
        "Unable to load transactions",
        "Loading transactions",
      ],
      [
        "vi",
        "Chưa có giao dịch",
        "Không tìm thấy giao dịch phù hợp",
        "Không thể tải giao dịch",
        "Đang tải giao dịch",
      ],
    ] as const)(
      "distinguishes history states in %s",
      async (language, empty, filtered, error, loading) => {
        const instance = await createLocalizationInstance(language);

        expect(instance.t("transactionHistory.noTransactions")).toBe(empty);

        expect(instance.t("transactionHistory.noMatchingTransactions")).toBe(
          filtered,
        );

        expect(instance.t("transactionHistory.loadFailedTitle")).toBe(error);

        expect(instance.t("transactionHistory.loadingTransactions")).toBe(
          loading,
        );
      },
    );
  });

  test("updates labels after changing language", async () => {
    const instance = await createLocalizationInstance("en");

    const counts = {
      filtered: 2,
      count: 8,
    };

    expect(instance.t("transactionHistory.results", counts)).toBe(
      "2 of 8 transactions",
    );

    await instance.changeLanguage("vi");

    expect(instance.t("transactionHistory.results", counts)).toBe(
      "2 trên 8 giao dịch",
    );

    await instance.changeLanguage("en");

    expect(instance.t("transactionHistory.results", counts)).toBe(
      "2 of 8 transactions",
    );

    expect(counts).toEqual({
      filtered: 2,
      count: 8,
    });
  });
});
