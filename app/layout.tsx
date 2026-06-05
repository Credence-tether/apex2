import "./globals.css";
import { Metadata } from "next";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://apex.example"),
  title: {
    default:
      "Apex | Institutional Digital Asset Management, Custody & Credit",
    template: "%s | Apex",
  },
  description:
    "Apex is an enterprise platform for digital asset custody, risk-managed structured yield, and asset-backed credit. Built on multi-signature cold storage, proof-of-reserves attestations, and a documented compliance program.",
  keywords: [
    "institutional crypto asset management",
    "digital asset custody",
    "crypto structured yield",
    "crypto backed loans",
    "proof of reserves",
    "multi signature cold storage",
    "enterprise blockchain treasury",
    "regulated crypto platform",
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  openGraph: {
    title: "Apex | Institutional Digital Asset Management",
    description:
      "Custody, risk-managed yield, and asset-backed credit for serious allocators.",
    type: "website",
    siteName: "Apex",
    url: "/",
  },
  twitter: {
    card: "summary",
    title: "Apex | Institutional Digital Asset Management",
    description:
      "Custody, risk-managed yield, and asset-backed credit for serious allocators.",
  },
};

const SITE_URL = "https://apex.example";

const ORG_JSONLD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Apex Asset Management",
  url: SITE_URL,
  description:
    "Institutional digital asset custody, structured yield, and asset-backed credit.",
  logo: `${SITE_URL}/logo.png`,
  sameAs: [],
  contactPoint: [
    {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "support@apex.example",
      availableLanguage: ["en"],
    },
  ],
};

const WEBSITE_JSONLD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Apex",
  url: SITE_URL,
  description:
    "Enterprise digital asset custody, structured yield, and asset-backed credit.",
  publisher: { "@type": "Organization", name: "Apex Asset Management" },
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/faq?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#060613] text-gray-100 antialiased flex flex-col min-h-screen">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSONLD) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_JSONLD) }}
        />
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
      </body>
    </html>
  );
}