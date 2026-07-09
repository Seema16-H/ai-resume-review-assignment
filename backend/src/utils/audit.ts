import { pool } from "../config/db";

export async function logAudit(
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown> = {},
  actor = "system"
) {
  await pool.query(
    `INSERT INTO audit_logs (actor, action, entity_type, entity_id, metadata)
     VALUES ($1, $2, $3, $4, $5)`,
    [actor, action, entityType, entityId, metadata]
  );
}
