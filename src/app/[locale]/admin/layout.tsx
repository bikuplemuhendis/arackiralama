import { redirect } from "next/navigation";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { createTranslator } from "@/lib/i18n";
import { locPath } from "@/lib/paths";
import { prisma } from "@/lib/prisma";

const LINKS = [
  ["", "admin.dashboard"],
  ["/vehicles", "admin.vehicles"],
  ["/reservations", "admin.reservations"],
  ["/customers", "admin.customers"],
  ["/notifications", "admin.inbox"],
  ["/settings", "admin.settings"],
  ["/content", "admin.content"],
  ["/audit", "admin.audit"],
] as const;

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const user = await getCurrentUser();
  if (!user) redirect(locPath(locale, "/login"));
  if (!isStaff(user.role)) redirect(locPath(locale, "/account"));
  const t = createTranslator(locale);
  const unread = await prisma.notification.count({
    where: { userId: user.id, readAt: null },
  });
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <div className="brand" style={{ color: "#fff", fontSize: 18, marginBottom: 18 }}>
          Admin
        </div>
        {LINKS.map(([href, key]) => (
          <a key={key} href={locPath(locale, `/admin${href}`)}>
            {t(key)}
            {href === "/notifications" && unread ? ` (${unread})` : ""}
          </a>
        ))}
      </aside>
      <div className="admin-main">{children}</div>
    </div>
  );
}
