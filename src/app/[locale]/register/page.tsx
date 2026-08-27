import { registerAction } from "@/app/[locale]/actions";
import { createTranslator } from "@/lib/i18n";
import { locPath } from "@/lib/paths";

export default async function RegisterPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const t = createTranslator(locale);
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 420 }}>
        <h1>{t("auth.registerTitle")}</h1>
        {query.error === "exists" ? <div className="alert-error alert">{t("auth.exists")}</div> : null}
        {query.error === "1" ? <div className="alert-error alert">{t("booking.invalid")}</div> : null}
        <form action={registerAction} className="panel">
          <input type="hidden" name="locale" value={locale} />
          <div className="field">
            <label>{t("booking.name")}</label>
            <input name="name" required />
          </div>
          <div className="field" style={{ marginTop: 10 }}>
            <label>{t("booking.email")}</label>
            <input type="email" name="email" required />
          </div>
          <div className="field" style={{ marginTop: 10 }}>
            <label>{t("booking.phone")}</label>
            <input name="phone" />
          </div>
          <div className="field" style={{ marginTop: 10 }}>
            <label>{t("auth.password")}</label>
            <input type="password" name="password" minLength={6} required />
          </div>
          <button className="btn btn-primary" style={{ marginTop: 16, width: "100%" }}>
            {t("auth.submitRegister")}
          </button>
        </form>
        <p style={{ marginTop: 12 }}>
          {t("auth.hasAccount")} <a href={locPath(locale, "/login")}>{t("nav.login")}</a>
        </p>
      </div>
    </section>
  );
}
