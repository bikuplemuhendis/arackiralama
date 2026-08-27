import { NextResponse } from "next/server";
import { getBrandSettings } from "@/lib/settings";
import { listLocations } from "@/lib/catalog";
import { pickTranslation } from "@/lib/i18n";
import { resolveLocale } from "@/lib/locales";

export async function GET(request: Request) {
  const locale = resolveLocale(new URL(request.url).searchParams.get("locale"));
  const [brand, locations] = await Promise.all([getBrandSettings(), listLocations()]);
  return NextResponse.json({
    brand: {
      name: brand.name,
      tagline: brand.tagline,
      phone: brand.phone,
      email: brand.email,
      colors: {
        navy: brand.navyColor,
        accent: brand.accentColor,
        gold: brand.goldColor,
      },
    },
    locales: ["tr", "en", "de"],
    locations: locations.map((location) => ({
      id: location.id,
      code: location.code,
      name: pickTranslation(location.translations, locale)?.name,
    })),
  });
}
