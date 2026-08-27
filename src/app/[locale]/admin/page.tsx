import { getCurrentUser } from "@/lib/auth";
import { createTranslator } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { locPath } from "@/lib/paths";
import { prisma } from "@/lib/prisma";

export default async function AdminHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = createTranslator(locale);
  const user = await getCurrentUser();
  const [reservations, vehicles, unread, revenue] = await Promise.all([
    prisma.reservation.groupBy({ by: ["status"], _count: true }),
    prisma.vehicle.count({ where: { active: true } }),
    prisma.notification.count({ where: { userId: user?.id, readAt: null } }),
    prisma.reservation.aggregate({
      _sum: { totalKurus: true },
      where: { status: { in: ["CONFIRMED", "ACTIVE", "COMPLETED"] } },
    }),
  ]);
  const latest = await prisma.reservation.findMany({
    take: 8,
    orderBy: { createdAt: "desc" },
    include: { vehicle: true },
  });
  const count = (status: string) =>
    reservations.find((item) => item.status === status)?._count ?? 0;
  return (
    <div>
      <h1>{t("admin.dashboard")}</h1>
      <div className="stat-grid">
        <div className="stat">
          <small>{t("admin.reservations")}</small>
          <b>{count("PENDING") + count("CONFIRMED") + count("ACTIVE")}</b>
        </div>
        <div className="stat">
          <small>{t("admin.vehicles")}</small>
          <b>{vehicles}</b>
        </div>
        <div className="stat">
          <small>{t("admin.inbox")}</small>
          <b>{unread}</b>
        </div>
        <div className="stat">
          <small>{t("booking.total")}</small>
          <b>{formatMoney(revenue._sum.totalKurus ?? 0, locale)}</b>
        </div>
      </div>
      <table className="table">
        <thead>
          <tr>
            <th>{t("booking.code")}</th>
            <th>{t("booking.driver")}</th>
            <th>{t("nav.vehicles")}</th>
            <th>{t("account.status")}</th>
            <th>{t("booking.total")}</th>
          </tr>
        </thead>
        <tbody>
          {latest.map((item) => (
            <tr key={item.id}>
              <td>
                <a href={locPath(locale, `/admin/reservations/${item.id}`)}>{item.code}</a>
              </td>
              <td>{item.guestName}</td>
              <td>
                {item.vehicle.brand} {item.vehicle.model}
              </td>
              <td>{t(`status.${item.status}`)}</td>
              <td>{formatMoney(item.totalKurus, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
