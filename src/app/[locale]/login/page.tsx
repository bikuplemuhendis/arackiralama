import { loginAction } from "@/app/[locale]/actions";
import { createTranslator } from "@/lib/i18n";
import { locPath } from "@/lib/paths";

export default async function LoginPage({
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
        <h1>{t("auth.loginTitle")}</h1>
        {query.error ? <div className="alert-error alert">{t("auth.error")}</div> : null}
        <form action={loginAction} className="panel">
          <input type="hidden" name="locale" value={locale} />
          <div className="field">
            <label>{t("booking.email")}</label>
            <input type="email" name="email" required />
          </div>
          <div className="field" style={{ marginTop: 10 }}>
            <label>{t("auth.password")}</label>
            <input type="password" name="password" required />
          </div>
          <button className="btn btn-primary" style={{ marginTop: 16, width: "100%" }}>
            {t("auth.submitLogin")}
          </button>
        </form>
        <p style={{ marginTop: 12 }}>
          {t("auth.noAccount")} <a href={locPath(locale, "/register")}>{t("nav.register")}</a>
        </p>
      </div>
    </section>
  );
}
