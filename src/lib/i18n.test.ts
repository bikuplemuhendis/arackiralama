import { describe, expect, it } from "vitest";
import { interpolate, translate } from "@/lib/i18n";

describe("i18n", () => {
  it("falls back from unknown locale to Turkish", () => {
    expect(translate("xx", "nav.home")).toBe("Ana Sayfa");
  });

  it("serves English catalog keys", () => {
    expect(translate("en", "nav.vehicles")).toBe("Fleet");
  });

  it("interpolates placeholders", () => {
    expect(interpolate("{{count}} gün", { count: 3 })).toBe("3 gün");
  });
});
