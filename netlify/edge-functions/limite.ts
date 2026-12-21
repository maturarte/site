import type { Config, Context } from "@netlify/edge-functions";

/**
 * Limite de pedidos por IP nas rotas sensíveis, aplicado pela Netlify antes de chegar ao site.
 * A função em si só deixa passar. No plano grátis cabem duas regras; esta é uma delas.
 */
export default async function limite(_pedido: Request, contexto: Context) {
  return contexto.next();
}

export const config: Config = {
  path: ["/api/newsletter", "/api/contato"],
  method: "POST",
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
