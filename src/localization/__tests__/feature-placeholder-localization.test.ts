import { describe, expect, it } from "@jest/globals";
import { en } from "../resources/en";
import { vi } from "../resources/vi";

describe("Feature placeholder localization", () => {
  it.each([
    ["forecast", "Forecast", "Dự báo"],
    ["projects", "Projects", "Dự án"],
    ["services", "Services", "Dịch vụ"],
  ] as const)(
    "provides localized navigation titles for %s",
    (key, english, vietnamese) => {
      expect(en.navigation[key]).toBe(english);
      expect(vi.navigation[key]).toBe(vietnamese);
    },
  );

  it.each([
    [
      "forecastDescription",
      "Understand your future homeownership costs.",
      "Hiểu rõ chi phí sở hữu nhà trong tương lai.",
    ],
    [
      "projectsDescription",
      "Plan and budget your home improvements.",
      "Lập kế hoạch và dự trù ngân sách cải tạo nhà.",
    ],
    [
      "servicesDescription",
      "Manage contractors, quotes and maintenance.",
      "Quản lý nhà thầu, báo giá và bảo trì nhà.",
    ],
  ] as const)(
    "provides localized descriptions for %s",
    (key, english, vietnamese) => {
      expect(en.featurePlaceholders[key]).toBe(english);
      expect(vi.featurePlaceholders[key]).toBe(vietnamese);
    },
  );

  it("maintains feature placeholder resource parity", () => {
    expect(Object.keys(vi.featurePlaceholders).sort()).toEqual(
      Object.keys(en.featurePlaceholders).sort(),
    );
  });
});
