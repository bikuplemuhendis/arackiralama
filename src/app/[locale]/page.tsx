import { BookingForm } from "@/components/booking-form";
import { VehicleCard } from "@/components/vehicle-card";
import { listCampaigns, listCategories, listFaqs, listLocations, listVehicles } from "@/lib/catalog";
import { createTranslator, pickTranslation } from "@/lib/i18n";
import { locPath } from "@/lib/paths";
import { getBrandSettings } from "@/lib/settings";
import { heroSubtitle, heroTitle } from "@/lib/theme";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = createTranslator(locale);
  const [brand, locations, categories, vehicles, campaigns, faqs] = await Promise.all([
    getBrandSettings(),
    listLocations(),
    listCategories(),
    listVehicles(),
    listCampaigns(),
    listFaqs(),
  ]);
  const highlight = campaigns.find((item) => item.highlight) ?? campaigns[0];
  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <h1>{heroTitle(brand, locale)}</h1>
            <p>{heroSubtitle(brand, locale)}</p>
            <BookingForm locale={locale} t={t} locations={locations} />
          </div>
        </div>
      </section>
      <section className="trust">
        <div className="trust-grid">
          <div className="trust-item">
            <div>
              <b>10.000+</b>
              <small>{t("trust.customers")}</small>
            </div>
          </div>
          <div className="trust-item">
            <div>
              <b>4.8/5</b>
              <small>{t("trust.rating")}</small>
            </div>
          </div>
          <div className="trust-item">
            <div>
              <b>7/24</b>
              <small>{t("trust.roadside")}</small>
            </div>
          </div>
          <div className="trust-item">
            <div>
              <b>{t("trust.secureValue")}</b>
              <small>{t("trust.secure")}</small>
            </div>
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>{t("fleet.title")}</h2>
              <p>{t("fleet.subtitle")}</p>
            </div>
            <a href={locPath(locale, "/vehicles")}>{t("fleet.seeAll")}</a>
          </div>
          <div className="catbar">
            <a className="active" href={locPath(locale, "/vehicles")}>
              {t("fleet.all")}
            </a>
            {categories.map((category) => (
              <a key={category.id} href={locPath(locale, `/vehicles?category=${category.slug}`)}>
                {pickTranslation(category.translations, locale)?.name}
              </a>
            ))}
          </div>
          <div className="car-grid">
            {vehicles.slice(0, 8).map((vehicle) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} locale={locale} t={t} />
            ))}
          </div>
        </div>
      </section>
      {brand.showCampaignBanner && highlight ? (
        <section className="section">
          <div className="container">
            <div className="campaign-banner">
              <div>
                <span className="badge">{t("campaigns.badge")}</span>
                <h2>{pickTranslation(highlight.translations, locale)?.title}</h2>
                <p>{pickTranslation(highlight.translations, locale)?.summary}</p>
                <a className="btn btn-gold" href={locPath(locale, "/campaigns")} style={{ marginTop: 12 }}>
                  {t("campaigns.cta")}
                </a>
              </div>
              <div className="campaign-disc">
                %{highlight.percentOff ?? 20}
                <small>İNDİRİM</small>
              </div>
            </div>
          </div>
        </section>
      ) : null}
      <section className="section soft">
        <div className="container">
          <h2>{t("steps.title")}</h2>
          <p className="lede" style={{ marginBottom: 18 }}>
            {t("steps.subtitle")}
          </p>
          <div className="steps">
            <div className="step">
              <div className="num">01</div>
              <b>{t("steps.oneTitle")}</b>
              <p>{t("steps.oneBody")}</p>
            </div>
            <div className="step">
              <div className="num">02</div>
              <b>{t("steps.twoTitle")}</b>
              <p>{t("steps.twoBody")}</p>
            </div>
            <div className="step">
              <div className="num">03</div>
              <b>{t("steps.threeTitle")}</b>
              <p>{t("steps.threeBody")}</p>
            </div>
          </div>
        </div>
      </section>
      {brand.showLocations ? (
        <section className="section">
          <div className="container">
            <h2>{t("locations.title")}</h2>
            <p className="lede" style={{ marginBottom: 18 }}>
              {t("locations.subtitle")}
            </p>
            <div className="location-grid">
              {locations.map((location) => (
                <a
                  key={location.id}
                  className="location-card"
                  href={locPath(locale, `/vehicles?pickup=${location.id}`)}
                >
                  <div className="loc-art">{location.city}</div>
                  <h3>{pickTranslation(location.translations, locale)?.name}</h3>
                  <small>{t("locations.cars", { count: location.fleetSizeHint })}</small>
                </a>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      {brand.showCorporateBanner ? (
        <section className="section">
          <div className="container">
            <div className="corporate">
              <h2>{t("corporate.title")}</h2>
              <p>{t("corporate.subtitle")}</p>
              <a className="btn btn-primary" href={locPath(locale, "/corporate")}>
                {t("corporate.cta")}
              </a>
            </div>
          </div>
        </section>
      ) : null}
      {brand.showFaq ? (
        <section className="section soft">
          <div className="container">
            <h2>{t("faq.title")}</h2>
            <p className="lede" style={{ marginBottom: 18 }}>
              {t("faq.subtitle")}
            </p>
            <div className="faq-grid">
              {faqs.map((faq) => {
                const row = pickTranslation(faq.translations, locale);
                return (
                  <details key={faq.id}>
                    <summary>{row?.question}</summary>
                    <div>{row?.answer}</div>
                  </details>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
