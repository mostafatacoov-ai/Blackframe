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
const NO_STORE = { headers: { 'Cache-Control': 'no-store' } };

export async function GET(request: Request) {
  const secret = cronSecret();
  const given = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  if (!secret || !given || !secretsMatch(given, secret)) {
    return NextResponse.json({ ok: false }, { status: 401, ...NO_STORE });
  }
  try {
    const result = await runScheduledWork();
    const debug = new URL(request.url).searchParams.get('debug') === '1';
    return NextResponse.json(
      debug
        ? { ok: true, ...result, address: await clientIp(), forwardedFor: request.headers.get('x-forwarded-for') }
        : { ok: true, ...result },
      NO_STORE
    );
  } catch (error) {
    console.error('[cron] Failed:', error);
    return NextResponse.json({ ok: false }, { status: 503, ...NO_STORE });
  }
}
