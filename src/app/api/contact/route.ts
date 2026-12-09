import { NextResponse } from 'next/server';
import { projectTypes, type ApiResponse, type ContactErrorCode, type ContactFormData } from '@/types';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LIMITS = { fullName: 120, businessEmail: 200, phoneNumber: 40, projectOverview: 5000 };

const fail = (code: ContactErrorCode, status: number) =>
  NextResponse.json<ApiResponse>({ success: false, code }, { status });

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ContactFormData>;

    // Honeypot filled in: almost certainly a bot. Pretend it worked.
    if (body.company) return NextResponse.json<ApiResponse>({ success: true });

    const data = {
      fullName: String(body.fullName ?? '').trim(),
      businessEmail: String(body.businessEmail ?? '').trim(),
      phoneNumber: String(body.phoneNumber ?? '').trim(),
      projectType: projectTypes.includes(body.projectType as never) ? body.projectType : 'other',
      projectOverview: String(body.projectOverview ?? '').trim(),
    };

    if (!data.fullName || !data.businessEmail || !data.projectOverview) return fail('missing_fields', 400);
    if (!EMAIL_RE.test(data.businessEmail)) return fail('invalid_email', 400);
    if (
      data.fullName.length > LIMITS.fullName ||
      data.businessEmail.length > LIMITS.businessEmail ||
      data.phoneNumber.length > LIMITS.phoneNumber ||
      data.projectOverview.length > LIMITS.projectOverview
    ) {
      return fail('too_long', 400);
    }

    // TODO: deliver the inquiry (e.g. Resend / SendGrid email, CRM or database).
    console.log('[Black Frame] New project inquiry:', data);

    return NextResponse.json<ApiResponse>({ success: true });
  } catch (error) {
    console.error('[Black Frame] Contact form error:', error);
    return fail('server_error', 500);
  }
}
