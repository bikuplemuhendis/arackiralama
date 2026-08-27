import { notFound } from "next/navigation";
import { createTranslator, pickTranslation } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { locPath } from "@/lib/paths";
import { prisma } from "@/lib/prisma";

export default async function BookingConfirmPage({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}) {
  const { locale, code } = await params;
  const t = createTranslator(locale);
  const reservation = await prisma.reservation.findUnique({
    where: { code },
    include: {
      vehicle: true,
      pickupLocation: { include: { translations: true } },
      dropoffLocation: { include: { translations: true } },
    },
  });
  if (!reservation) notFound();
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 720 }}>
        <div className="alert">{t("booking.success")}</div>
        <div className="panel">
          <h1>
            {t("booking.code")}: {reservation.code}
          </h1>
          <p>
            {reservation.vehicle.brand} {reservation.vehicle.model}
          </p>
          <p>
            {pickTranslation(reservation.pickupLocation.translations, locale)?.name} →{" "}
            {pickTranslation(reservation.dropoffLocation.translations, locale)?.name}
          </p>
          <p>
            {reservation.pickupAt.toISOString().slice(0, 16).replace("T", " ")} /{" "}
            {reservation.dropoffAt.toISOString().slice(0, 16).replace("T", " ")}
          </p>
          <p>
            {t("booking.total")}: {formatMoney(reservation.totalKurus, locale)}
          </p>
          <p>
            {t("account.status")}: {t(`status.${reservation.status}`)}
          </p>
          <a className="btn btn-primary" href={locPath(locale, "/account")}>
            {t("nav.account")}
          </a>
        </div>
      </div>
    </section>
  );
}
