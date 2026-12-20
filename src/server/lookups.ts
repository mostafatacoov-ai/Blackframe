import 'server-only';
import { AREAS, areaOf, type Area } from '@/lib/crm/areas';
import type { ServiceType } from '@/lib/crm/constants';
import { db, type Db } from './db';

// Small lists for select boxes, and existence checks for ids that arrive from forms.

export interface Choice {
  value: string;
  label: string;
  hint?: string;
}

export interface ProjectChoice extends Choice {
  clientId: number;
  currency: string;
}

export interface ClientChoice extends Choice {
  currency: string;
}

export async function clientChoices(): Promise<ClientChoice[]> {
  const rows = await db.rows<{ id: number; name: string; company: string | null; currency: string }>(
    'SELECT id, name, company, currency FROM clients ORDER BY name, id LIMIT 2000'
  );
  return rows.map((r) => ({
    value: String(r.id),
    label: r.name,
    hint: r.company ?? undefined,
    currency: r.currency,
  }));
}

export async function projectChoices(areas?: Area[]): Promise<ProjectChoice[]> {
  if (areas && areas.length === 0) return [];
  const rows = await db.rows<{ id: number; name: string; type: ServiceType; client_id: number; client_name: string; currency: string }>(
    `SELECT p.id, p.name, p.type, p.client_id, p.currency, c.name AS client_name
     FROM projects p JOIN clients c ON c.id = p.client_id
     ORDER BY p.id DESC LIMIT 2000`
  );
  const filtered = areas ? rows.filter((r) => areas.includes(areaOf(r.type))) : rows;
  return filtered.map((r) => ({
    value: String(r.id),
    label: r.name,
    hint: areaOf(r.type) === 'printing' ? `${r.client_name}, ${AREAS.printing.label}` : r.client_name,
    clientId: r.client_id,
    currency: r.currency,
  }));
}

export async function userChoices(): Promise<Choice[]> {
  const rows = await db.rows<{ id: number; name: string }>('SELECT id, name FROM users WHERE is_active = 1 ORDER BY name');
  return rows.map((r) => ({ value: String(r.id), label: r.name }));
}

const TABLES = ['clients', 'projects', 'requests', 'invoices', 'users'] as const;

export async function exists(table: (typeof TABLES)[number], id: number, on: Db = db): Promise<boolean> {
  if (!TABLES.includes(table)) throw new Error(`Unknown table: ${table}`);
  return (await on.row(`SELECT id FROM ${table} WHERE id = ?`, [id])) !== null;
}
