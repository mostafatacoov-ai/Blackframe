import { NextResponse } from 'next/server';
import { clientIp } from '@/server/auth/rate-limit';
import { secretsMatch } from '@/server/crypto';
import { cronSecret } from '@/server/env';
import { runScheduledWork } from '@/server/notifications';

export const dynamic = 'force-dynamic';

/**
 * Retries WhatsApp and email alerts that failed. Call every few minutes from a scheduled job:
 *   curl -fsS -H "Authorization: Bearer $CRON_SECRET" https://blackframe.group/api/cron
 */
export async function GET(request: Request) {
  const secret = cronSecret();
  const given = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  if (!secret || !given || !secretsMatch(given, secret)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  try {
    const result = await runScheduledWork();
    return NextResponse.json(
      // The address is there to check TRUSTED_PROXIES in server/auth/rate-limit.ts after a change of hosting.
      { ok: true, ...result, address: await clientIp(), forwardedFor: request.headers.get('x-forwarded-for') },
      { headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[cron] Failed:', error);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
