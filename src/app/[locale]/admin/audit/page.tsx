import { createTranslator } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";

export default async function AdminAuditPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = createTranslator(locale);
  const logs = await prisma.auditLog.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <div>
      <h1>{t("admin.audit")}</h1>
      <table className="table">
        <thead>
          <tr>
            <th>Zaman</th>
            <th>Kullanıcı</th>
            <th>İşlem</th>
            <th>Kayıt</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id}>
              <td>{log.createdAt.toISOString().slice(0, 19)}</td>
              <td>{log.user?.email ?? "-"}</td>
              <td>{log.action}</td>
              <td>
                {log.entity} {log.entityId}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
