import { bookingAction } from "@/app/[locale]/actions";
import { BookingForm } from "@/components/booking-form";
import { getCurrentUser } from "@/lib/auth";
import { listExtras, listLocations } from "@/lib/catalog";
import { createTranslator, pickTranslation } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { locPath } from "@/lib/paths";
import { calculateQuote, pickSeasonalRate } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import { getBrandSettings } from "@/lib/settings";

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const t = createTranslator(locale);
  const vehicleSlug = String(query.vehicle || "");
  const pickupId = String(query.pickup || "");
  const dropoffId = String(query.dropoff || "");
  const pickupAtRaw = String(query.pickupAt || "");
  const dropoffAtRaw = String(query.dropoffAt || "");
  const error = String(query.error || "");
  const [vehicle, locations, extras, user, brand] = await Promise.all([
    vehicleSlug ? prisma.vehicle.findUnique({ where: { slug: vehicleSlug }, include: { seasonalPrices: true } }) : null,
    listLocations(),
    listExtras(),
    getCurrentUser(),
    getBrandSettings(),
  ]);

  if (!vehicle) {
    return (
      <section className="section">
        <div className="container">
          <h1>{t("booking.title")}</h1>
          <p>{t("fleet.subtitle")}</p>
          <a className="btn btn-primary" href={locPath(locale, "/vehicles")}>
            {t("fleet.seeAll")}
          </a>
        </div>
      </section>
    );
  }

  const pickupAt = pickupAtRaw ? new Date(pickupAtRaw) : new Date("2026-08-28T10:00:00");
  const dropoffAt = dropoffAtRaw ? new Date(dropoffAtRaw) : new Date(pickupAt.getTime() + 3 * 86400000);
  const daily = pickSeasonalRate(vehicle.dailyRateKurus, vehicle.seasonalPrices, pickupAt);
  const oneWay = pickupId && dropoffId && pickupId !== dropoffId ? brand.oneWayFeeKurus : 0;
  const quote = calculateQuote({
    dailyRateKurus: daily,
    pickupAt,
    dropoffAt,
    oneWayFeeKurus: oneWay,
  });

  return (
    <section className="section">
      <div className="container" style={{ display: "grid", gridTemplateColumns: "1.15fr .85fr", gap: 24 }}>
        <div>
          <h1>{t("booking.title")}</h1>
          {error === "unavailable" ? <div className="alert-error alert">{t("booking.unavailable")}</div> : null}
          {error === "invalid" ? <div className="alert-error alert">{t("booking.invalid")}</div> : null}
          <div className="panel" style={{ marginBottom: 16 }}>
            <h3>
              {vehicle.brand} {vehicle.model}
            </h3>
            <BookingForm
              locale={locale}
              t={t}
              locations={locations}
              vehicleSlug={vehicle.slug}
              values={{ pickupId, dropoffId, pickupAt: pickupAtRaw, dropoffAt: dropoffAtRaw }}
            />
          </div>
          <form action={bookingAction} className="panel">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="vehicleSlug" value={vehicle.slug} />
            <input type="hidden" name="pickup" value={pickupId} />
            <input type="hidden" name="dropoff" value={dropoffId} />
            <input type="hidden" name="pickupAt" value={pickupAtRaw} />
            <input type="hidden" name="dropoffAt" value={dropoffAtRaw} />
            <h3>{t("booking.extras")}</h3>
            {extras.map((extra) => {
              const copy = pickTranslation(extra.translations, locale);
              return (
                <label key={extra.id} style={{ display: "flex", gap: 10, margin: "8px 0" }}>
                  <input type="checkbox" name="extras" value={extra.id} />
                  <span>
                    <b>{copy?.name}</b>
                    <br />
                    <small>
                      {copy?.description} · {formatMoney(extra.dailyRateKurus, locale)} {t("fleet.perDay")}
                    </small>
                  </span>
                </label>
              );
            })}
            <h3>{t("booking.driver")}</h3>
            <div className="field">
              <label>{t("booking.name")}</label>
              <input name="name" defaultValue={user?.name ?? ""} required />
            </div>
            <div className="field" style={{ marginTop: 10 }}>
              <label>{t("booking.email")}</label>
              <input type="email" name="email" defaultValue={user?.email ?? ""} required />
            </div>
            <div className="field" style={{ marginTop: 10 }}>
              <label>{t("booking.phone")}</label>
              <input name="phone" defaultValue={user?.phone ?? ""} required />
            </div>
            <div className="field" style={{ marginTop: 10 }}>
              <label>{t("booking.coupon")}</label>
              <input name="coupon" placeholder="ERKEN20" />
            </div>
            <div className="field" style={{ marginTop: 10 }}>
              <label>{t("booking.notes")}</label>
              <textarea name="notes" />
            </div>
            <p className="lede" style={{ marginTop: 12 }}>
              {t("booking.loginHint")}
            </p>
            <button className="btn btn-primary" type="submit" style={{ marginTop: 16, width: "100%" }}>
              {t("booking.submit")}
            </button>
          </form>
        </div>
        <aside className="panel" style={{ height: "fit-content" }}>
          <h3>{t("booking.summary")}</h3>
          <p>
            {vehicle.brand} {vehicle.model}
          </p>
          <p>{t("booking.days", { count: quote.days })}</p>
          <p>
            {t("booking.oneWay")}: {formatMoney(quote.oneWayFeeKurus, locale)}
          </p>
          <p>
            {t("booking.total")}: <b>{formatMoney(quote.totalKurus, locale)}</b>
          </p>
        </aside>
      </div>
    </section>
  );
}
