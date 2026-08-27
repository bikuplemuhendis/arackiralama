import { notFound } from "next/navigation";
import { updateReservationStatus } from "@/app/[locale]/admin/actions";
import { createTranslator, pickTranslation } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { prisma } from "@/lib/prisma";

const STATUSES = ["PENDING", "CONFIRMED", "ACTIVE", "COMPLETED", "CANCELLED"] as const;

export default async function AdminReservationDetail({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const t = createTranslator(locale);
  const reservation = await prisma.reservation.findUnique({
    where: { id },
    include: {
      vehicle: true,
      extras: { include: { extra: { include: { translations: true } } } },
      pickupLocation: { include: { translations: true } },
      dropoffLocation: { include: { translations: true } },
    },
  });
  if (!reservation) notFound();
  return (
    <div>
      <h1>{reservation.code}</h1>
      <div className="panel">
        <p>
          {reservation.guestName} · {reservation.guestEmail} · {reservation.guestPhone}
        </p>
        <p>
          {reservation.vehicle.brand} {reservation.vehicle.model}
        </p>
        <p>
          {pickTranslation(reservation.pickupLocation.translations, locale)?.name} →{" "}
          {pickTranslation(reservation.dropoffLocation.translations, locale)?.name}
        </p>
        <p>
          {reservation.pickupAt.toISOString()} → {reservation.dropoffAt.toISOString()}
        </p>
        <p>
          {t("booking.total")}: {formatMoney(reservation.totalKurus, locale)}
        </p>
        <ul>
          {reservation.extras.map((item) => (
            <li key={item.id}>
              {pickTranslation(item.extra.translations, locale)?.name} · {formatMoney(item.amountKurus, locale)}
            </li>
          ))}
        </ul>
        <form action={updateReservationStatus} style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <input type="hidden" name="id" value={reservation.id} />
          <input type="hidden" name="locale" value={locale} />
          <select name="status" defaultValue={reservation.status}>
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {t(`status.${status}`)}
              </option>
            ))}
          </select>
          <button className="btn btn-primary">{t("common.save")}</button>
        </form>
      </div>
    </div>
  );
}
