import { randomBytes } from "node:crypto";
import type { Campaign, Extra, Location, Vehicle } from "@prisma/client";
import { isVehicleAvailable } from "@/lib/availability";
import { prisma } from "@/lib/prisma";
import { dispatchNotification } from "@/lib/notifications";
import { calculateQuote, pickSeasonalRate } from "@/lib/pricing";
import { getBrandSettings } from "@/lib/settings";

export function makeReservationCode(): string {
  return `RCP-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function assertAvailable(
  vehicleId: string,
  pickupAt: Date,
  dropoffAt: Date,
  ignoreReservationId?: string,
): Promise<void> {
  const windows = await prisma.reservation.findMany({
    where: {
      vehicleId,
      status: { in: ["PENDING", "CONFIRMED", "ACTIVE"] },
      ...(ignoreReservationId ? { id: { not: ignoreReservationId } } : {}),
    },
    select: { pickupAt: true, dropoffAt: true, status: true },
  });
  if (!isVehicleAvailable(windows, pickupAt, dropoffAt)) {
    throw new Error("VEHICLE_UNAVAILABLE");
  }
}

export async function createReservation(input: {
  vehicle: Vehicle;
  pickup: Location;
  dropoff: Location;
  pickupAt: Date;
  dropoffAt: Date;
  extras: Extra[];
  campaign?: Campaign | null;
  userId?: string | null;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  notes?: string;
  locale?: string;
}) {
  await assertAvailable(input.vehicle.id, input.pickupAt, input.dropoffAt);
  const brand = await getBrandSettings();
  const seasons = await prisma.seasonalPrice.findMany({
    where: { vehicleId: input.vehicle.id },
  });
  const dailyRateKurus = pickSeasonalRate(
    input.vehicle.dailyRateKurus,
    seasons,
    input.pickupAt,
  );
  const oneWayFeeKurus =
    input.pickup.id === input.dropoff.id ? 0 : brand.oneWayFeeKurus;
  const quote = calculateQuote({
    dailyRateKurus,
    pickupAt: input.pickupAt,
    dropoffAt: input.dropoffAt,
    extras: input.extras.map((extra) => ({
      dailyRateKurus: extra.dailyRateKurus,
      oneTimeKurus: extra.oneTimeKurus,
    })),
    oneWayFeeKurus,
    percentOff: input.campaign?.percentOff,
    amountOffKurus: input.campaign?.amountOffKurus,
    taxRate: brand.taxRate,
  });

  const reservation = await prisma.reservation.create({
    data: {
      code: makeReservationCode(),
      userId: input.userId ?? undefined,
      guestName: input.guestName,
      guestEmail: input.guestEmail,
      guestPhone: input.guestPhone,
      vehicleId: input.vehicle.id,
      pickupLocationId: input.pickup.id,
      dropoffLocationId: input.dropoff.id,
      pickupAt: input.pickupAt,
      dropoffAt: input.dropoffAt,
      dailyRateKurus,
      days: quote.days,
      extrasTotalKurus: quote.extrasTotalKurus,
      oneWayFeeKurus: quote.oneWayFeeKurus,
      discountKurus: quote.discountKurus,
      taxKurus: quote.taxKurus,
      totalKurus: quote.totalKurus,
      notes: input.notes,
      campaignId: input.campaign?.id,
      extras: {
        create: input.extras.map((extra) => ({
          extraId: extra.id,
          amountKurus:
            extra.dailyRateKurus * quote.days + extra.oneTimeKurus,
        })),
      },
    },
    include: {
      vehicle: true,
      pickupLocation: { include: { translations: true } },
      dropoffLocation: { include: { translations: true } },
    },
  });

  await dispatchNotification({
    event: "RESERVATION_CREATED",
    locale: input.locale,
    customerEmail: input.guestEmail,
    customerUserId: input.userId,
    customerName: input.guestName,
    payload: {
      code: reservation.code,
      name: input.guestName,
      vehicle: `${input.vehicle.brand} ${input.vehicle.model}`,
      total: String(quote.totalKurus),
      days: quote.days,
    },
    title: `Yeni rezervasyon ${reservation.code}`,
    body: `${input.guestName} · ${input.vehicle.brand} ${input.vehicle.model}`,
  });

  return reservation;
}
