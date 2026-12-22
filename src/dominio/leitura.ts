import { z } from "zod";

/** Um texto do Substack da Maturarte, cadastrado no painel. */
export const esquemaLeitura = z.object({
  id: z.string().min(1).max(64),
  titulo: z.string().trim().min(1).max(200),
  link: z.url({ protocol: /^https$/ }),
  capa: z.string().max(2048).nullable(),
  /** Data de publicação no Substack, AAAA-MM-DD. Textos guardados antes do painel não têm. */
  data: z.iso.date().nullable().default(null),
  visivel: z.boolean(),
  ordem: z.number().int(),
});

export type Leitura = z.output<typeof esquemaLeitura>;

/** Onde o Substack guarda as imagens de capa. Nenhum outro endereço externo é aceito. */
export const HOSTS_DE_CAPA = ["substackcdn.com", "substack-post-media.s3.amazonaws.com"] as const;

/** Capa enviada pelo painel e servida pelo próprio site. */
export const CAPA_ENVIADA = /^\/capas\/[a-f0-9]{32}$/;

function urlSegura(texto: string): URL | null {
  try {
    const url = new URL(texto);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    return url;
  } catch {
    return null;
  }
}

/**
 * Só textos do Substack da própria Maturarte: o endereço precisa ser exatamente o dela.
 * Enquanto o endereço não estiver configurado, vale qualquer publicação em substack.com.
 */
export function linkDoSubstackDaMaturarte(texto: string, hostDoSubstack: string | null): boolean {
  const url = urlSegura(texto);
  if (url === null || !url.pathname.startsWith("/p/")) return false;
  return hostDoSubstack ? url.hostname === hostDoSubstack.toLowerCase() : /^[a-z0-9-]+\.substack\.com$/.test(url.hostname);
}

export function capaAceita(texto: string): boolean {
  if (CAPA_ENVIADA.test(texto)) return true;
  const url = urlSegura(texto);
  return url !== null && (HOSTS_DE_CAPA as readonly string[]).includes(url.hostname);
}

/** O que aparece no site: só os visíveis, na ordem que a equipe escolheu. */
export function visiveisEmOrdem(leituras: readonly Leitura[]): Leitura[] {
  return leituras.filter((l) => l.visivel).toSorted((a, b) => a.ordem - b.ordem);
}
