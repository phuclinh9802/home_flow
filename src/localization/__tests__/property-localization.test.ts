import { describe, expect, it } from "@jest/globals";

import { PropertyError } from "@/application/errors/property-error";

import { getPropertyErrorTranslationKey } from "@/features/property/utils/property-error-message";

import { createLocalizationInstance } from "../config";
import { en } from "../resources/en";
import { vi } from "../resources/vi";

describe("property localization", () => {
  it("translates property form labels in English", async () => {
    const i18n = await createLocalizationInstance("en");

    expect(i18n.t("property.name")).toBe("Property name");

    expect(i18n.t("property.address")).toBe("Property address");

    expect(i18n.t("property.purchasePrice")).toBe("Original purchase price");

    expect(i18n.t("property.purchaseDate")).toBe("Purchase date");
  });

  it("translates property form labels in Vietnamese", async () => {
    const i18n = await createLocalizationInstance("vi");

    expect(i18n.t("property.name")).toBe("Tên nhà");

    expect(i18n.t("property.address")).toBe("Địa chỉ nhà");

    expect(i18n.t("property.purchasePrice")).toBe("Giá mua nhà ban đầu");

    expect(i18n.t("property.purchaseDate")).toBe("Ngày mua nhà");
  });

  it("translates setup and edit actions", async () => {
    const english = await createLocalizationInstance("en");

    const vietnamese = await createLocalizationInstance("vi");

    expect(english.t("property.createProperty")).toBe("Create my property");

    expect(vietnamese.t("property.createProperty")).toBe("Thêm nhà của tôi");

    expect(english.t("property.saveChanges")).toBe("Save changes");

    expect(vietnamese.t("property.saveChanges")).toBe("Lưu thay đổi");
  });

  it("translates missing property values", async () => {
    const english = await createLocalizationInstance("en");

    const vietnamese = await createLocalizationInstance("vi");

    expect(english.t("property.notProvided")).toBe("Not provided");

    expect(vietnamese.t("property.notProvided")).toBe("Chưa cung cấp");
  });

  it("translates the discard confirmation", async () => {
    const i18n = await createLocalizationInstance("vi");

    expect(i18n.t("property.discardTitle")).toBe("Hủy thay đổi?");

    expect(i18n.t("property.keepEditing")).toBe("Tiếp tục chỉnh sửa");

    expect(i18n.t("property.discardChanges")).toBe("Hủy thay đổi");
  });

  it("translates the success notification", async () => {
    const english = await createLocalizationInstance("en");

    const vietnamese = await createLocalizationInstance("vi");

    expect(english.t("property.updated")).toBe("Property updated");

    expect(vietnamese.t("property.updated")).toBe("Đã cập nhật thông tin nhà");
  });

  it("translates an existing error after switching language", async () => {
    const i18n = await createLocalizationInstance("en");

    const error = new PropertyError(
      "NAME_REQUIRED",
      "Property name is required.",
    );

    const key = getPropertyErrorTranslationKey(error, "create");

    expect(i18n.t(key)).toBe("Property name is required.");

    await i18n.changeLanguage("vi");

    expect(i18n.t(key)).toBe("Vui lòng nhập tên nhà.");

    await i18n.changeLanguage("en");

    expect(i18n.t(key)).toBe("Property name is required.");
  });

  it("does not expose unknown technical error messages", async () => {
    const i18n = await createLocalizationInstance("vi");

    const key = getPropertyErrorTranslationKey(
      new Error("SQLITE_CONSTRAINT_FOREIGNKEY"),
      "update",
    );

    expect(i18n.t(key)).toBe(
      "Không thể cập nhật thông tin nhà. Vui lòng thử lại.",
    );

    expect(i18n.t(key)).not.toContain("SQLITE");
  });

  it("provides matching property error dictionaries", () => {
    expect(Object.keys(vi.property.errors).sort()).toEqual(
      Object.keys(en.property.errors).sort(),
    );
  });

  it("provides nonempty property error translations", () => {
    for (const dictionary of [en, vi]) {
      for (const message of Object.values(dictionary.property.errors)) {
        expect(message.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
