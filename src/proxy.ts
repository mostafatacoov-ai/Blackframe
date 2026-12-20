import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { defaultLocale, isLocale, locales, type Locale } from '@/config/site';
import { PATH_HEADER, SESSION_COOKIE } from '@/lib/crm/session-cookie';

const LOCALE_COOKIE = 'NEXT_LOCALE';

/** Picks the visitor's language: saved choice first, then browser preference. */
function preferredLocale(request: NextRequest): Locale {
  const saved = request.cookies.get(LOCALE_COOKIE)?.value;
  if (saved && isLocale(saved)) return saved;

  const header = request.headers.get('accept-language') ?? '';
  const ranked = header
    .split(',')
    .map((part) => {
      const [tag, q] = part.trim().split(';q=');
      return { lang: tag.toLowerCase().split('-')[0], q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);

  for (const { lang } of ranked) {
    if (isLocale(lang)) return lang;
  }
  return defaultLocale;
}

/** AI assistants ask for Markdown ahead of HTML, or instead of it. Browsers never mention it. */
function prefersMarkdown(request: NextRequest): boolean {
  if (request.method !== 'GET' && request.method !== 'HEAD') return false;
  const quality = (type: string) => {
    const entry = (request.headers.get('accept') ?? '')
      .toLowerCase()
      .split(',')
      .map((part) => part.trim())
      .find((part) => part.split(';')[0].trim() === type);
    if (!entry) return 0;
    const q = /;\s*q=([\d.]+)/.exec(entry);
    return q ? Number(q[1]) : 1;
  };
  const markdown = quality('text/markdown');
  return markdown > 0 && markdown >= quality('text/html');
}

function markdown(request: NextRequest, path: string): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = `/api/markdown${path}`;
  url.search = '';
  return NextResponse.rewrite(url);
}

/** Points programs to the guide for AI assistants. */
const LLMS_LINK = '</llms.txt>; rel="describedby"; type="text/plain"';

/** The CRM lives outside the translated site. Pages check the session themselves; this only saves a round trip. */
function adminProxy(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  const isPublic = pathname === '/admin/login' || pathname === '/admin/setup';
  const here = request.method === 'GET' && pathname !== '/admin' ? `${pathname}${request.nextUrl.search}` : '';
  if (!isPublic && !request.cookies.has(SESSION_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = '/admin/login';
    url.search = '';
    if (here) url.searchParams.set('next', here);
    return NextResponse.redirect(url);
  }
  const headers = new Headers(request.headers);
  if (here && !isPublic) headers.set(PATH_HEADER, encodeURIComponent(here));
  else headers.delete(PATH_HEADER);
  return NextResponse.next({ request: { headers } });
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/admin' || pathname.startsWith('/admin/')) return adminProxy(request);

  const current = locales.find((locale) => pathname === `/${locale}` || pathname.startsWith(`/${locale}/`));

  if (current) {
    if (prefersMarkdown(request)) return markdown(request, pathname);
    // Remember the language the visitor is reading in.
    const response = NextResponse.next();
    response.headers.append('Link', LLMS_LINK);
    if (request.cookies.get(LOCALE_COOKIE)?.value !== current) {
      response.cookies.set(LOCALE_COOKIE, current, { path: '/', maxAge: 60 * 60 * 24 * 365, sameSite: 'lax' });
    }
    return response;
  }

  if (pathname === '/' && prefersMarkdown(request)) return markdown(request, `/${preferredLocale(request)}`);

  const url = request.nextUrl.clone();
  url.pathname = `/${preferredLocale(request)}${pathname === '/' ? '' : pathname}`;
  const response = NextResponse.redirect(url);
  // Depends on the visitor's language, so no cache may reuse it for someone else.
  response.headers.set('Cache-Control', 'private, no-cache');
  response.headers.append('Link', LLMS_LINK);
  return response;
}

export const config = {
  // Always run on /admin (even paths containing dots) and skip Next internals, API routes and public files with extensions.
  matcher: ['/admin/:path*', '/((?!_next|api|.*\\..*).*)'],
};
