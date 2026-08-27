import { NextResponse } from "next/server";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !isStaff(user.role)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const [reservations, unread, channels] = await Promise.all([
    prisma.reservation.count(),
    prisma.notification.count({ where: { userId: user.id, readAt: null } }),
    prisma.notificationChannel.findMany({ select: { id: true, type: true, name: true, enabled: true } }),
  ]);
  return NextResponse.json({ reservations, unread, channels });
}
