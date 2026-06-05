import type { MetadataRoute } from "next";

const BASE_URL = "https://apex.example"; // TODO: replace once domain is finalized

const ROUTES = [
  "/",
  "/about",
  "/security",
  "/loans",
  "/fees",
  "/terms",
  "/privacy",
  "/risk",
  "/compliance",
  "/contact",
  "/faq",
  "/login",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return ROUTES.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}