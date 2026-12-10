import { notFound } from 'next/navigation';
import { isArea, type Area } from '@/lib/crm/areas';

export interface AreaParams {
  params: Promise<{ area: string }>;
}

export interface RecordParams {
  params: Promise<{ area: string; id: string }>;
}

/** The [area] part of the address. Anything but a known area is a page that doesn't exist. */
export async function readArea(params: Promise<{ area: string }>): Promise<Area> {
  const { area } = await params;
  if (!isArea(area)) notFound();
  return area;
}
