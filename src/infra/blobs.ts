import { getStore, type Store } from "@netlify/blobs";
import type { ContadorDiario, RepositorioDeLeituras } from "../aplicacao/portas";
import { capaAceita, esquemaLeitura, type Leitura } from "../dominio/leitura";
import { nomeDaLoja } from "./contexto";
import { comPrazo } from "./prazo";

/** Respostas esperadas do Blobs: chave inexistente e escrita condicional recusada. */
const RESPOSTAS_ESPERADAS = new Set([404, 412]);

/**
 * Registra no log as falhas do Blobs (método e status, nunca o endereço, que leva credenciais).
 * O cliente do Blobs repete pedidos com erro em silêncio; sem isso, a causa não aparece.
 */
export function buscarComRegistro(buscar: typeof fetch = fetch): typeof fetch {
  return async (entrada, opcoes) => {
    const metodo = opcoes?.method ?? "GET";
    try {
      const resposta = await buscar(entrada, opcoes);
      if (!resposta.ok && !RESPOSTAS_ESPERADAS.has(resposta.status)) console.warn(`Netlify Blobs respondeu ${resposta.status} (${metodo}).`);
      return resposta;
    } catch (erro) {
      console.warn(`Netlify Blobs não respondeu (${metodo}): ${erro instanceof Error ? erro.message : "erro desconhecido"}.`);
      throw erro;
    }
  };
}

/** A loja do contexto atual, ou null fora da Netlify. */
export function lojaDoContexto(base: string): Store | null {
  try {
    return getStore({ name: nomeDaLoja(base), consistency: "strong", fetch: buscarComRegistro() });
  } catch {
    return null;
  }
}

/** Contador com escrita condicional: duas visitas ao mesmo tempo não perdem contagem. */
export function contadorEmBlobs(loja: Store, tentativas = 5): ContadorDiario {
  return {
    async somar(chave, dia) {
      const nome = `${chave}/${dia}`;
      for (let i = 0; i < tentativas; i++) {
        const atual = await loja.getWithMetadata(nome, { type: "json", consistency: "strong" });
        if (!atual) {
          if ((await loja.setJSON(nome, 1, { onlyIfNew: true })).modified) return 1;
          continue;
        }
        const total = (Number(atual.data) || 0) + 1;
        if (atual.etag && (await loja.setJSON(nome, total, { onlyIfMatch: atual.etag })).modified) return total;
      }
      throw new Error("Contador ocupado. Tente de novo.");
    },
  };
}

/**
 * Se o contador falhar ou não responder no prazo, a inscrição segue sem ele e o log registra o motivo.
 * Continuam valendo o limite por IP na borda, a isca para robôs e a confirmação dupla do Mailchimp.
 */
export function contadorTolerante(contador: ContadorDiario, prazoMs = 3000): ContadorDiario {
  return {
    async somar(chave, dia) {
      try {
        return await comPrazo(contador.somar(chave, dia), prazoMs, "Contador diário");
      } catch (erro) {
        console.error(`Contador diário indisponível; a inscrição segue sem ele. ${erro instanceof Error ? erro.message : ""}`.trim());
        return 0;
      }
    },
  };
}

const CHAVE_DAS_LEITURAS = "lista";

/** As leituras ficam num só registro, para que ordem e visibilidade mudem juntas. */
export function leiturasEmBlobs(loja: Store): RepositorioDeLeituras {
  return {
    async todas(): Promise<Leitura[]> {
      const guardadas: unknown = await loja.get(CHAVE_DAS_LEITURAS, { type: "json", consistency: "strong" });
      if (!Array.isArray(guardadas)) return [];
      return guardadas.flatMap((item) => {
        const lido = esquemaLeitura.safeParse(item);
        if (!lido.success) {
          console.warn("Leitura guardada fora do formato foi ignorada.");
          return [];
        }
        // Capa de outro endereço não aparece (a política de conteúdo também a bloquearia).
        const { capa } = lido.data;
        return [{ ...lido.data, capa: capa && capaAceita(capa) ? capa : null }];
      });
    },
  };
}
