import { listCampaigns } from "@/lib/catalog";
import { createTranslator, pickTranslation } from "@/lib/i18n";
import { locPath } from "@/lib/paths";

export default async function CampaignsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = createTranslator(locale);
  const campaigns = await listCampaigns();
  return (
    <section className="section">
      <div className="container">
        <div className="page-hero">
          <h1>{t("campaigns.title")}</h1>
          <p className="lede">{t("campaigns.subtitle")}</p>
        </div>
        <div className="car-grid">
          {campaigns.map((campaign) => {
            const copy = pickTranslation(campaign.translations, locale);
            return (
              <article key={campaign.id} className="car-card">
                <div className="car-placeholder">{campaign.code || "%"}</div>
                <div className="car-body">
                  <h3>{copy?.title}</h3>
                  <p className="lede">{copy?.summary}</p>
                  <p>{copy?.body}</p>
                  <a className="btn btn-primary" href={locPath(locale, "/vehicles")}>
                    {t("campaigns.cta")}
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
