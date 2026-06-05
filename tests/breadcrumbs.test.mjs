// Automated checks for breadcrumbs on every public page.
// Run:  node --test tests/
// Zero dependencies — uses the built-in node:test runner.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");
const read = (p) => readFileSync(resolve(ROOT, p), "utf8");

/** Source of truth: every public page that must carry breadcrumbs. */
const PAGES = [
  { slug: "about",      name: "About",              href: "/about" },
  { slug: "security",   name: "Security",           href: "/security" },
  { slug: "terms",      name: "Terms of Service",   href: "/terms" },
  { slug: "fees",       name: "Fees",               href: "/fees" },
  { slug: "loans",      name: "Loans",              href: "/loans" },
  { slug: "contact",    name: "Contact",            href: "/contact" },
  { slug: "faq",        name: "FAQ",                href: "/faq" },
  { slug: "compliance", name: "Compliance",         href: "/compliance" },
  { slug: "risk",       name: "Risk Disclosure",    href: "/risk" },
  { slug: "privacy",    name: "Privacy",            href: "/privacy" },
];

/** Parse `[{ name: "...", href: "..." }, ...]` out of a Breadcrumbs JSX prop. */
function extractCrumbs(source) {
  const match = source.match(
    /<Breadcrumbs\s+items=\{\s*\[([\s\S]*?)\]\s*\}\s*\/?>/,
  );
  if (!match) return null;
  const itemRe = /\{\s*name:\s*"([^"]+)"\s*,\s*href:\s*"([^"]+)"\s*\}/g;
  const items = [];
  let m;
  while ((m = itemRe.exec(match[1])) !== null) {
    items.push({ name: m[1], href: m[2] });
  }
  return items;
}

// ---------- Component-level invariants ----------

test("Breadcrumbs component exists and is a default export", () => {
  const src = read("components/Breadcrumbs.tsx");
  assert.match(src, /export default function Breadcrumbs/);
});

test("Breadcrumbs renders <nav aria-label=\"Breadcrumb\">", () => {
  const src = read("components/Breadcrumbs.tsx");
  assert.match(src, /aria-label="Breadcrumb"/);
});

test("Breadcrumbs marks the final crumb with aria-current=\"page\"", () => {
  const src = read("components/Breadcrumbs.tsx");
  assert.match(src, /aria-current="page"/);
});

test("Breadcrumbs emits schema.org BreadcrumbList JSON-LD", () => {
  const src = read("components/Breadcrumbs.tsx");
  assert.match(src, /application\/ld\+json/);
  assert.match(src, /"@type":\s*"BreadcrumbList"/);
  assert.match(src, /itemListElement/);
  assert.match(src, /position:\s*i\s*\+\s*1/);
});

// ---------- Per-page invariants ----------

for (const page of PAGES) {
  test(`${page.slug}: imports the Breadcrumbs component`, () => {
    const src = read(`app/${page.slug}/page.tsx`);
    assert.match(
      src,
      /import\s+Breadcrumbs\s+from\s+["']\.\.\/\.\.\/components\/Breadcrumbs["']/,
      `${page.slug}/page.tsx is missing the Breadcrumbs import`,
    );
  });

  test(`${page.slug}: renders <Breadcrumbs items={[Home, ${page.name}]} />`, () => {
    const src = read(`app/${page.slug}/page.tsx`);
    const crumbs = extractCrumbs(src);
    assert.ok(crumbs, `Could not find <Breadcrumbs items={...}/> in ${page.slug}/page.tsx`);
    assert.equal(crumbs.length, 2, `${page.slug} should have exactly 2 crumbs (Home + self)`);
    assert.deepEqual(crumbs[0], { name: "Home", href: "/" });
    assert.deepEqual(crumbs[1], { name: page.name, href: page.href });
  });

  test(`${page.slug}: simulated BreadcrumbList JSON-LD is well-formed`, () => {
    const src = read(`app/${page.slug}/page.tsx`);
    const crumbs = extractCrumbs(src);
    assert.ok(crumbs);
    // Mirror exactly what components/Breadcrumbs.tsx emits.
    const SITE = "https://apex.example";
    const ld = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        item: `${SITE}${c.href}`,
      })),
    };
    // Round-trip through JSON to catch any non-serializable values.
    const parsed = JSON.parse(JSON.stringify(ld));
    assert.equal(parsed["@type"], "BreadcrumbList");
    assert.equal(parsed.itemListElement.length, 2);
    assert.equal(parsed.itemListElement[0].position, 1);
    assert.equal(parsed.itemListElement[1].position, 2);
    assert.equal(parsed.itemListElement[1].name, page.name);
    assert.equal(parsed.itemListElement[1].item, `${SITE}${page.href}`);
  });
}

// ---------- Site-wide JSON-LD invariants ----------

test("layout.tsx emits Organization and WebSite JSON-LD", () => {
  const src = read("app/layout.tsx");
  assert.match(src, /"@type":\s*"Organization"/);
  assert.match(src, /"@type":\s*"WebSite"/);
  assert.match(src, /application\/ld\+json/);
});
