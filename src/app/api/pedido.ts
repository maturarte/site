/** Proteções comuns às rotas que recebem dados do site. */

export const responder = (status: number, corpo: Record<string, unknown>) =>
  Response.json(corpo, { status, headers: { "Cache-Control": "no-store" } });

/** Só aceita pedidos feitos pelo próprio site (o navegador sempre manda Origin num POST). */
function daMesmaOrigem(pedido: Request): boolean {
  const origem = pedido.headers.get("origin");
  if (!origem) return false;
  try {
    return new URL(origem).host === new URL(pedido.url).host;
  } catch {
    return false;
  }
}

export type PedidoLido = { ok: true; corpo: Record<string, unknown> } | { ok: false; resposta: Response };

/**
 * Confere origem, tipo de conteúdo e tamanho, e lê o JSON.
 * Campo isca preenchido: responde como sucesso e não segue (robôs não percebem a diferença).
 */
export async function lerPedidoDoSite(pedido: Request, { tamanhoMaximo, isca }: { tamanhoMaximo: number; isca: string }): Promise<PedidoLido> {
  const recusa = (status: number) => ({ ok: false as const, resposta: responder(status, { ok: false }) });
  if (!daMesmaOrigem(pedido)) return recusa(403);
  if (!pedido.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return recusa(415);
  if (Number(pedido.headers.get("content-length") ?? 0) > tamanhoMaximo) return recusa(413);

  const texto = await pedido.text();
  if (texto.length > tamanhoMaximo) return recusa(413);

  let corpo: unknown;
  try {
    corpo = JSON.parse(texto);
  } catch {
    return recusa(400);
  }
  if (typeof corpo !== "object" || corpo === null || Array.isArray(corpo)) return recusa(400);

  const campos = corpo as Record<string, unknown>;
  if (campos[isca]) return { ok: false, resposta: responder(200, { ok: true }) };
  return { ok: true, corpo: campos };
}
