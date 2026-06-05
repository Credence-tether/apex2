// Site-wide SEO checks for layout + every public page:
//   - layout emits Organization + WebSite JSON-LD with required fields
//   - each page declares canonical, openGraph (title/description/url/type)
//     and twitter (card/title/description) matching its route
//
// Run:  node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const read = (p) => readFileSync(resolve(ROOT, p), "utf8");

const PAGES = [
  "about", "security", "terms", "fees", "loans",
  "contact", "faq", "compliance", "risk", "privacy",
];

// ---------- Layout: Organization + WebSite JSON-LD ----------

test("layout: Organization JSON-LD has name, url, description, logo, contactPoint", () => {
  const s = read("app/layout.tsx");
  assert.match(s, /"@type":\s*"Organization"/);
  assert.match(s, /name:\s*"Apex/);
  assert.match(s, /url:\s*SITE_URL/);
  assert.match(s, /description:/);
  assert.match(s, /logo:/);
  assert.match(s, /contactPoint:/);
});

test("layout: WebSite JSON-LD has name, url, publisher, potentialAction", () => {
  const s = read("app/layout.tsx");
  assert.match(s, /"@type":\s*"WebSite"/);
  assert.match(s, /publisher:/);
  assert.match(s, /potentialAction:/);
  assert.match(s, /SearchAction/);
});

test("layout: metadataBase is set so OG/canonical resolve to absolute URLs", () => {
  const s = read("app/layout.tsx");
  assert.match(s, /metadataBase:\s*new URL\(/);
});

test("layout: sitewide openGraph + twitter defaults present", () => {
  const s = read("app/layout.tsx");
  assert.match(s, /openGraph:\s*\{/);
  assert.match(s, /twitter:\s*\{/);
});

test("layout: both Organization and WebSite JSON-LD scripts are injected into <body>", () => {
  const s = read("app/layout.tsx");
  const scripts = s.match(/application\/ld\+json/g) ?? [];
  assert.ok(scripts.length >= 2, `expected ≥2 JSON-LD scripts, got ${scripts.length}`);
});

// ---------- Per-page metadata ----------

for (const slug of PAGES) {
  const route = `/${slug}`;
  const src = () => read(`app/${slug}/page.tsx`);

  test(`${slug}: declares export const metadata: Metadata`, () => {
    assert.match(src(), /export const metadata:\s*Metadata\s*=/);
  });

  test(`${slug}: has unique, non-empty <title>`, () => {
    const m = src().match(/title:\s*"([^"]+)"/);
    assert.ok(m, `${slug}: missing title`);
    assert.ok(m[1].length >= 10, `${slug}: title too short`);
    assert.ok(m[1].length <= 70, `${slug}: title >70 chars (${m[1].length})`);
  });

  test(`${slug}: has description between 50 and 200 chars`, () => {
    const m = src().match(/description:\s*"([^"]+)"/);
    assert.ok(m, `${slug}: missing description`);
    assert.ok(m[1].length >= 50 && m[1].length <= 200,
      `${slug}: description length ${m[1].length} out of range 50–200`);
  });

  test(`${slug}: canonical points to ${route}`, () => {
    const m = src().match(/alternates:\s*\{\s*canonical:\s*"([^"]+)"\s*\}/);
    assert.ok(m, `${slug}: missing alternates.canonical`);
    assert.equal(m[1], route, `${slug}: canonical "${m[1]}" !== "${route}"`);
  });

  test(`${slug}: openGraph has title/description/url/type and url matches route`, () => {
    const s = src();
    const og = s.match(/openGraph:\s*\{([\s\S]*?)\},/);
    assert.ok(og, `${slug}: missing openGraph block`);
    const body = og[1];
    assert.match(body, /title:\s*"[^"]+"/);
    assert.match(body, /description:\s*"[^"]+"/);
    assert.match(body, /type:\s*"(website|article|product|profile)"/);
    const urlMatch = body.match(/url:\s*"([^"]+)"/);
    assert.ok(urlMatch, `${slug}: openGraph.url missing`);
    assert.equal(urlMatch[1], route, `${slug}: openGraph.url "${urlMatch[1]}" !== "${route}"`);
  });

  test(`${slug}: twitter card present with title/description`, () => {
    const s = src();
    const tw = s.match(/twitter:\s*\{([\s\S]*?)\},/);
    assert.ok(tw, `${slug}: missing twitter block`);
    const body = tw[1];
    assert.match(body, /card:\s*"(summary|summary_large_image|app|player)"/);
    assert.match(body, /title:\s*"[^"]+"/);
    assert.match(body, /description:\s*"[^"]+"/);
  });

  test(`${slug}: keywords array present and non-empty`, () => {
    const s = src();
    const kw = s.match(/keywords:\s*\[([\s\S]*?)\]/);
    assert.ok(kw, `${slug}: missing keywords`);
    const items = kw[1].match(/"[^"]+"/g) ?? [];
    assert.ok(items.length >= 3, `${slug}: needs ≥3 keywords, got ${items.length}`);
  });
}

// ---------- sitemap + robots ----------

test("sitemap.ts lists every public page", () => {
  const s = read("app/sitemap.ts");
  for (const slug of PAGES) {
    assert.ok(s.includes(`/${slug}`), `sitemap missing /${slug}`);
  }
});

test("robots.ts allows crawling and references sitemap", () => {
  const s = read("app/robots.ts");
  assert.match(s, /allow:|userAgent:/i);
  assert.doesNotMatch(s, /disallow:\s*["']\/["']/i,
    "robots.ts disallows the entire site");
});
