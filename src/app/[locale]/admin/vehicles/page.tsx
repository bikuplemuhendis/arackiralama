import { saveVehicleAction } from "@/app/[locale]/admin/actions";
import { createTranslator } from "@/lib/i18n";
import { formatMoney } from "@/lib/money";
import { prisma } from "@/lib/prisma";

export default async function AdminVehiclesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = createTranslator(locale);
  const [vehicles, categories] = await Promise.all([
    prisma.vehicle.findMany({ include: { category: { include: { translations: true } } }, orderBy: { brand: "asc" } }),
    prisma.category.findMany({ include: { translations: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <div>
      <h1>{t("admin.vehicles")}</h1>
      <table className="table">
        <thead>
          <tr>
            <th>Slug</th>
            <th>Araç</th>
            <th>Kategori</th>
            <th>Günlük</th>
            <th>Durum</th>
          </tr>
        </thead>
        <tbody>
          {vehicles.map((vehicle) => (
            <tr key={vehicle.id}>
              <td>{vehicle.slug}</td>
              <td>
                {vehicle.brand} {vehicle.model}
              </td>
              <td>{vehicle.category.slug}</td>
              <td>{formatMoney(vehicle.dailyRateKurus, locale)}</td>
              <td>{vehicle.active ? "aktif" : "pasif"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2 style={{ marginTop: 24 }}>{t("common.create")}</h2>
      <form action={saveVehicleAction} className="panel" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <input type="hidden" name="locale" value={locale} />
        <div className="field">
          <label>Slug</label>
          <input name="slug" required />
        </div>
        <div className="field">
          <label>Marka</label>
          <input name="brand" required />
        </div>
        <div className="field">
          <label>Model</label>
          <input name="model" required />
        </div>
        <div className="field">
          <label>Yıl</label>
          <input name="year" type="number" defaultValue={2026} />
        </div>
        <div className="field">
          <label>Günlük (kuruş)</label>
          <input name="dailyRateKurus" type="number" required />
        </div>
        <div className="field">
          <label>Depozito (kuruş)</label>
          <input name="depositKurus" type="number" defaultValue={0} />
        </div>
        <div className="field">
          <label>Kategori</label>
          <select name="categoryId">
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.slug}
              </option>
            ))}
          </select>
        </div>
        <label>
          <input type="checkbox" name="active" defaultChecked /> aktif
        </label>
        <label>
          <input type="checkbox" name="featured" defaultChecked /> öne çıkan
        </label>
        <button className="btn btn-primary">{t("common.save")}</button>
      </form>
    </div>
  );
}
