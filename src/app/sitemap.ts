import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/publico";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/textos`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/privacidade`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
