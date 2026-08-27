"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, destroySession, getCurrentUser, hashPassword, verifyPassword } from "@/lib/auth";
import { dispatchNotification } from "@/lib/notifications";
import { locPath } from "@/lib/paths";
import { prisma } from "@/lib/prisma";
import { createReservation } from "@/lib/reservations";

const credentials = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  locale: z.string().default("tr"),
});

export async function loginAction(formData: FormData) {
  const parsed = credentials.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    locale: formData.get("locale") || "tr",
  });
  if (!parsed.success) {
    redirect(locPath(String(formData.get("locale") || "tr"), "/login?error=1"));
  }
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    redirect(locPath(parsed.data.locale, "/login?error=1"));
  }
  await createSession(user.id);
  if (user.role === "ADMIN" || user.role === "STAFF") {
    redirect(locPath(parsed.data.locale, "/admin"));
  }
  redirect(locPath(parsed.data.locale, "/account"));
}

export async function registerAction(formData: FormData) {
  const locale = String(formData.get("locale") || "tr");
  const parsed = z
    .object({
      name: z.string().min(2),
      email: z.string().email(),
      password: z.string().min(6),
      phone: z.string().optional(),
    })
    .safeParse({
      name: formData.get("name"),
      email: formData.get("email"),
      password: formData.get("password"),
      phone: formData.get("phone") || undefined,
    });
  if (!parsed.success) {
    redirect(locPath(locale, "/register?error=1"));
  }
  const exists = await prisma.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
  });
  if (exists) {
    redirect(locPath(locale, "/register?error=exists"));
  }
  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      passwordHash: await hashPassword(parsed.data.password),
      phone: parsed.data.phone,
      locale,
    },
  });
  await createSession(user.id);
  redirect(locPath(locale, "/account"));
}

export async function logoutAction(formData: FormData) {
  const locale = String(formData.get("locale") || "tr");
  await destroySession();
  redirect(locPath(locale));
}

export async function contactAction(formData: FormData) {
  const locale = String(formData.get("locale") || "tr");
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const message = String(formData.get("message") || "").trim();
  if (!name || !email || !message) {
    redirect(locPath(locale, "/contact?error=1"));
  }
  await prisma.contactMessage.create({ data: { name, email, message } });
  await dispatchNotification({
    event: "CONTACT_SUBMITTED",
    locale,
    customerEmail: email,
    customerName: name,
    payload: { name, email, message },
    title: `Yeni iletişim formu · ${name}`,
    body: message.slice(0, 180),
  });
  redirect(locPath(locale, "/contact?ok=1"));
}

export async function subscribeNewsletter(formData: FormData) {
  const locale = String(formData.get("locale") || "tr");
  const email = String(formData.get("email") || "").trim().toLowerCase();
  if (email.includes("@")) {
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { locale },
      create: { email, locale },
    });
    await dispatchNotification({
      event: "NEWSLETTER_SUBSCRIBED",
      locale,
      customerEmail: email,
      payload: { email },
      title: "Yeni bülten kaydı",
      body: email,
    });
  }
  redirect(locPath(locale, "/?nl=1"));
}

export async function corporateAction(formData: FormData) {
  const locale = String(formData.get("locale") || "tr");
  await prisma.corporateLead.create({
    data: {
      companyName: String(formData.get("companyName") || ""),
      contactName: String(formData.get("contactName") || ""),
      email: String(formData.get("email") || ""),
      phone: String(formData.get("phone") || ""),
      fleetSize: String(formData.get("fleetSize") || ""),
      message: String(formData.get("message") || ""),
    },
  });
  redirect(locPath(locale, "/corporate?ok=1"));
}

export async function bookingAction(formData: FormData) {
  const locale = String(formData.get("locale") || "tr");
  const vehicleSlug = String(formData.get("vehicleSlug") || "");
  const pickupId = String(formData.get("pickup") || "");
  const dropoffId = String(formData.get("dropoff") || "");
  const pickupAt = new Date(String(formData.get("pickupAt") || ""));
  const dropoffAt = new Date(String(formData.get("dropoffAt") || ""));
  const guestName = String(formData.get("name") || "").trim();
  const guestEmail = String(formData.get("email") || "").trim();
  const guestPhone = String(formData.get("phone") || "").trim();
  const coupon = String(formData.get("coupon") || "").trim();
  const extraIds = formData.getAll("extras").map(String);
  const back = locPath(
    locale,
    `/booking?vehicle=${vehicleSlug}&pickup=${pickupId}&dropoff=${dropoffId}&pickupAt=${encodeURIComponent(String(formData.get("pickupAt") || ""))}&dropoffAt=${encodeURIComponent(String(formData.get("dropoffAt") || ""))}`,
  );
  if (!guestName || !guestEmail || !guestPhone || Number.isNaN(pickupAt.getTime())) {
    redirect(`${back}&error=invalid`);
  }
  const [vehicle, pickup, dropoff, extras, user] = await Promise.all([
    prisma.vehicle.findUnique({ where: { slug: vehicleSlug } }),
    prisma.location.findUnique({ where: { id: pickupId } }),
    prisma.location.findUnique({ where: { id: dropoffId } }),
    extraIds.length
      ? prisma.extra.findMany({ where: { id: { in: extraIds }, active: true } })
      : Promise.resolve([]),
    getCurrentUser(),
  ]);
  if (!vehicle || !pickup || !dropoff) {
    redirect(`${back}&error=invalid`);
  }
  const campaign = coupon
    ? await prisma.campaign.findFirst({
        where: { code: coupon.toUpperCase(), active: true },
      })
    : null;
  let reservation;
  try {
    reservation = await createReservation({
      vehicle,
      pickup,
      dropoff,
      pickupAt,
      dropoffAt,
      extras,
      campaign,
      userId: user?.id,
      guestName,
      guestEmail,
      guestPhone,
      notes: String(formData.get("notes") || ""),
      locale,
    });
  } catch {
    redirect(`${back}&error=unavailable`);
  }
  redirect(locPath(locale, `/booking/${reservation.code}`));
}
