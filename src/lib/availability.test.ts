import { describe, expect, it } from "vitest";
import { isVehicleAvailable, rangesOverlap } from "@/lib/availability";

describe("rangesOverlap", () => {
  it("detects overlapping rentals", () => {
    expect(
      rangesOverlap(
        new Date("2026-08-01"),
        new Date("2026-08-05"),
        new Date("2026-08-04"),
        new Date("2026-08-08"),
      ),
    ).toBe(true);
  });

  it("allows back-to-back handoff", () => {
    expect(
      rangesOverlap(
        new Date("2026-08-01"),
        new Date("2026-08-05"),
        new Date("2026-08-05"),
        new Date("2026-08-08"),
      ),
    ).toBe(false);
  });
});

describe("isVehicleAvailable", () => {
  const booked = [
    {
      pickupAt: new Date("2026-08-10T10:00:00Z"),
      dropoffAt: new Date("2026-08-12T10:00:00Z"),
      status: "CONFIRMED",
    },
  ];

  it("blocks confirmed occupancy", () => {
    expect(
      isVehicleAvailable(
        booked,
        new Date("2026-08-11T10:00:00Z"),
        new Date("2026-08-13T10:00:00Z"),
      ),
    ).toBe(false);
  });

  it("ignores cancelled occupancy", () => {
    expect(
      isVehicleAvailable(
        [{ ...booked[0], status: "CANCELLED" }],
        new Date("2026-08-11T10:00:00Z"),
        new Date("2026-08-13T10:00:00Z"),
      ),
    ).toBe(true);
  });
});
