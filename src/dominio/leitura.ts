import { z } from "zod";

/** Um texto do Substack da Maturarte, cadastrado no painel. */
export const esquemaLeitura = z.object({
  id: z.string().min(1).max(64),
  titulo: z.string().trim().min(1).max(200),
  link: z.url({ protocol: /^https$/ }),
  capa: z.url({ protocol: /^https?$/ }).nullable(),
  visivel: z.boolean(),
  ordem: z.number().int(),
});

export type Leitura = z.output<typeof esquemaLeitura>;

/** Onde o Substack guarda as imagens de capa. Nenhum outro endereço é aceito. */
export const HOSTS_DE_CAPA = ["substackcdn.com", "substack-post-media.s3.amazonaws.com"] as const;

function urlSegura(texto: string): URL | null {
  try {
    const url = new URL(texto);
    if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
    return url;
  } catch {
    return null;
  }
}

/** Só textos do Substack da própria Maturarte: o endereço precisa ser exatamente o dela. */
export function linkDoSubstackDaMaturarte(texto: string, hostDoSubstack: string): boolean {
  const url = urlSegura(texto);
  return url !== null && url.hostname === hostDoSubstack.toLowerCase() && url.pathname.startsWith("/p/");
}

export function capaAceita(texto: string): boolean {
  const url = urlSegura(texto);
  return url !== null && (HOSTS_DE_CAPA as readonly string[]).includes(url.hostname);
}

/** O que aparece no site: só os visíveis, na ordem que a equipe escolheu. */
export function visiveisEmOrdem(leituras: readonly Leitura[]): Leitura[] {
  return leituras.filter((l) => l.visivel).toSorted((a, b) => a.ordem - b.ordem);
}
