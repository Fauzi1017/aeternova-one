# Aeternova

Corporate service website: Next.js App Router, TypeScript, Tailwind CSS 4, CSS motion, Lucide, self-hosted Next font output, and optimized Next Image media.

## Run

From the monorepo root:

```sh
npm ci
cp apps/website/.env.example apps/website/.env.local
npm run dev:website
```

Preview: http://localhost:3000. Production: `npm run build -w @aeternova/website`, then `npm run start:website`.

Checks from root: `npm run lint`, `npm run typecheck`, `npm run test:website` (requires running preview and Playwright Chromium). See the root README for both applications and deployment.

## Configuration and content

- `lib/site.ts`: global settings, navigation, typed project/article records, FAQ, process, and values. Empty projects are intentional. Add only verified project records to enable `/projects/[slug]`. Unknown slugs return 404.
- `.env.local`: official site URL, verified email/WhatsApp, hero MP4/WebM URLs, secure lead webhook/token. Never expose the token with a `NEXT_PUBLIC_` prefix.
- `components/hero-media.tsx`: video slot, low-bandwidth/mobile/reduced-motion fallback, pause control. `public/images/solar-hero.jpg` is the current poster. No final video has been supplied. Suggested production media: 12–18s silent seamless loop, MP4 + WebM, locally hosted compressed assets.
- `lib/lead.ts`: service-specific form steps and shared validation.
- `app/api/leads/route.ts`: lead destination adapter. With no webhook, validates only and explicitly reports that the lead was NOT delivered or persisted. The visitor can download a local JSON summary.
- `lib/analytics.ts`: typed no-op event adapter. Implement only after consent and approved provider configuration; do not send PII.
- `app/globals.css`: tokens, layout, responsive styles, reduced motion.
- `components/ui.tsx`: temporary text wordmark and geometric symbol. Replace with supplied official logo; this is not a claim to reproduce a provided brand asset.

## Delivery integration

Configure `LEAD_WEBHOOK_URL` to an HTTPS receiver that validates/authorizes the request, stores data securely, and supports `Idempotency-Key` for durable deduplication. A successful HTTP response is treated as delivery to that receiver, not a promise of human review. The receiver must return an error if durable storage fails. Set `LEAD_WEBHOOK_TOKEN` for authentication. Test failure, retry, duplicate, and real delivery before launch.

The local rate limiter is process-local (10 attempts/minute) and trusts deployment proxy IP headers. Production must enforce shared rate limits and trusted IP normalization at the hosting layer. Honeypot, elapsed-time checks, origin checks, bounded body size, field whitelisting, consent, and client/server validation are implemented. Do not log request bodies. Optional photo upload is not enabled until private storage/scanning/retention is configured.

## Content architecture

Typed local modules are the PRD's initial CMS-ready fallback. There is no deployed CMS/editor/admin or publishing UI. Content changes currently use code review and deployment. A future CMS should map Article and Project types plus service/FAQ/global settings, draft/preview/publish/unpublish and SEO fields; use a trusted server-only adapter. Do not expose draft records through public exports.

Articles are original general educational copy based on PRD topics. No author credentials, publication date, savings, clients, capacity achievements, reviews, or certifications are fabricated. The only numerical service threshold is the supplied 500 W scope.

## Assets

Illustrative photography from Unsplash, stored locally (not Aeternova project documentation):
- solar hero: https://images.unsplash.com/photo-1508514177221-188b1cf16e9d
- electricity: https://images.unsplash.com/photo-1473341304170-971dccb5ac1e
- circuit board: https://images.unsplash.com/photo-1518770660439-4636190af475

Review image rights and replace with approved brand/project photography before publication. Font sources: Google Fonts Manrope and Inter, bundled locally in `public/fonts` and loaded with `next/font/local`; no network fetch required for fonts.

## Required owner inputs before public launch

Official logo and references; final hero video; legal business identity; verified contacts and hours; service geography; final installation/warranty/support scope; approved project documents; approved privacy notice and retention/deletion process; lead receiver and owner; CMS/publishing owner; hosting/domain; analytics/consent decisions. `/privacy-policy` is explicitly a draft requiring legal review; `/privacy` redirects to it. Social/contact channels are hidden unless verified values exist.

Performance targets are targets, not guarantees. Measure Lighthouse on the production build and repeat with final assets/hosting. Accessibility checks are automated/spot checks, not a WCAG certification.

## English / Bahasa Indonesia

The header includes an accessible ID / EN switch on desktop and mobile. Bahasa Indonesia is the default. The `aeternova-locale` preference cookie lasts one year and is read on the server, so reloads render the selected language. Changing language refreshes server metadata while React preserves the active form's step, entries, validation, and consent. It does not send form contents to a translation service.

- `lib/i18n/en.json` and `lib/i18n/id.json`: reviewed copy dictionaries keyed by original content.
- `components/language.tsx`: provider, language switcher, translated text, image alt text, and accessible link labels.
- `lib/metadata.ts`: translated titles, descriptions, and Open Graph locale.
- Use `<T>{copy}</T>` for displayed copy and `useLanguage().t(copy)` for attributes. Add dictionary entries when introducing new content. Keep select values/service identifiers stable; translate labels only.
- Language is a preference on existing URLs, not separate `/en` routes. Locale-specific search landing URLs and hreflang are not enabled.
- Tests in `tests/language.spec.ts` cover persistence, server rendering, form preservation, English validation, accessible mobile controls, and all six viewport widths.
