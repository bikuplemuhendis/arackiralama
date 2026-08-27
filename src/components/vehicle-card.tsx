import type { Category, CategoryTranslation, Vehicle, VehicleTranslation } from "@prisma/client";
import type { Translate } from "@/lib/i18n";
import { pickTranslation } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { locPath } from "@/lib/paths";

type VehicleCardModel = Vehicle & {
  translations: VehicleTranslation[];
  category: Category & { translations: CategoryTranslation[] };
};

export function VehicleCard({
  vehicle,
  locale,
  t,
}: {
  vehicle: VehicleCardModel;
  locale: string;
  t: Translate;
}) {
  const category = pickTranslation(vehicle.category.translations, locale);
  const gear = vehicle.transmission === "AUTOMATIC" ? t("fleet.automatic") : t("fleet.manual");
  const fuelKey =
    vehicle.fuel === "PETROL"
      ? "fleet.petrol"
      : vehicle.fuel === "DIESEL"
        ? "fleet.diesel"
        : vehicle.fuel === "HYBRID"
          ? "fleet.hybrid"
          : "fleet.electric";
  return (
    <article className="car-card">
      <div className="car-placeholder">
        {vehicle.brand}
        <br />
        {vehicle.model}
      </div>
      <div className="car-body">
        <h3>
          {vehicle.brand} {vehicle.model}
        </h3>
        <div className="category">{category?.name}</div>
        <div className="specs">
          <span>{gear}</span>
          <span>{t(fuelKey)}</span>
          <span>{t("fleet.seats", { count: vehicle.seats })}</span>
          <span>{vehicle.year}</span>
        </div>
        <div className="price">
          <b>{formatMoney(vehicle.dailyRateKurus, locale)}</b> {t("fleet.perDay")}
        </div>
        <a className="btn btn-primary" href={locPath(locale, `/vehicles/${vehicle.slug}`)}>
          {t("fleet.rent")}
        </a>
      </div>
    </article>
  );
}
