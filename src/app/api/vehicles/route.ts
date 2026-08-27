import { NextResponse } from "next/server";
import { listVehicles } from "@/lib/catalog";
import { pickTranslation } from "@/lib/i18n";
import { resolveLocale } from "@/lib/locales";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const locale = resolveLocale(url.searchParams.get("locale") || "tr");
  const category = url.searchParams.get("category") || undefined;
  const vehicles = await listVehicles(category);
  return NextResponse.json({
    items: vehicles.map((vehicle) => ({
      slug: vehicle.slug,
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year,
      transmission: vehicle.transmission,
      fuel: vehicle.fuel,
      seats: vehicle.seats,
      dailyRateKurus: vehicle.dailyRateKurus,
      category: pickTranslation(vehicle.category.translations, locale)?.name,
      tagline: pickTranslation(vehicle.translations, locale)?.tagline,
    })),
  });
}
