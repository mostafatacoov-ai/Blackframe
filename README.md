# Black Frame — Web Development & Applications Studio

Bilingual (English / Arabic) marketing site for Black Frame, built with **Next.js 14 (App Router)**, **TypeScript** and **Tailwind CSS**.

## Page structure

| Section | File | Notes |
| --- | --- | --- |
| Hero | `src/components/sections/Hero.tsx` | Rotating headline synced with a WebGL particle "frame" that morphs: website → store → dashboard → app. Tabs let visitors pick a shape. |
| Clients | `src/components/sections/Clients.tsx` | Marquee built from the portfolio list. |
| Services | `src/components/sections/Services.tsx` | Bento grid with mini UI illustrations (`ui/ServiceArt.tsx`). |
| Work | `src/components/sections/Work.tsx` | Portfolio with filters, hover-to-scroll browser previews and phone mock-ups. |
| About | `src/components/sections/About.tsx` | Studio intro, stats, vision & mission. |
| Why us | `src/components/sections/WhyUs.tsx` | Advantages + code editor / terminal visual. |
| Process | `src/components/sections/Process.tsx` | 4-step timeline that draws on scroll. |
| CTA + Contact | `CtaBanner.tsx`, `Contact.tsx` | Validated intake form, WhatsApp shortcuts. |

## Editing content

- **All copy** lives in `src/i18n/locales/en.json` and `ar.json` (same keys in both).
- **Contact details, WhatsApp number and social links**: `src/config/site.ts`. Empty social links are hidden.
- **SEO metadata** (title, description, keywords) is under `meta` in each locale file.

## Adding a portfolio project

1. Add screenshots to `public/images/work/`:
   - `<slug>-cover.jpg`: 1440×900 desktop view
   - `<slug>-long.jpg`: 1440px-wide full-page capture (optional; scrolls on hover)
   - `<slug>-mobile.jpg`: 390×844 phone view
2. Add an entry to `src/data/projects.ts` with English and Arabic text. Array order is display order, and the first project is featured.

## Languages

- Routes: `/en` and `/ar` (RTL). Both are statically generated.
- Visiting `/` redirects to the visitor's saved language, else their browser language, else English (`src/middleware.ts`).
- Fonts: Space Grotesk (display), Inter (body), IBM Plex Sans Arabic (Arabic), loaded via `next/font`.

## Contact form

`POST /api/contact` validates input and includes a honeypot spam filter. **It currently only logs submissions to the server console.** Connect an email or CRM service in `src/app/api/contact/route.ts` before launch.

## Accessibility & performance

- Respects `prefers-reduced-motion` (no auto-animation; particles render statically).
- Particle morphing runs on the GPU; the 3D bundle is lazy-loaded and pauses when off-screen.
- Skip link, visible focus styles, labelled controls, scroll-spy navigation.

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm run start
```
