const isDev = process.env.NODE_ENV !== 'production';
const scriptSrc = isDev ? "'self' 'unsafe-inline' 'unsafe-eval'" : "'self' 'unsafe-inline'";
const connectSrc = isDev ? "'self' ws: wss:" : "'self'";
const upgradeHttps = isDev ? '' : '; upgrade-insecure-requests';

/** Sent with every page. */
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  ...(isDev ? [] : [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }]),
  {
    key: 'Content-Security-Policy',
    value: `default-src 'self'; script-src ${scriptSrc}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src ${connectSrc}; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'${upgradeHttps}`,
  },
];

/** Static images under /public/images: cached safely for 7 days with stale-while-revalidate. */
const imageHeaders = [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }];

/**
 * Pages of the public site. Next would let shared caches keep them for a year, but Hostinger's CDN ignores
 * `Vary: RSC`: it stored the router's data under the page's address and served that to visitors and crawlers.
 * It would also keep showing old pages after a deployment. Scripts, styles and images are still cached.
 */
const pageHeaders = [{ key: 'Cache-Control', value: 'private, no-cache' }];

/** Files for crawlers. Without this, the CDN would keep old versions for up to a year. */
const crawlerHeaders = [{ key: 'Cache-Control', value: 'public, max-age=3600' }];

/** The CRM holds client and financial data: no framing, indexing, caching or leaking of URLs. */
const adminHeaders = [
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' },
  { key: 'Referrer-Policy', value: 'same-origin' },
  { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
  {
    key: 'Content-Security-Policy',
    value: `default-src 'self'; script-src ${scriptSrc}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src ${connectSrc}; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'${upgradeHttps}`,
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ['mysql2'],
  experimental: {
    // One "page not found" for addresses outside every layout (src/app/global-not-found.tsx).
    globalNotFound: true,
    // Hostinger's build sandbox blocks loopback TCP sockets for Turbopack child processes.
    turbopackPluginRuntimeStrategy: 'workerThreads',
    serverActions: {
      // The CDN in front of the app may forward a different host name than the one in the address bar.
      allowedOrigins: ['blackframe.group', 'www.blackframe.group'],
    },
  },
  async redirects() {
    return [
      // One address for search engines, and one sign-in for the CRM.
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.blackframe.group' }],
        destination: 'https://blackframe.group/:path*',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      // Every page also exists as Markdown, for AI assistants.
      { source: '/:lang(en|ar).md', destination: '/api/markdown/:lang' },
      { source: '/:lang(en|ar)/:slug.md', destination: '/api/markdown/:lang/:slug' },
      // The blog, in Markdown too.
      { source: '/:lang(en|ar)/blog.md', destination: '/api/markdown/:lang/blog' },
      { source: '/:lang(en|ar)/blog/:slug.md', destination: '/api/markdown/:lang/blog/:slug' },
    ];
  },
  async headers() {
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/images/:path*', headers: imageHeaders },
      { source: '/:lang(en|ar)/:path*', headers: pageHeaders },
      { source: '/:file(robots.txt|sitemap.xml|llms.txt)', headers: crawlerHeaders },
      { source: '/admin', headers: adminHeaders },
      { source: '/admin/:path*', headers: adminHeaders },
    ];
  },
};

module.exports = nextConfig;
