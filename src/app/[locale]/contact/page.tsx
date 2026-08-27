import { contactAction } from "@/app/[locale]/actions";
import { createTranslator } from "@/lib/i18n";
import { getBrandSettings } from "@/lib/settings";

export default async function ContactPage({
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
    <section className="section">
      <div className="container" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 28 }}>
        <div>
          <p className="kicker">{t("contact.kicker")}</p>
          <h1>{t("contact.title")}</h1>
          <p className="lede">{t("contact.subtitle")}</p>
          <div className="panel" style={{ marginTop: 18 }}>
            <p>
              <b>{t("booking.phone")}</b>
              <br />
              {brand.phone}
            </p>
            <p>
              <b>{t("booking.email")}</b>
              <br />
              {brand.email}
            </p>
            <p>
              <b>{t("contact.office")}</b>
              <br />
              {brand.address}
            </p>
            <p>{t("contact.always")}</p>
          </div>
        </div>
        <form action={contactAction} className="panel">
          <input type="hidden" name="locale" value={locale} />
          <h3>{t("contact.formTitle")}</h3>
          <p className="lede">{t("contact.formSubtitle")}</p>
          {query.ok ? <div className="alert">{t("contact.success")}</div> : null}
          <div className="field" style={{ marginTop: 10 }}>
            <label>{t("booking.name")}</label>
            <input name="name" required />
          </div>
          <div className="field" style={{ marginTop: 10 }}>
            <label>{t("booking.email")}</label>
            <input type="email" name="email" required />
          </div>
          <div className="field" style={{ marginTop: 10 }}>
            <label>{t("contact.message")}</label>
            <textarea name="message" required />
          </div>
          <button className="btn btn-primary" style={{ marginTop: 16 }}>
            {t("contact.send")}
          </button>
        </form>
      </div>
    </section>
  );
}
