import { inscreverNaNewsletter } from "@/aplicacao/inscrever-na-newsletter";
import { dependenciasDaLista } from "@/infra/montar";

const TAMANHO_MAXIMO = 2048;

const responder = (status: number, corpo: Record<string, unknown>) =>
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

/**
 * Inscrição na newsletter. A resposta é igual para quem já estava na lista.
 * Limite por IP na borda (netlify/edge-functions/limite.ts) e limite diário no caso de uso.
 */
export async function POST(pedido: Request): Promise<Response> {
  if (!daMesmaOrigem(pedido)) return responder(403, { ok: false });
  if (!pedido.headers.get("content-type")?.toLowerCase().startsWith("application/json")) return responder(415, { ok: false });
  if (Number(pedido.headers.get("content-length") ?? 0) > TAMANHO_MAXIMO) return responder(413, { ok: false });

  const texto = await pedido.text();
  if (texto.length > TAMANHO_MAXIMO) return responder(413, { ok: false });

  let corpo: unknown;
  try {
    corpo = JSON.parse(texto);
  } catch {
    return responder(400, { ok: false });
  }

  // Isca preenchida: é robô. Responde como sucesso e não faz nada.
  if (typeof corpo === "object" && corpo !== null && "site" in corpo && corpo.site) return responder(200, { ok: true });

  try {
    const resultado = await inscreverNaNewsletter(dependenciasDaLista(), corpo);
    if (resultado.ok) return responder(200, { ok: true });
    return responder(resultado.motivo === "limite-do-dia" ? 429 : 400, { ok: false });
  } catch (erro) {
    console.error("Inscrição na newsletter falhou.", erro instanceof Error ? erro.message : "erro desconhecido");
    return responder(502, { ok: false });
  }
}
