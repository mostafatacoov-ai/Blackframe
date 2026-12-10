import { getDictionary } from '@/i18n/dictionaries';
import { llmsTxt } from '@/lib/site/markdown';

export const dynamic = 'force-static';

export async function GET() {
  const [en, ar] = await Promise.all([getDictionary('en'), getDictionary('ar')]);
  return new Response(llmsTxt(en, ar), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
