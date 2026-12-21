import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/publico";

/** O painel não entra aqui de propósito: listar o endereço só ajudaria quem procura por ele. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
