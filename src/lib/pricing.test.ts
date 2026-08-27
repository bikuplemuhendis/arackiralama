import { describe, expect, it } from "vitest";
import { applyDiscount, calculateQuote, rentalDays } from "@/lib/pricing";
import { liraToKurus } from "@/lib/money";

describe("rentalDays", () => {
  it("counts a 26-hour window as 2 days", () => {
    const pickup = new Date("2026-07-01T10:00:00Z");
    const dropoff = new Date("2026-07-02T12:00:00Z");
    expect(rentalDays(pickup, dropoff)).toBe(2);
  });

  it("never returns less than one day", () => {
    const pickup = new Date("2026-07-01T10:00:00Z");
    expect(rentalDays(pickup, pickup)).toBe(1);
  });
});

describe("calculateQuote", () => {
  it("applies extras, one-way fee and percent campaign for TR pricing", () => {
    const quote = calculateQuote({
      dailyRateKurus: liraToKurus(2250),
      pickupAt: new Date("2026-08-01T10:00:00Z"),
      dropoffAt: new Date("2026-08-04T10:00:00Z"),
      extras: [{ dailyRateKurus: liraToKurus(150), oneTimeKurus: 0 }],
      oneWayFeeKurus: liraToKurus(750),
      percentOff: 20,
    });
    expect(quote.days).toBe(3);
    expect(quote.vehicleSubtotalKurus).toBe(liraToKurus(6750));
    expect(quote.extrasTotalKurus).toBe(liraToKurus(450));
    expect(quote.oneWayFeeKurus).toBe(liraToKurus(750));
    expect(quote.subtotalKurus).toBe(liraToKurus(7950));
    expect(quote.discountKurus).toBe(liraToKurus(1590));
    expect(quote.totalKurus).toBe(liraToKurus(6360));
  });
});

describe("applyDiscount", () => {
  it("cannot exceed the subtotal", () => {
    expect(applyDiscount(1000, 100, 500)).toBe(1000);
  });
});
