import { prisma } from "@/lib/prisma";

export type BrandSettings = {
  name: string;
  tagline: string;
  phone: string;
  email: string;
  address: string;
  primaryColor: string;
  accentColor: string;
  goldColor: string;
  navyColor: string;
  supportHours: string;
  oneWayFeeKurus: number;
  taxRate: number;
  homepageHeroTitleTr: string;
  homepageHeroSubtitleTr: string;
  homepageHeroTitleEn: string;
  homepageHeroSubtitleEn: string;
  homepageHeroTitleDe: string;
  homepageHeroSubtitleDe: string;
  showCampaignBanner: boolean;
  showCorporateBanner: boolean;
  showFaq: boolean;
  showLocations: boolean;
};

export const DEFAULT_BRAND: BrandSettings = {
  name: "Rentcar",
  tagline: "Premium",
  phone: "0850 255 55 00",
  email: "info@rentcarpremium.com",
  address: "Merkez Mah. Farazi Cad. Esenyurt, İstanbul, Türkiye",
  primaryColor: "#1167ff",
  accentColor: "#1167ff",
  goldColor: "#edae22",
  navyColor: "#071c42",
  supportHours: "7/24",
  oneWayFeeKurus: 75000,
  taxRate: 0,
  homepageHeroTitleTr: "Yolculuğunuz Premium Başlasın",
  homepageHeroSubtitleTr:
    "Geniş araç filomuz, uygun fiyatlarımız ve üstün hizmet anlayışımızla konforlu bir kiralama deneyimi sizi bekliyor.",
  homepageHeroTitleEn: "Your Journey Starts Premium",
  homepageHeroSubtitleEn:
    "A comfortable rental experience awaits with our wide fleet, fair prices and dedicated service.",
  homepageHeroTitleDe: "Ihre Reise beginnt Premium",
  homepageHeroSubtitleDe:
    "Mit unserer Flotte, fairen Preisen und Service erleben Sie komfortables Mieten.",
  showCampaignBanner: true,
  showCorporateBanner: true,
  showFaq: true,
  showLocations: true,
};

function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return { ...fallback, ...JSON.parse(raw) } as T;
  } catch {
    return fallback;
  }
}

export async function getBrandSettings(): Promise<BrandSettings> {
  const row = await prisma.setting.findUnique({ where: { key: "brand" } });
  return parseJson(row?.value, DEFAULT_BRAND);
}

export async function saveBrandSettings(next: BrandSettings): Promise<void> {
  await prisma.setting.upsert({
    where: { key: "brand" },
    update: { value: JSON.stringify(next) },
    create: { key: "brand", value: JSON.stringify(next) },
  });
}

export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await prisma.setting.findUnique({ where: { key } });
  return parseJson(row?.value, fallback);
}

export async function putSetting(key: string, value: unknown): Promise<void> {
  const serialized = typeof value === "string" ? value : JSON.stringify(value);
  await prisma.setting.upsert({
    where: { key },
    update: { value: serialized },
    create: { key, value: serialized },
  });
}
