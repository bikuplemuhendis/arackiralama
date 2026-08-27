import type { Location, LocationTranslation } from "@prisma/client";
import type { Translate } from "@/lib/i18n";
import { pickTranslation } from "@/lib/i18n";
import { locPath } from "@/lib/paths";

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function toLocalInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function defaultRange() {
  const pickup = new Date();
  pickup.setDate(pickup.getDate() + 1);
  pickup.setHours(10, 0, 0, 0);
  const dropoff = new Date(pickup);
  dropoff.setDate(dropoff.getDate() + 3);
  return { pickup, dropoff };
}

export function BookingForm({
  locale,
  t,
  locations,
  action = locPath(locale, "/vehicles"),
  vehicleSlug,
  values,
  submitLabel,
}: {
  locale: string;
  t: Translate;
  locations: (Location & { translations: LocationTranslation[] })[];
  action?: string;
  vehicleSlug?: string;
  values?: {
    pickupId?: string;
    dropoffId?: string;
    pickupAt?: string;
    dropoffAt?: string;
  };
  submitLabel?: string;
}) {
  const range = defaultRange();
  return (
    <form className="booking-form" action={action} method="get">
      {vehicleSlug ? <input type="hidden" name="vehicle" value={vehicleSlug} /> : null}
      <div className="field">
        <label>{t("hero.pickup")}</label>
        <select name="pickup" defaultValue={values?.pickupId ?? ""} required>
          <option value="">{t("hero.selectPlace")}</option>
          {locations.map((location) => (
            <option key={location.id} value={location.id}>
              {pickTranslation(location.translations, locale)?.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>{t("hero.dropoff")}</label>
        <select name="dropoff" defaultValue={values?.dropoffId ?? ""} required>
          <option value="">{t("hero.selectDrop")}</option>
          {locations.map((location) => (
            <option key={location.id} value={location.id}>
              {pickTranslation(location.translations, locale)?.name}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>{t("hero.pickupDate")}</label>
        <input
          type="datetime-local"
          name="pickupAt"
          defaultValue={values?.pickupAt ?? toLocalInput(range.pickup)}
          required
        />
      </div>
      <div className="field">
        <label>{t("hero.dropoffDate")}</label>
        <input
          type="datetime-local"
          name="dropoffAt"
          defaultValue={values?.dropoffAt ?? toLocalInput(range.dropoff)}
          required
        />
      </div>
      <button className="btn btn-primary" type="submit">
        {submitLabel ?? t("hero.search")}
      </button>
    </form>
  );
}
