export type OccupancyWindow = {
  pickupAt: Date;
  dropoffAt: Date;
  status?: string;
};

const BLOCKING = new Set(["PENDING", "CONFIRMED", "ACTIVE"]);

export function rangesOverlap(
  aStart: Date,
  aEnd: Date,
  bStart: Date,
  bEnd: Date,
): boolean {
  return aStart < bEnd && aEnd > bStart;
}

export function isVehicleAvailable(
  windows: OccupancyWindow[],
  pickupAt: Date,
  dropoffAt: Date,
): boolean {
  if (!(pickupAt instanceof Date) || !(dropoffAt instanceof Date)) return false;
  if (dropoffAt <= pickupAt) return false;
  return !windows.some((window) => {
    if (window.status && !BLOCKING.has(window.status)) return false;
    return rangesOverlap(pickupAt, dropoffAt, window.pickupAt, window.dropoffAt);
  });
}
