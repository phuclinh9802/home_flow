import { describe, expect, it } from "@jest/globals";

import { normalizeSearchText } from "../normalize-search-text";

describe("normalizeSearchText", () => {
  it.each([
    ["Tiền điện", "tien dien"],
    ["TIỀN ĐIỆN", "tien dien"],
    ["tiền nước", "tien nuoc"],
    ["Bảo hiểm nhà", "bao hiem nha"],
    ["Thu nhập cho thuê", "thu nhap cho thue"],
    ["Kiểm thử HomeFlow", "kiem thu homeflow"],
    ["Chăm sóc sân vườn", "cham soc san vuon"],
    ["Sửa chữa nhà", "sua chua nha"],
    ["Đ", "d"],
    ["đ", "d"],
    ["Đường điện", "duong dien"],
    ["Electricity", "electricity"],
    ["HOME INSURANCE", "home insurance"],
    ["  tien dien  ", "tien dien"],
    ["Tiền    điện", "tien dien"],
    ["Tiền\tđiện", "tien dien"],
    ["Tiền\nđiện", "tien dien"],
    ["", ""],
    ["   ", ""],
    ["1234.56", "1234.56"],
    ["Home & Garden", "home & garden"],
    ["Wi-Fi", "wi-fi"],
    ["🏠 HomeFlow", "🏠 homeflow"],
    ["Café", "cafe"],
  ])("normalizes %j to %j", (input, expected) => {
    expect(normalizeSearchText(input)).toBe(expected);
  });

  it("handles decomposed Unicode characters", () => {
    const input = "Tiền điện".normalize("NFD");

    expect(normalizeSearchText(input)).toBe("tien dien");
  });

  it("produces the same result for equivalent queries", () => {
    const queries = ["Tiền điện", "TIỀN ĐIỆN", "tien dien", "  tien   dien  "];

    expect(new Set(queries.map(normalizeSearchText)).size).toBe(1);
  });

  it("is idempotent", () => {
    const normalized = normalizeSearchText("  TIỀN ĐIỆN ");

    expect(normalizeSearchText(normalized)).toBe(normalized);
  });

  it("preserves the original input", () => {
    const original = "Kiểm thử HomeFlow";

    expect(normalizeSearchText(original)).toBe("kiem thu homeflow");

    expect(original).toBe("Kiểm thử HomeFlow");
  });
});
