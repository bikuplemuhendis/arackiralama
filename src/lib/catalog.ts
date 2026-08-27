import { prisma } from "@/lib/prisma";

export async function listLocations() {
  return prisma.location.findMany({
    where: { active: true },
    include: { translations: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function listCategories() {
  return prisma.category.findMany({
    include: { translations: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function listVehicles(categorySlug?: string) {
  return prisma.vehicle.findMany({
    where: {
      active: true,
      ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    },
    include: {
      translations: true,
      category: { include: { translations: true } },
    },
    orderBy: { dailyRateKurus: "asc" },
  });
}

export async function getVehicleBySlug(slug: string) {
  return prisma.vehicle.findFirst({
    where: { slug, active: true },
    include: {
      translations: true,
      category: { include: { translations: true } },
      seasonalPrices: true,
    },
  });
}

export async function listCampaigns() {
  return prisma.campaign.findMany({
    where: { active: true },
    include: { translations: true },
    orderBy: { highlight: "desc" },
  });
}

export async function listFaqs() {
  return prisma.faq.findMany({
    where: { published: true },
    include: { translations: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getPage(slug: string) {
  return prisma.page.findFirst({
    where: { slug, published: true },
    include: { translations: true },
  });
}

export async function listExtras() {
  return prisma.extra.findMany({
    where: { active: true },
    include: { translations: true },
    orderBy: { sortOrder: "asc" },
  });
}
