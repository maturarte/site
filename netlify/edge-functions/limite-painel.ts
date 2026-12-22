import type { Config, Context } from "@netlify/edge-functions";

/**
 * Segunda regra de limite do plano grátis: a página de entrada do painel.
 * Só os envios contam (POST), ou seja, cada tentativa de senha. A trava de 5 erros em 15 minutos fica no próprio painel.
 */
export default async function limitePainel(_pedido: Request, contexto: Context) {
  return contexto.next();
}

export const config: Config = {
  path: "/painel/entrar",
  method: "POST",
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
