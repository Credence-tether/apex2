# Apex — Completed Public Pages

Drop these files into your Next.js project root (preserving the same paths).
Stack: Next.js 14/16 App Router + Tailwind. No dependencies added.

## What's included

### Completed (rewritten) public pages
- app/about/page.tsx
- app/security/page.tsx
- app/terms/page.tsx (full ToS with 16 sections + jump-to TOC)
- app/fees/page.tsx (fee table, limits, worked example, disclosures)
- app/loans/page.tsx (LTV tiers, mechanics, eligibility, risk note)

### New enterprise pages
- app/contact/page.tsx + components/ContactForm.tsx + app/api/contact/route.ts
- app/faq/page.tsx (with FAQPage JSON-LD)
- app/compliance/page.tsx (KYC/AML/sanctions/Travel Rule/GDPR)
- app/risk/page.tsx (8 risk categories, no-advice disclaimer)
- app/privacy/page.tsx

### Global polish
- app/layout.tsx — extended metadata (openGraph, twitter, metadataBase, canonical, Organization JSON-LD), Footer mount
- components/Navbar.tsx — adds FAQ + Contact, 44px tap targets, design unchanged
- components/Footer.tsx — 5-column footer with persistent capital-at-risk strip
- app/sitemap.ts + app/robots.ts (Next.js metadata API)

## Design

All colors, fonts, accent (#00d1b2), card style (#0f0f30 bg, #1e1e38 border),
and Navbar styling preserved verbatim. Layouts are mobile-first
(px-4 sm:px-6 lg:px-8, single-column → grid promotion at sm/md, 44px tap
targets, scroll-mt for in-page anchors).

## Ethics pass applied

- Reframed APYs as **targets, not guarantees** with capital-at-risk callouts
- Removed absolute claims ("completely eliminates", "fully mitigate")
- Persistent risk strip in footer ("Not FDIC/SIPC/FSCS insured")
- Dedicated /risk page with required-reading framing
- No-investment-advice disclaimers across legal/risk pages

## TODOs before launch

1. Replace `https://apex.example` with your real domain in:
   - app/layout.tsx (metadataBase)
   - app/sitemap.ts (BASE_URL)
   - app/robots.ts (BASE_URL)
2. Wire app/api/contact/route.ts to your email provider (Resend, Postmark, etc.)
3. Confirm restricted-jurisdiction list and effective dates with counsel
4. Add real PGP key fingerprint on /security

## Automated tests

Zero-dependency checks for breadcrumb coverage and `BreadcrumbList` /
`Organization` / `WebSite` JSON-LD live in `tests/`. Run with the built-in
Node test runner (Node 20+):

```bash
node --test tests/breadcrumbs.test.mjs
```

The suite verifies, for every public page (`about`, `security`, `terms`,
`fees`, `loans`, `contact`, `faq`, `compliance`, `risk`, `privacy`):

- the `Breadcrumbs` component is imported,
- the page renders `<Breadcrumbs items={[Home, <PageName>]} />` with the
  correct label and href,
- the simulated `BreadcrumbList` JSON-LD is well-formed (positions,
  absolute `item` URLs),
- `components/Breadcrumbs.tsx` exposes `aria-label="Breadcrumb"`,
  `aria-current="page"`, and emits `application/ld+json`,
- `app/layout.tsx` emits both `Organization` and `WebSite` JSON-LD.

Wire it into CI by adding to `package.json`:

```json
"scripts": { "test:seo": "node --test tests/breadcrumbs.test.mjs" }
```
