import 'server-only';
import { notFound, redirect } from 'next/navigation';
import { projectHref, requestHref } from '@/lib/crm/areas';
import type { ServiceType } from '@/lib/crm/constants';
import { requireUser } from './auth/session';
import { db } from './db';
import { parseId } from './form';

const RECORDS = { requests: requestHref, projects: projectHref };

export interface RecordRedirectProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ flash?: string | string[] }>;
}

/** For addresses that only have the id of a request or a project: leads to its page in the right area. */
export async function redirectToRecord(table: keyof typeof RECORDS, { params, searchParams }: RecordRedirectProps): Promise<never> {
  await requireUser();
  const id = parseId((await params).id);
  const { flash } = await searchParams;
  const record = id ? await db.row<{ id: number; type: ServiceType }>(`SELECT id, type FROM ${table} WHERE id = ?`, [id]) : null;
  if (!record) notFound();
  const href = RECORDS[table](record);
  redirect(typeof flash === 'string' ? `${href}?${new URLSearchParams({ flash })}` : href);
}
