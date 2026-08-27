import type { AuthUser } from "@/lib/auth";
import type { Translate } from "@/lib/i18n";
import { locPath } from "@/lib/paths";
import type { BrandSettings } from "@/lib/settings";
import { LangSwitcher } from "@/components/lang-switcher";

const LINKS = [
  ["", "nav.home"],
  ["/vehicles", "nav.vehicles"],
  ["/campaigns", "nav.campaigns"],
  ["/corporate", "nav.corporate"],
  ["/contact", "nav.contact"],
] as const;

export function SiteHeader({
  locale,
  t,
  brand,
  user,
}: {
  locale: string;
  t: Translate;
  brand: BrandSettings;
  user: AuthUser | null;
}) {
  return (
    <header>
      <div className="topbar">
        <div className="container topbar-in">
          <span>{brand.phone}</span>
          <span className="muted">{brand.email}</span>
          <span className="muted" style={{ marginLeft: "auto" }}>
            {brand.supportHours} {t("nav.support")}
          </span>
          <LangSwitcher locale={locale} />
        </div>
      </div>
      <div className="site-header">
        <div className="container nav-wrap">
          <a href={locPath(locale)} className="brand">
            {brand.name}
            <b>{brand.tagline}</b>
          </a>
          <nav className="main-nav">
            <ul className="main-nav-links">
              {LINKS.map(([href, key]) => (
                <li key={key}>
                  <a href={locPath(locale, href)}>{t(key)}</a>
                </li>
              ))}
            </ul>
            {user ? (
              <a className="btn btn-outline" href={locPath(locale, "/account")}>
                {t("nav.account")}
              </a>
            ) : (
              <>
                <a href={locPath(locale, "/login")}>{t("nav.login")}</a>
                <a className="btn btn-primary" href={locPath(locale, "/register")}>
                  {t("nav.register")}
                </a>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
