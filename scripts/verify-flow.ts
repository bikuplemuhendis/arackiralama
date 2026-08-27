import { prisma } from "../src/lib/prisma";
import { createReservation } from "../src/lib/reservations";

async function main() {
  const vehicle = await prisma.vehicle.findUniqueOrThrow({ where: { slug: "bmw-3-serisi" } });
  const pickup = await prisma.location.findUniqueOrThrow({ where: { code: "IST" } });
  const dropoff = await prisma.location.findUniqueOrThrow({ where: { code: "AYT" } });
  const extras = await prisma.extra.findMany({ take: 2 });
  const campaign = await prisma.campaign.findFirst({ where: { code: "ERKEN20" } });
  const reservation = await createReservation({
    vehicle,
    pickup,
    dropoff,
    pickupAt: new Date("2026-10-01T10:00:00Z"),
    dropoffAt: new Date("2026-10-05T10:00:00Z"),
    extras,
    campaign,
    guestName: "Mehmet Demir",
    guestEmail: "mehmet@example.com",
    guestPhone: "05320001111",
    locale: "tr",
  });
  const logs = await prisma.notificationLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 10,
  });
  const inbox = await prisma.notification.count({
    where: { title: { contains: reservation.code } },
  });
  console.log(
    JSON.stringify(
      {
        code: reservation.code,
        days: reservation.days,
        oneWayFeeKurus: reservation.oneWayFeeKurus,
        discountKurus: reservation.discountKurus,
        totalKurus: reservation.totalKurus,
        inbox,
        logStatuses: logs.map((log) => `${log.channelType}:${log.status}:${log.event}`),
      },
      null,
      2,
    ),
  );
  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
