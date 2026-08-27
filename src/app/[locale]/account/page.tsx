import { logoutAction } from "@/app/[locale]/actions";
import { getCurrentUser } from "@/lib/auth";
import { createTranslator } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { locPath } from "@/lib/paths";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export default async function AccountPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = createTranslator(locale);
  const user = await getCurrentUser();
  if (!user) redirect(locPath(locale, "/login"));
  const reservations = await prisma.reservation.findMany({
    where: { OR: [{ userId: user.id }, { guestEmail: user.email }] },
    include: { vehicle: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <h1>{t("account.title")}</h1>
            <p className="lede">{user.name}</p>
          </div>
          <form action={logoutAction}>
            <input type="hidden" name="locale" value={locale} />
            <button className="btn btn-outline">{t("nav.logout")}</button>
          </form>
        </div>
        {user.role !== "CUSTOMER" ? (
          <p>
            <a className="btn btn-primary" href={locPath(locale, "/admin")}>
              {t("nav.admin")}
            </a>
          </p>
        ) : null}
        {reservations.length === 0 ? (
          <p>{t("account.empty")}</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>{t("booking.code")}</th>
                <th>{t("nav.vehicles")}</th>
                <th>{t("account.status")}</th>
                <th>{t("booking.total")}</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((item) => (
                <tr key={item.id}>
                  <td>
                    <a href={locPath(locale, `/booking/${item.code}`)}>{item.code}</a>
                  </td>
                  <td>
                    {item.vehicle.brand} {item.vehicle.model}
                  </td>
                  <td>{t(`status.${item.status}`)}</td>
                  <td>{formatMoney(item.totalKurus, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
