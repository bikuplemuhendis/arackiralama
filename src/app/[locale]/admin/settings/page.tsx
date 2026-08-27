import { saveBrandAction } from "@/app/[locale]/admin/actions";
import { createTranslator } from "@/lib/i18n";
import { getBrandSettings } from "@/lib/settings";

export default async function AdminSettingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const t = createTranslator(locale);
  const brand = await getBrandSettings();
  return (
    <div>
      <h1>{t("admin.settings")}</h1>
      {query.ok ? <div className="alert">{t("common.saved")}</div> : null}
      <form action={saveBrandAction} className="panel" style={{ display: "grid", gap: 12 }}>
        <input type="hidden" name="locale" value={locale} />
        <div className="field">
          <label>Marka adı</label>
          <input name="name" defaultValue={brand.name} />
        </div>
        <div className="field">
          <label>Slogan</label>
          <input name="tagline" defaultValue={brand.tagline} />
        </div>
        <div className="field">
          <label>Telefon</label>
          <input name="phone" defaultValue={brand.phone} />
        </div>
        <div className="field">
          <label>E-posta</label>
          <input name="email" defaultValue={brand.email} />
        </div>
        <div className="field">
          <label>Adres</label>
          <input name="address" defaultValue={brand.address} />
        </div>
        <div className="field">
          <label>Destek saati</label>
          <input name="supportHours" defaultValue={brand.supportHours} />
        </div>
        <div className="field">
          <label>Ana renk</label>
          <input name="accentColor" defaultValue={brand.accentColor} />
        </div>
        <div className="field">
          <label>Lacivert</label>
          <input name="navyColor" defaultValue={brand.navyColor} />
        </div>
        <div className="field">
          <label>Altın</label>
          <input name="goldColor" defaultValue={brand.goldColor} />
        </div>
        <input type="hidden" name="primaryColor" value={brand.primaryColor} />
        <div className="field">
          <label>Tek yön ücreti (kuruş)</label>
          <input type="number" name="oneWayFeeKurus" defaultValue={brand.oneWayFeeKurus} />
        </div>
        <div className="field">
          <label>KDV oranı (0-1, fiyatlar genelde dahil)</label>
          <input type="number" step="0.01" name="taxRate" defaultValue={brand.taxRate} />
        </div>
        <div className="field">
          <label>Hero başlık (TR)</label>
          <input name="homepageHeroTitleTr" defaultValue={brand.homepageHeroTitleTr} />
        </div>
        <div className="field">
          <label>Hero metin (TR)</label>
          <textarea name="homepageHeroSubtitleTr" defaultValue={brand.homepageHeroSubtitleTr} />
        </div>
        <div className="field">
          <label>Hero title (EN)</label>
          <input name="homepageHeroTitleEn" defaultValue={brand.homepageHeroTitleEn} />
        </div>
        <div className="field">
          <label>Hero text (EN)</label>
          <textarea name="homepageHeroSubtitleEn" defaultValue={brand.homepageHeroSubtitleEn} />
        </div>
        <div className="field">
          <label>Hero Titel (DE)</label>
          <input name="homepageHeroTitleDe" defaultValue={brand.homepageHeroTitleDe} />
        </div>
        <div className="field">
          <label>Hero Text (DE)</label>
          <textarea name="homepageHeroSubtitleDe" defaultValue={brand.homepageHeroSubtitleDe} />
        </div>
        <label>
          <input type="checkbox" name="showCampaignBanner" defaultChecked={brand.showCampaignBanner} /> Kampanya bandı
        </label>
        <label>
          <input type="checkbox" name="showCorporateBanner" defaultChecked={brand.showCorporateBanner} /> Kurumsal bant
        </label>
        <label>
          <input type="checkbox" name="showFaq" defaultChecked={brand.showFaq} /> SSS
        </label>
        <label>
          <input type="checkbox" name="showLocations" defaultChecked={brand.showLocations} /> Lokasyonlar
        </label>
        <button className="btn btn-primary">{t("common.save")}</button>
      </form>
    </div>
  );
}
