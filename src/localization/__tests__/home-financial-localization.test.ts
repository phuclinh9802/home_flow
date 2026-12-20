import { describe, expect, test } from "@jest/globals";

import { formatLocalizedNumber } from "@/localization/formatting/format-number";
import { createLocalizationInstance } from "../config";

describe("Home financial localization", () => {
  describe("Monthly transaction counts", () => {
    test.each([
      [0, "No transactions recorded this month."],
      [1, "1 recorded transaction this month."],
      [12, "12 recorded transactions this month."],
    ])("translates English monthly count %i", async (count, expected) => {
      const instance = await createLocalizationInstance("en");

      expect(
        instance.t("finance.recordedThisMonth", {
          count,
          formattedCount: formatLocalizedNumber(count, "en-US"),
        }),
      ).toBe(expected);
    });

    test.each([
      [0, "Chưa ghi nhận giao dịch nào trong tháng này."],
      [1, "Đã ghi nhận 1 giao dịch trong tháng này."],
      [12, "Đã ghi nhận 12 giao dịch trong tháng này."],
    ])("translates Vietnamese monthly count %i", async (count, expected) => {
      const instance = await createLocalizationInstance("vi");

      expect(
        instance.t("finance.recordedThisMonth", {
          count,
          formattedCount: formatLocalizedNumber(count, "vi-VN"),
        }),
      ).toBe(expected);
    });
  });

  describe("Reporting period transaction counts", () => {
    test.each([
      [0, "No transactions recorded this period."],
      [1, "1 recorded transaction this period."],
      [12, "12 recorded transactions this period."],
    ])("translates English period count %i", async (count, expected) => {
      const instance = await createLocalizationInstance("en");

      expect(
        instance.t("finance.recordedThisPeriod", {
          count,
          formattedCount: formatLocalizedNumber(count, "en-US"),
        }),
      ).toBe(expected);
    });

    test.each([
      [0, "Chưa ghi nhận giao dịch nào trong kỳ này."],
      [1, "Đã ghi nhận 1 giao dịch trong kỳ này."],
      [12, "Đã ghi nhận 12 giao dịch trong kỳ này."],
    ])("translates Vietnamese period count %i", async (count, expected) => {
      const instance = await createLocalizationInstance("vi");

      expect(
        instance.t("finance.recordedThisPeriod", {
          count,
          formattedCount: formatLocalizedNumber(count, "vi-VN"),
        }),
      ).toBe(expected);
    });
  });

  describe("Property identity interpolation", () => {
    test("preserves property name in English", async () => {
      const instance = await createLocalizationInstance("en");

      expect(
        instance.t("home.manageProperty", {
          name: "My Home & Garden",
        }),
      ).toBe("Manage My Home & Garden");
    });

    test("preserves property name in Vietnamese", async () => {
      const instance = await createLocalizationInstance("vi");

      expect(
        instance.t("home.manageProperty", {
          name: "My Home & Garden",
        }),
      ).toBe("Quản lý My Home & Garden");
    });
  });

  describe("Financial reporting labels", () => {
    test("interpolates English reporting metric", async () => {
      const instance = await createLocalizationInstance("en");

      expect(
        instance.t("finance.reportingMetric", {
          period: "December",
          metric: instance.t("finance.netCashOutflow"),
        }),
      ).toBe("December · Net cash outflow");
    });

    test("interpolates Vietnamese reporting metric", async () => {
      const instance = await createLocalizationInstance("vi");

      expect(
        instance.t("finance.reportingMetric", {
          period: "December",
          metric: instance.t("finance.netCashOutflow"),
        }),
      ).toBe("December · Dòng tiền chi ròng");
    });
  });

  describe("Cash flow coverage accessibility", () => {
    test("interpolates English coverage percentage", async () => {
      const instance = await createLocalizationInstance("en");

      expect(
        instance.t("finance.coveragePercent", {
          value: "58.3",
        }),
      ).toBe("58.3 percent");
    });

    test("interpolates Vietnamese coverage percentage", async () => {
      const instance = await createLocalizationInstance("vi");

      expect(
        instance.t("finance.coveragePercent", {
          value: "58.3",
        }),
      ).toBe("58.3 phần trăm");
    });

    test("translates English zero-outflow descriptions", async () => {
      const instance = await createLocalizationInstance("en");

      expect(instance.t("finance.noRecordedCashOutflow")).toBe(
        "No recorded cash outflow",
      );

      expect(instance.t("finance.noRecordedCashOutflowForPeriod")).toBe(
        "No recorded cash outflow for this period.",
      );
    });

    test("translates Vietnamese zero-outflow descriptions", async () => {
      const instance = await createLocalizationInstance("vi");

      expect(instance.t("finance.noRecordedCashOutflow")).toBe(
        "Chưa ghi nhận khoản tiền ra nào",
      );

      expect(instance.t("finance.noRecordedCashOutflowForPeriod")).toBe(
        "Chưa ghi nhận khoản tiền ra nào trong kỳ này.",
      );
    });
  });

  describe("Localized large financial record counts", () => {
    test.each([
      ["en", "en-US", "1,250 recorded transactions this month."],
      ["vi", "vi-VN", "Đã ghi nhận 1.250 giao dịch trong tháng này."],
    ] as const)(
      "formats large monthly counts in %s",
      async (language, locale, expected) => {
        const instance = await createLocalizationInstance(language);

        const count = 1250;

        expect(
          instance.t("finance.recordedThisMonth", {
            count,
            formattedCount: formatLocalizedNumber(count, locale),
          }),
        ).toBe(expected);
      },
    );

    test.each([
      ["en", "en-US", "10,000 recorded transactions this period."],
      ["vi", "vi-VN", "Đã ghi nhận 10.000 giao dịch trong kỳ này."],
    ] as const)(
      "formats large reporting period counts in %s",
      async (language, locale, expected) => {
        const instance = await createLocalizationInstance(language);

        const count = 10000;

        expect(
          instance.t("finance.recordedThisPeriod", {
            count,
            formattedCount: formatLocalizedNumber(count, locale),
          }),
        ).toBe(expected);
      },
    );
  });
});
