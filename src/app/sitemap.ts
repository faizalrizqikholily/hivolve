import type { MetadataRoute } from "next";
import { articles } from "../lib/content";

const routes = [
  "",
  "know-hiv",
  "hiv-data",
  "myth-or-fact",
  "ask-hivolve",
  "youth-access",
  "youth-access/faq",
  "wall-of-support",
  "snap-for-hope",
  "about",
  "privacy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? process.env.URL ?? "http://localhost:3000").replace(/\/+$/, "");
  const entries = routes.map((route) => ({
    url: route ? `${baseUrl}/${route}` : baseUrl,
  }));
  return [
    ...entries,
    ...articles.map((article) => ({ url: `${baseUrl}/know-hiv/${article.slug}` })),
  ];
}
