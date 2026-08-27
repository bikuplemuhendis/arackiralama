import { corporateAction } from "@/app/[locale]/actions";
import { createTranslator } from "@/lib/i18n";

export default async function CorporatePage({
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
      <div className="container" style={{ maxWidth: 760 }}>
        <p className="kicker">{t("nav.corporate")}</p>
        <h1>{t("corporate.title")}</h1>
        <p className="lede">{t("corporate.subtitle")}</p>
        {query.ok ? <div className="alert">{t("corporate.success")}</div> : null}
        <form action={corporateAction} className="panel" style={{ marginTop: 18 }}>
          <input type="hidden" name="locale" value={locale} />
          <div className="field">
            <label>{t("corporate.company")}</label>
            <input name="companyName" required />
          </div>
          <div className="field" style={{ marginTop: 10 }}>
            <label>{t("corporate.contact")}</label>
            <input name="contactName" required />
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
            <label>{t("corporate.fleet")}</label>
            <input name="fleetSize" placeholder="10-25" />
          </div>
          <div className="field" style={{ marginTop: 10 }}>
            <label>{t("booking.notes")}</label>
            <textarea name="message" />
          </div>
          <button className="btn btn-primary" style={{ marginTop: 16 }}>
            {t("corporate.send")}
          </button>
        </form>
      </div>
    </section>
  );
}
