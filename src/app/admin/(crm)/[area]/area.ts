import { notFound } from 'next/navigation';
import { isArea, type Area } from '@/lib/crm/areas';
import { requirePermission } from '@/server/auth/session';

export interface AreaParams {
  params: Promise<{ area: string }>;
}

export interface RecordParams {
  params: Promise<{ area: string; id: string }>;
}

/** The [area] part of the address. Checks area validity and the user's permission for that area. */
export async function readArea(params: Promise<{ area: string }>): Promise<Area> {
  const { area } = await params;
  if (!isArea(area)) notFound();
  await requirePermission(area);
  return area;
}
