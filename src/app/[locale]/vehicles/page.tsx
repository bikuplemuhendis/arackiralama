import { BookingForm } from "@/components/booking-form";
import { VehicleCard } from "@/components/vehicle-card";
import { isVehicleAvailable } from "@/lib/availability";
import { listCategories, listLocations, listVehicles } from "@/lib/catalog";
import { createTranslator, pickTranslation } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export default async function VehiclesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const category = typeof query.category === "string" ? query.category : undefined;
  const pickup = typeof query.pickup === "string" ? query.pickup : undefined;
  const dropoff = typeof query.dropoff === "string" ? query.dropoff : undefined;
  const pickupAt = typeof query.pickupAt === "string" ? query.pickupAt : undefined;
  const dropoffAt = typeof query.dropoffAt === "string" ? query.dropoffAt : undefined;
  const t = createTranslator(locale);
  const [locations, categories, vehicles] = await Promise.all([
    listLocations(),
    listCategories(),
    listVehicles(category),
  ]);
  const occupancies =
    pickupAt && dropoffAt
      ? await prisma.reservation.findMany({
          where: { status: { in: ["PENDING", "CONFIRMED", "ACTIVE"] } },
          select: { vehicleId: true, pickupAt: true, dropoffAt: true, status: true },
        })
      : [];
  const start = pickupAt ? new Date(pickupAt) : null;
  const end = dropoffAt ? new Date(dropoffAt) : null;
  const filtered =
    start && end && !Number.isNaN(start.getTime())
      ? vehicles.filter((vehicle) =>
          isVehicleAvailable(
            occupancies.filter((item) => item.vehicleId === vehicle.id),
            start,
            end,
          ),
        )
      : vehicles;

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <h2>{t("fleet.title")}</h2>
            <p>{t("fleet.subtitle")}</p>
          </div>
        </div>
        <BookingForm
          locale={locale}
          t={t}
          locations={locations}
          values={{ pickupId: pickup, dropoffId: dropoff, pickupAt, dropoffAt }}
        />
        <div className="catbar" style={{ marginTop: 18 }}>
          <a className={!category ? "active" : ""} href={`/${locale}/vehicles`}>
            {t("fleet.all")}
          </a>
          {categories.map((item) => (
            <a
              key={item.id}
              className={category === item.slug ? "active" : ""}
              href={`/${locale}/vehicles?category=${item.slug}`}
            >
              {pickTranslation(item.translations, locale)?.name}
            </a>
          ))}
        </div>
        {filtered.length === 0 ? (
          <p>{t("fleet.empty")}</p>
        ) : (
          <div className="car-grid">
            {filtered.map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} locale={locale} t={t} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
