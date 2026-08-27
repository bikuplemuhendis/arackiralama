import { createTranslator, pickTranslation } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export default async function AdminContentPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = createTranslator(locale);
  const [pages, faqs, extras, locations] = await Promise.all([
    prisma.page.findMany({ include: { translations: true } }),
    prisma.faq.findMany({ include: { translations: true }, orderBy: { sortOrder: "asc" } }),
    prisma.extra.findMany({ include: { translations: true } }),
    prisma.location.findMany({ include: { translations: true }, orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <div>
      <h1>{t("admin.content")}</h1>
      <h2>Sayfalar</h2>
      <ul>
        {pages.map((page) => (
          <li key={page.id}>
            /{page.slug} — {pickTranslation(page.translations, locale)?.title}
          </li>
        ))}
      </ul>
      <h2>SSS</h2>
      <ul>
        {faqs.map((faq) => (
          <li key={faq.id}>{pickTranslation(faq.translations, locale)?.question}</li>
        ))}
      </ul>
      <h2>{t("admin.extras")}</h2>
      <ul>
        {extras.map((extra) => (
          <li key={extra.id}>{pickTranslation(extra.translations, locale)?.name}</li>
        ))}
      </ul>
      <h2>{t("admin.locations")}</h2>
      <ul>
        {locations.map((location) => (
          <li key={location.id}>
            {location.code} · {pickTranslation(location.translations, locale)?.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
