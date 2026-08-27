import type { Translate } from "@/lib/i18n";
import { locPath } from "@/lib/paths";
import type { BrandSettings } from "@/lib/settings";
import { subscribeNewsletter } from "@/app/[locale]/actions";

export function SiteFooter({
  locale,
  t,
  brand,
}: {
  locale: string;
  t: Translate;
  brand: BrandSettings;
}) {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <div className="brand">
            {brand.name}
            <b>{brand.tagline}</b>
          </div>
          <p>{t("footer.blurb")}</p>
        </div>
        <div>
          <h4>{t("footer.company")}</h4>
          <a href={locPath(locale, "/pages/hakkimizda")}>{t("footer.about")}</a>
          <a href={locPath(locale, "/corporate")}>{t("nav.corporate")}</a>
          <a href={locPath(locale, "/contact")}>{t("nav.contact")}</a>
        </div>
        <div>
          <h4>{t("footer.info")}</h4>
          <a href={locPath(locale, "/pages/kiralama-kosullari")}>{t("footer.terms")}</a>
          <a href={locPath(locale, "/pages/gizlilik-politikasi")}>{t("footer.privacy")}</a>
          <a href={locPath(locale, "/pages/kvkk")}>{t("footer.kvkk")}</a>
          <a href={locPath(locale, "/pages/cerez-politikasi")}>{t("footer.cookies")}</a>
        </div>
        <div>
          <h4>{t("footer.service")}</h4>
          <p>
            {brand.supportHours} {t("nav.support")}
          </p>
          <a href={locPath(locale, "/contact")}>{t("footer.help")}</a>
          <p>{brand.phone}</p>
        </div>
        <div>
          <h4>{t("footer.newsletter")}</h4>
          <p>{t("footer.newsletterHint")}</p>
          <form className="newsletter" action={subscribeNewsletter}>
            <input type="hidden" name="locale" value={locale} />
            <input type="email" name="email" required placeholder="e-posta" />
            <button type="submit">{t("footer.subscribe")}</button>
          </form>
        </div>
      </div>
      <div className="container legal">
        <span>
          © {new Date().getFullYear()} {brand.name} {brand.tagline}. {t("footer.rights")}
        </span>
        <strong>{t("footer.cta")}</strong>
      </div>
    </footer>
  );
}
