import { redirect } from 'next/navigation';
import { requireUser } from '@/server/auth/session';
import { readArea, type AreaParams } from './area';

export default async function AreaPage({ params }: AreaParams) {
  await requireUser();
  redirect(`/admin/${await readArea(params)}/requests`);
}
