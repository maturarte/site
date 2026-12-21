import { registrarContato } from "@/aplicacao/registrar-contato";
import { dependenciasDaLista } from "@/infra/montar";
import { lerPedidoDoSite, responder } from "../pedido";

/**
 * Depois que a mensagem do formulário chega à Netlify Forms, o site pede aqui a inscrição de quem marcou a caixa de avisos.
 * Mesmas proteções da newsletter: origem, tamanho, isca, limite por IP na borda e limite diário.
 * Nada de dados pessoais no registro.
 */
export async function POST(pedido: Request): Promise<Response> {
  const lido = await lerPedidoDoSite(pedido, { tamanhoMaximo: 2048, isca: "bot-field" });
  if (!lido.ok) return lido.resposta;

  try {
    const resultado = await registrarContato(dependenciasDaLista(), lido.corpo);
    console.info(`Contato recebido: ${resultado.situacao}.`);
    if (resultado.situacao === "invalido") return responder(400, { ok: false });
    if (resultado.situacao === "limite-do-dia") return responder(429, { ok: false });
    return responder(200, { ok: true });
  } catch (erro) {
    console.error("Contato não chegou à lista de e-mails.", erro instanceof Error ? erro.message : "erro desconhecido");
    return responder(502, { ok: false });
  }
}
