import { prisma } from "./prisma";

export async function audit(
  actorId: string | undefined,
  action: string,
  entity: string,
  entityId?: string,
  meta?: unknown,
) {
  try {
    await prisma.auditLog.create({
      data: {
        actorId: actorId ?? null,
        action,
        entity,
        entityId: entityId ?? null,
        meta: meta ? JSON.stringify(meta) : null,
      },
    });
  } catch {
    // audit log failures must never break the request
  }
}
