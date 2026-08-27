import { createTranslator } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { locPath } from "@/lib/paths";
import { prisma } from "@/lib/prisma";

export default async function AdminReservationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = createTranslator(locale);
  const reservations = await prisma.reservation.findMany({
    include: { vehicle: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <div>
      <h1>{t("admin.reservations")}</h1>
      <table className="table">
        <thead>
          <tr>
            <th>Kod</th>
            <th>Müşteri</th>
            <th>Araç</th>
            <th>Alış</th>
            <th>Durum</th>
            <th>Tutar</th>
          </tr>
        </thead>
        <tbody>
          {reservations.map((item) => (
            <tr key={item.id}>
              <td>
                <a href={locPath(locale, `/admin/reservations/${item.id}`)}>{item.code}</a>
              </td>
              <td>
                {item.guestName}
                <br />
                <small>{item.guestEmail}</small>
              </td>
              <td>
                {item.vehicle.brand} {item.vehicle.model}
              </td>
              <td>{item.pickupAt.toISOString().slice(0, 10)}</td>
              <td>{t(`status.${item.status}`)}</td>
              <td>{formatMoney(item.totalKurus, locale)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
