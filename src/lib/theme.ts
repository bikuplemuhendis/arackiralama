import type { BrandSettings } from "@/lib/settings";

export function themeStyle(brand: BrandSettings): string {
  return [
    `--navy:${brand.navyColor}`,
    `--blue:${brand.accentColor || brand.primaryColor}`,
    `--gold:${brand.goldColor}`,
    `--text:#10213e`,
    `--muted:#66738a`,
    `--line:#e4eaf2`,
    `--soft:#f6f9fd`,
    `--white:#fff`,
    `--radius:14px`,
    `--shadow:0 10px 30px rgba(18,42,82,.10)`,
  ].join(";");
}

export function heroTitle(brand: BrandSettings, locale: string): string {
  if (locale === "en") return brand.homepageHeroTitleEn;
  if (locale === "de") return brand.homepageHeroTitleDe;
  return brand.homepageHeroTitleTr;
}

export function heroSubtitle(brand: BrandSettings, locale: string): string {
  if (locale === "en") return brand.homepageHeroSubtitleEn;
  if (locale === "de") return brand.homepageHeroSubtitleDe;
  return brand.homepageHeroSubtitleTr;
}
