/** Em que ambiente da Netlify o código roda. Fora da Netlify, "local". */
export type Contexto = "production" | "deploy-preview" | "branch-deploy" | "dev" | "local";

type NetlifyGlobal = { Netlify?: { context?: { deploy?: { context?: string } } | null } };

const CONHECIDOS: readonly string[] = ["production", "deploy-preview", "branch-deploy", "dev"];

export function contextoAtual(): Contexto {
  const emExecucao = (globalThis as NetlifyGlobal).Netlify?.context?.deploy?.context;
  const valor = emExecucao ?? process.env.CONTEXT;
  return valor && CONHECIDOS.includes(valor) ? (valor as Contexto) : "local";
}

/**
 * A loja de Blobs é do site inteiro e as prévias a enxergam. Cada contexto usa a sua,
 * para que uma prévia nunca apague nem altere os dados do site no ar.
 */
export function nomeDaLoja(base: string, contexto: Contexto = contextoAtual()): string {
  return `${base}-${contexto}`;
}
