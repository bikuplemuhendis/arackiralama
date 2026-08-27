import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getCurrentUser } from "@/lib/auth";
import { createTranslator } from "@/lib/i18n";
import { isLocale, LOCALES } from "@/lib/locales";
import { getBrandSettings } from "@/lib/settings";
import { themeStyle } from "@/lib/theme";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [brand, user] = await Promise.all([getBrandSettings(), getCurrentUser()]);
  const t = createTranslator(locale);
  return (
    <div style={{ ["--navy" as string]: brand.navyColor, ["--blue" as string]: brand.accentColor, ["--gold" as string]: brand.goldColor }}>
      <style>{`:root{${themeStyle(brand)}}`}</style>
      <SiteHeader locale={locale} t={t} brand={brand} user={user} />
      <main>{children}</main>
      <SiteFooter locale={locale} t={t} brand={brand} />
    </div>
  );
}
