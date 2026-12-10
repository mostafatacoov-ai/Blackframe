# Black Frame — Web Development & Applications Studio

Bilingual (English / Arabic) website for Black Frame plus the CRM the studio runs on, built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS** and **MySQL / MariaDB**.

- Website: `/en` and `/ar`
- CRM: `/admin` (sign-in required, hidden from search engines)

## Pages

| Address (after `/en` or `/ar`) | File |
| --- | --- |
| Home | `src/app/[lang]/page.tsx` |
| `/3d-printing` | `src/app/[lang]/3d-printing/page.tsx` |
| `/website-in-24-hours` | `src/app/[lang]/website-in-24-hours/page.tsx` |
| `/privacy` | `src/app/[lang]/privacy/page.tsx` |

`src/config/pages.ts` lists them. The sitemap, the language links and the files for AI assistants are made from that list, so a new page only has to be added there and get its texts. Update a page's `updated` date when its content changes.

## Home page sections

| Section | File | Notes |
| --- | --- | --- |
| Hero | `src/components/sections/Hero.tsx` | Rotating headline synced with a WebGL particle "frame" that morphs: website → store → dashboard → app. Tabs let visitors pick a shape. |
| Clients | `src/components/sections/Clients.tsx` | Marquee built from the portfolio list. |
| 24-hour offer | `src/components/sections/Offer.tsx` | Switch it off with `offer24.enabled` in `src/config/site.ts`. |
| Services | `src/components/sections/Services.tsx` | Bento grid with mini UI illustrations (`ui/ServiceArt.tsx`). |
| 3D printing | `src/components/sections/Printing.tsx` | Resin printing, with a WebGL printer scene. |
| Work | `src/components/sections/Work.tsx` | Portfolio with filters, hover-to-scroll browser previews and phone mock-ups. |
| About | `src/components/sections/About.tsx` | Studio intro, stats, vision & mission. |
| Why us | `src/components/sections/WhyUs.tsx` | Advantages + code editor / terminal visual. |
| Process | `src/components/sections/Process.tsx` | 4-step timeline that draws on scroll. |
| Questions | `src/components/sections/Faq.tsx` | Also sent to search engines as structured data. |
| CTA + Contact | `CtaBanner.tsx`, `Contact.tsx` | Validated intake form, WhatsApp shortcuts. |

## Editing content

- **All copy** lives in `src/i18n/locales/en.json` and `ar.json` (same keys in both).
- **Contact details, WhatsApp number and social links**: `src/config/site.ts`. Empty social links are hidden.
- **Titles and descriptions for search engines** are under `meta` in each locale file, and under `meta` of each page's own block (`printing_page`, `offer_page`, `privacy`).

## Search engines and AI assistants

| What | Where |
| --- | --- |
| Titles, descriptions, canonical and language links, share images | `src/lib/site/metadata.ts`, `public/images/share` (1200 × 630) |
| Structured data (company, services, portfolio, questions) | `src/lib/site/json-ld.ts` |
| `/robots.txt`, `/sitemap.xml` | `src/app/robots.ts`, `src/app/sitemap.ts` |
| `/llms.txt`, a guide to the site for AI assistants | `src/lib/site/markdown.ts` |
| Every page as Markdown: `/en.md`, `/ar/3d-printing.md`, or with the header `Accept: text/markdown` | `src/app/api/markdown`, `src/proxy.ts` |

State only facts there that are also on the site.

## Adding a portfolio project

1. Add screenshots to `public/images/work/`:
   - `<slug>-cover.jpg`: 1440×900 desktop view
   - `<slug>-long.jpg`: 1440px-wide full-page capture (optional; scrolls on hover)
   - `<slug>-mobile.jpg`: 390×844 phone view
2. Add an entry to `src/data/projects.ts` with English and Arabic text. Array order is display order, and the first project is featured.

## Languages

