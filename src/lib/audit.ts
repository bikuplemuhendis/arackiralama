import type { AuthUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function writeAudit(input: {
  user?: AuthUser | null;
  action: string;
  entity: string;
  entityId?: string | null;
  meta?: unknown;
}): Promise<void> {
  await prisma.auditLog.create({
    data: {
      userId: input.user?.id,
      action: input.action,
      entity: input.entity,
      entityId: input.entityId ?? undefined,
      meta: JSON.stringify(input.meta ?? {}),
    },
  });
}
