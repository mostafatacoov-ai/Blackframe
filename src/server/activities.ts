import 'server-only';
import type { ActivityEntity, ActivityKind } from '@/lib/crm/constants';
import { db, type Db } from './db';

export interface Activity {
  id: number;
  entity: ActivityEntity;
  entity_id: number;
  kind: ActivityKind;
  body: string;
  user_name: string | null;
  created_at: Date;
}

/** Adds an entry to a record's timeline. Pass `tx` when it belongs to a transaction. */
export async function logActivity(
  entry: { entity: ActivityEntity; entityId: number; kind?: ActivityKind; body: string; userId?: number | null },
  on: Db = db
): Promise<void> {
  await on.run('INSERT INTO activities (entity, entity_id, kind, body, user_id, created_at) VALUES (?, ?, ?, ?, ?, ?)', [
    entry.entity,
    entry.entityId,
    entry.kind ?? 'system',
    entry.body,
    entry.userId ?? null,
    new Date(),
  ]);
}

export const listActivities = (entity: ActivityEntity, entityId: number, limit = 100) =>
  db.rows<Activity>(
    `SELECT a.id, a.entity, a.entity_id, a.kind, a.body, a.created_at, u.name AS user_name
     FROM activities a LEFT JOIN users u ON u.id = a.user_id
     WHERE a.entity = ? AND a.entity_id = ?
     ORDER BY a.id DESC LIMIT ?`,
    [entity, entityId, limit]
  );

/** Call when deleting the record the entries belong to: the table has no foreign key to clean them up. */
export const deleteActivities = (entity: ActivityEntity, entityId: number, on: Db = db) =>
  on.run('DELETE FROM activities WHERE entity = ? AND entity_id = ?', [entity, entityId]);
