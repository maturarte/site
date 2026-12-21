import { inscreverNaNewsletter } from "@/aplicacao/inscrever-na-newsletter";
import { dependenciasDaLista } from "@/infra/montar";
import { lerPedidoDoSite, responder } from "../pedido";

/**
 * Inscrição na newsletter. A resposta é igual para quem já estava na lista.
 * Limite por IP na borda (netlify/edge-functions/limite.ts) e limite diário no caso de uso.
 */
export async function POST(pedido: Request): Promise<Response> {
  const lido = await lerPedidoDoSite(pedido, { tamanhoMaximo: 2048, isca: "site" });
  if (!lido.ok) return lido.resposta;

  try {
    const resultado = await inscreverNaNewsletter(dependenciasDaLista(), lido.corpo);
    if (resultado.ok) return responder(200, { ok: true });
    return responder(resultado.motivo === "limite-do-dia" ? 429 : 400, { ok: false });
  } catch (erro) {
    console.error("Inscrição na newsletter falhou.", erro instanceof Error ? erro.message : "erro desconhecido");
    return responder(502, { ok: false });
  }
}
