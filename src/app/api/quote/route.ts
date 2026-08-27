import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { calculateQuote, pickSeasonalRate } from "@/lib/pricing";
import { getBrandSettings } from "@/lib/settings";

const schema = z.object({
  vehicleSlug: z.string(),
  pickupAt: z.string(),
  dropoffAt: z.string(),
  pickupLocationId: z.string().optional(),
  dropoffLocationId: z.string().optional(),
  extraIds: z.array(z.string()).optional(),
  coupon: z.string().optional(),
});

export async function POST(request: Request) {
  const body = schema.safeParse(await request.json());
  if (!body.success) {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  const vehicle = await prisma.vehicle.findUnique({
    where: { slug: body.data.vehicleSlug },
    include: { seasonalPrices: true },
  });
  if (!vehicle) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const extras = body.data.extraIds?.length
    ? await prisma.extra.findMany({ where: { id: { in: body.data.extraIds } } })
    : [];
  const campaign = body.data.coupon
    ? await prisma.campaign.findFirst({ where: { code: body.data.coupon.toUpperCase(), active: true } })
    : null;
  const brand = await getBrandSettings();
  const pickupAt = new Date(body.data.pickupAt);
  const dropoffAt = new Date(body.data.dropoffAt);
  const oneWay =
    body.data.pickupLocationId &&
    body.data.dropoffLocationId &&
    body.data.pickupLocationId !== body.data.dropoffLocationId
      ? brand.oneWayFeeKurus
      : 0;
  const quote = calculateQuote({
    dailyRateKurus: pickSeasonalRate(vehicle.dailyRateKurus, vehicle.seasonalPrices, pickupAt),
    pickupAt,
    dropoffAt,
    extras: extras.map((extra) => ({
      dailyRateKurus: extra.dailyRateKurus,
      oneTimeKurus: extra.oneTimeKurus,
    })),
    oneWayFeeKurus: oneWay,
    percentOff: campaign?.percentOff,
    amountOffKurus: campaign?.amountOffKurus,
    taxRate: brand.taxRate,
  });
  return NextResponse.json(quote);
}