- Routes: `/en` and `/ar` (RTL). Both are statically generated.
- Visiting `/` redirects to the visitor's saved language, else their browser language, else English (`src/proxy.ts`).
- Fonts: Space Grotesk (display), Inter (body), IBM Plex Sans Arabic (Arabic), loaded via `next/font`.

## What happens to a request

1. The visitor sends the form. `POST /api/contact` checks it (honeypot, limits, rate limit per visitor).
2. The request and its alerts, one by WhatsApp and one by email, are stored together in the database.
3. The alerts go out right away, each on its own. One that fails is retried for about 11 hours. The request's page in the CRM shows each alert's status and can send it again.
4. If the database is down, a full alert by email (or through Meta's WhatsApp API) becomes the only copy. If none can go out, the visitor gets a button that sends the same answers to the studio on WhatsApp. The form never says "received" for a request that wasn't.

## CRM

| Area | What it does | Who |
| --- | --- | --- |
| Dashboard | What needs attention now | Everyone |
| Web and apps | Requests (from the website or added by hand, as a list or a pipeline) and the projects they turn into | Everyone |
| 3D printing | The same for print requests and print orders, with their own stages, counters, file link, quantity and size | Everyone |
| Clients, Tasks | Shared by both areas, with deadlines and a history of notes and calls | Everyone |
| Finance | Invoices (print or save as PDF), payments, expenses, reports | Owners |
| Settings | Account for everyone; team, business details, WhatsApp and email alerts for owners | Mixed |

Rules worth knowing:

- 3D printing is kept apart from web and app work, but the money is one set of books: its invoices, payments and expenses count in every total, and the finance overview shows each service's share.
- Amounts in different currencies are never added together.
- Income counts when money is received, not when an invoice is sent.
- A sent invoice can't be edited. Without payments it can go back to draft or be voided.
- Times are shown in Cairo time (`CRM_TIME_ZONE` in `src/lib/crm/constants.ts`).

### First-time set-up

1. Create a MySQL database and set the variables listed in `.env.example` in the hosting panel. Never commit them.
2. Open `/admin`. The tables are created automatically. Enter `CRM_SETUP_KEY` and create the owner account. This works only once.
3. In **Settings → WhatsApp alerts** and **Settings → Email alerts**, follow the steps, save, and send a test. Email alerts go through an ordinary mailbox's outgoing (SMTP) server, such as Zoho Mail or Gmail with an app password.
4. In **Settings → Business**, fill in the details that appear on invoices.
5. Add a scheduled job that runs every 3 minutes. It retries alerts, and it keeps the app from being stopped when nobody visits the site:

   ```bash
   curl -fsS -H "Authorization: Bearer <CRON_SECRET>" https://blackframe.group/api/cron
   ```

### Code map

| Path | Contents |
| --- | --- |
| `src/app/admin` | CRM pages and server actions |
| `src/components/admin` | CRM interface |
| `src/server` | Database, sign-in, alerts and business rules (never sent to the browser) |
| `src/lib/crm` | Statuses, money and dates, shared by server and browser |
| `src/server/migrations.ts` | Database tables. Add new migrations at the end; never edit one that has been deployed. |

Every page, action and route in the CRM checks the signed-in user itself (`requireUser` / `requireOwner`). Keep it that way: the redirect in `src/proxy.ts` is only a convenience.

## Accessibility & performance

- Respects `prefers-reduced-motion` (no auto-animation; particles render statically).
- Particle morphing runs on the GPU; the 3D bundle is lazy-loaded and pauses when off-screen.
- Skip link, visible focus styles, labelled controls, scroll-spy navigation.

## Development

```bash
npm install
cp .env.example .env.local   # then fill in a local MySQL or MariaDB database
npm run dev                  # http://localhost:3000 and /admin
npm run typecheck
npm run build && npm run start
```

Needs Node.js 20.9 or newer. The website itself runs without a database; the form and the CRM don't.
