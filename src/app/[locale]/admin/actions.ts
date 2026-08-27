"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ChannelType, NotificationEvent, ReservationStatus } from "@prisma/client";
import { requireStaff } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { dispatchNotification } from "@/lib/notifications";
import { locPath } from "@/lib/paths";
import { prisma } from "@/lib/prisma";
import { DEFAULT_BRAND, saveBrandSettings, type BrandSettings } from "@/lib/settings";

export async function updateReservationStatus(formData: FormData) {
  const user = await requireStaff();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as ReservationStatus;
  const locale = String(formData.get("locale") || "tr");
  const reservation = await prisma.reservation.update({
    where: { id },
    data: { status },
    include: { vehicle: true },
  });
  await writeAudit({
    user,
    action: "reservation.status",
    entity: "Reservation",
    entityId: id,
    meta: { status },
  });
  const event =
    status === "CONFIRMED"
      ? "RESERVATION_CONFIRMED"
      : status === "CANCELLED"
        ? "RESERVATION_CANCELLED"
        : "RESERVATION_STATUS_CHANGED";
  await dispatchNotification({
    event,
    locale,
    customerEmail: reservation.guestEmail,
    customerUserId: reservation.userId,
    customerName: reservation.guestName,
    payload: {
      code: reservation.code,
      name: reservation.guestName,
      status,
      vehicle: `${reservation.vehicle.brand} ${reservation.vehicle.model}`,
    },
    title: `${reservation.code} · ${status}`,
    body: reservation.guestName,
  });
  revalidatePath(locPath(locale, "/admin/reservations"));
  redirect(locPath(locale, `/admin/reservations/${id}`));
}

export async function saveChannelAction(formData: FormData) {
  const user = await requireStaff();
  const locale = String(formData.get("locale") || "tr");
  const id = String(formData.get("id"));
  await prisma.notificationChannel.update({
    where: { id },
    data: {
      name: String(formData.get("name") || ""),
      enabled: formData.get("enabled") === "on",
      config: String(formData.get("config") || "{}"),
    },
  });
  await writeAudit({ user, action: "channel.update", entity: "NotificationChannel", entityId: id });
  revalidatePath(locPath(locale, "/admin/notifications"));
}

export async function saveRuleAction(formData: FormData) {
  const user = await requireStaff();
  const locale = String(formData.get("locale") || "tr");
  const id = String(formData.get("id") || "");
  const data = {
    name: String(formData.get("name") || ""),
    event: String(formData.get("event")) as NotificationEvent,
    enabled: formData.get("enabled") === "on",
    recipient: String(formData.get("recipient") || "BOTH"),
    customEmails: String(formData.get("customEmails") || ""),
    channelIds: JSON.stringify(
      formData
        .getAll("channelIds")
        .map(String)
        .filter(Boolean),
    ),
  };
  if (id) {
    await prisma.notificationRule.update({ where: { id }, data });
  } else {
    await prisma.notificationRule.create({ data });
  }
  await writeAudit({ user, action: "rule.save", entity: "NotificationRule", entityId: id || "new" });
  revalidatePath(locPath(locale, "/admin/notifications"));
}

export async function createChannelAction(formData: FormData) {
  const user = await requireStaff();
  const locale = String(formData.get("locale") || "tr");
  await prisma.notificationChannel.create({
    data: {
      name: String(formData.get("name") || "Yeni kanal"),
      type: String(formData.get("type") || "EMAIL") as ChannelType,
      enabled: true,
      config: String(formData.get("config") || "{}"),
    },
  });
  await writeAudit({ user, action: "channel.create", entity: "NotificationChannel" });
  redirect(locPath(locale, "/admin/notifications"));
}

export async function testNotificationAction(formData: FormData) {
  const user = await requireStaff();
  const locale = String(formData.get("locale") || "tr");
  const event = String(formData.get("event") || "RESERVATION_CREATED") as NotificationEvent;
  await dispatchNotification({
    event,
    locale,
    customerEmail: user.email,
    customerUserId: user.id,
    customerName: user.name,
    payload: { code: "RCP-TEST", name: user.name, vehicle: "Audi A4", status: "PENDING", email: user.email, title: "Test" },
    title: "Test bildirimi",
    body: "Admin panelinden tetiklenen test.",
  });
  await writeAudit({ user, action: "notification.test", entity: "Notification", meta: { event } });
  redirect(locPath(locale, "/admin/notifications?tested=1"));
}

