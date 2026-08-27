import { notFound } from "next/navigation";
import { getPage } from "@/lib/catalog";
import { pickTranslation } from "@/lib/i18n";

export default async function CmsPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const page = await getPage(slug);
  if (!page) notFound();
  const copy = pickTranslation(page.translations, locale);
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 780 }}>
        <h1>{copy?.title}</h1>
        <div className="panel" style={{ whiteSpace: "pre-wrap", marginTop: 16 }}>
          {copy?.body}
        </div>
      </div>
    </section>
  );
}
