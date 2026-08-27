import { notFound } from "next/navigation";
import { BookingForm } from "@/components/booking-form";
import { getVehicleBySlug, listLocations } from "@/lib/catalog";
import { createTranslator, pickTranslation } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { locPath } from "@/lib/paths";

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const t = createTranslator(locale);
  const [vehicle, locations] = await Promise.all([getVehicleBySlug(slug), listLocations()]);
  if (!vehicle) notFound();
  const copy = pickTranslation(vehicle.translations, locale);
  const category = pickTranslation(vehicle.category.translations, locale);
  const features = JSON.parse(vehicle.featuresJson || "[]") as string[];
  const gear = vehicle.transmission === "AUTOMATIC" ? t("fleet.automatic") : t("fleet.manual");
  const fuelKey =
    vehicle.fuel === "PETROL"
      ? "fleet.petrol"
      : vehicle.fuel === "DIESEL"
        ? "fleet.diesel"
        : vehicle.fuel === "HYBRID"
          ? "fleet.hybrid"
          : "fleet.electric";
  const bookUrl = locPath(locale, "/booking");
  return (
    <section className="section">
      <div className="container" style={{ display: "grid", gridTemplateColumns: "1.2fr .8fr", gap: 28 }}>
        <div>
          <p className="kicker">{category?.name}</p>
          <h1 style={{ marginTop: 0 }}>
            {vehicle.brand} {vehicle.model}
          </h1>
          <p className="lede">{copy?.tagline}</p>
          <div className="car-placeholder" style={{ minHeight: 280, margin: "18px 0", borderRadius: 12 }}>
            {vehicle.brand} {vehicle.model}
          </div>
          <div className="specs" style={{ fontSize: 13, marginBottom: 18 }}>
            <span>{t("vehicle.instant")}</span>
            <span>{t("vehicle.insurance")}</span>
            <span>{t("vehicle.support")}</span>
            <span>{t("vehicle.cancel")}</span>
          </div>
          <div className="panel">
            <h3>{t("vehicle.details")}</h3>
            <p>
              {t("vehicle.brand")}: {vehicle.brand}
            </p>
            <p>
              {t("vehicle.model")}: {vehicle.model}
            </p>
            <p>
              {t("vehicle.year")}: {vehicle.year}
            </p>
            <p>
              {t("vehicle.gear")}: {gear}
            </p>
            <p>
              {t("vehicle.fuel")}: {t(fuelKey)}
            </p>
            <p>
              {t("vehicle.seats")}: {t("fleet.seats", { count: vehicle.seats })}
            </p>
            <p>
              {t("vehicle.bags")}: {t("fleet.bags", { count: vehicle.bags })}
            </p>
            <p>
              {t("vehicle.minAge")}: {t("vehicle.ageYears", { count: vehicle.minAge })}
            </p>
          </div>
          <div className="panel" style={{ marginTop: 16 }}>
            <h3>{t("vehicle.features")}</h3>
            <ul>
              {features.map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            <h3>{t("vehicle.about")}</h3>
            <p>{copy?.description}</p>
          </div>
        </div>
        <aside className="panel" style={{ height: "fit-content" }}>
          <div className="price">
            <b>{formatMoney(vehicle.dailyRateKurus, locale)}</b> {t("fleet.perDay")}
          </div>
          <p className="lede">{t("vehicle.included")}</p>
          <BookingForm
            locale={locale}
            t={t}
            locations={locations}
            action={bookUrl}
            vehicleSlug={vehicle.slug}
            submitLabel={t("vehicle.book")}
          />
        </aside>
      </div>
    </section>
  );
}