export async function markNotificationRead(formData: FormData) {
  await requireStaff();
  const id = String(formData.get("id"));
  const locale = String(formData.get("locale") || "tr");
  await prisma.notification.update({
    where: { id },
    data: { readAt: new Date() },
  });
  revalidatePath(locPath(locale, "/admin/notifications"));
}

export async function saveBrandAction(formData: FormData) {
  const user = await requireStaff();
  const locale = String(formData.get("locale") || "tr");
  const next: BrandSettings = {
    ...DEFAULT_BRAND,
    name: String(formData.get("name") || DEFAULT_BRAND.name),
    tagline: String(formData.get("tagline") || DEFAULT_BRAND.tagline),
    phone: String(formData.get("phone") || DEFAULT_BRAND.phone),
    email: String(formData.get("email") || DEFAULT_BRAND.email),
    address: String(formData.get("address") || DEFAULT_BRAND.address),
    primaryColor: String(formData.get("primaryColor") || DEFAULT_BRAND.primaryColor),
    accentColor: String(formData.get("accentColor") || DEFAULT_BRAND.accentColor),
    goldColor: String(formData.get("goldColor") || DEFAULT_BRAND.goldColor),
    navyColor: String(formData.get("navyColor") || DEFAULT_BRAND.navyColor),
    supportHours: String(formData.get("supportHours") || DEFAULT_BRAND.supportHours),
    oneWayFeeKurus: Number(formData.get("oneWayFeeKurus") || DEFAULT_BRAND.oneWayFeeKurus),
    taxRate: Number(formData.get("taxRate") || 0),
    homepageHeroTitleTr: String(formData.get("homepageHeroTitleTr") || DEFAULT_BRAND.homepageHeroTitleTr),
    homepageHeroSubtitleTr: String(formData.get("homepageHeroSubtitleTr") || DEFAULT_BRAND.homepageHeroSubtitleTr),
    homepageHeroTitleEn: String(formData.get("homepageHeroTitleEn") || DEFAULT_BRAND.homepageHeroTitleEn),
    homepageHeroSubtitleEn: String(formData.get("homepageHeroSubtitleEn") || DEFAULT_BRAND.homepageHeroSubtitleEn),
    homepageHeroTitleDe: String(formData.get("homepageHeroTitleDe") || DEFAULT_BRAND.homepageHeroTitleDe),
    homepageHeroSubtitleDe: String(formData.get("homepageHeroSubtitleDe") || DEFAULT_BRAND.homepageHeroSubtitleDe),
    showCampaignBanner: formData.get("showCampaignBanner") === "on",
    showCorporateBanner: formData.get("showCorporateBanner") === "on",
    showFaq: formData.get("showFaq") === "on",
    showLocations: formData.get("showLocations") === "on",
  };
  await saveBrandSettings(next);
  await writeAudit({ user, action: "brand.update", entity: "Setting", entityId: "brand" });
  redirect(locPath(locale, "/admin/settings?ok=1"));
}

export async function saveVehicleAction(formData: FormData) {
  const user = await requireStaff();
  const locale = String(formData.get("locale") || "tr");
  const id = String(formData.get("id") || "");
  const data = {
    slug: String(formData.get("slug")),
    brand: String(formData.get("brand")),
    model: String(formData.get("model")),
    year: Number(formData.get("year") || 2026),
    seats: Number(formData.get("seats") || 5),
    bags: Number(formData.get("bags") || 2),
    minAge: Number(formData.get("minAge") || 21),
    dailyRateKurus: Number(formData.get("dailyRateKurus") || 0),
    depositKurus: Number(formData.get("depositKurus") || 0),
    categoryId: String(formData.get("categoryId")),
    active: formData.get("active") === "on",
    featured: formData.get("featured") === "on",
  };
  if (id) {
    await prisma.vehicle.update({ where: { id }, data });
  } else {
    await prisma.vehicle.create({
      data: {
        ...data,
        transmission: "AUTOMATIC",
        fuel: "DIESEL",
        translations: {
          create: [{ locale: "tr", tagline: `${data.brand} ${data.model}` }],
        },
      },
    });
  }
  await writeAudit({ user, action: "vehicle.save", entity: "Vehicle", entityId: id || data.slug });
  redirect(locPath(locale, "/admin/vehicles"));
}
