import { getStore, type Store } from "@netlify/blobs";
import { randomBytes } from "node:crypto";
import type { ArquivoDeLeituras, ContadorDiario, GuardaDeCapas, RegistroDeFalhas, RepositorioDeLeituras, Tentativas } from "../aplicacao/portas";
import { tipoDaImagem } from "../dominio/imagem";
import { capaAceita, esquemaLeitura, type Leitura } from "../dominio/leitura";
import { nomeDaLoja } from "./contexto";
import { comPrazo } from "./prazo";

/** Respostas esperadas do Blobs: chave inexistente e escrita condicional recusada. */
const RESPOSTAS_ESPERADAS = new Set([404, 412]);

type FetchDoNext = typeof fetch & { _nextOriginalFetch?: typeof fetch };

/**
 * O Next troca o fetch global. Num GET sem sinal de cancelamento, ele duplica o corpo da resposta (tee) e guarda
 * uma das cópias. O cliente do Blobs descarta o corpo de um 404 com body.cancel(), que só termina quando as duas
 * cópias são canceladas: a outra fica com o Next, e o pedido não termina nunca.
 * Por isso o Blobs usa o fetch original do Next, com o pedido marcado como interno (fora do cache de dados, como faz
 * o adaptador da Netlify) e sempre com um sinal de prazo, que faz o Next entregar a resposta sem cópia.
 */
export function fetchForaDoCacheDoNext(global: FetchDoNext = globalThis.fetch, prazoMs = 5000): typeof fetch {
  const original = global._nextOriginalFetch ?? global;
  return (entrada, opcoes) =>
    original(entrada, { ...opcoes, signal: opcoes?.signal ?? AbortSignal.timeout(prazoMs), next: { internal: true } } as RequestInit);
}

/** Pedidos ao Blobs nesta instância: quantos começaram e quantos ainda esperam resposta. */
const andamento = { iniciados: 0, abertos: 0 };

export function situacaoDoBlobs(): string {
  return `pedidos ao Blobs nesta instância: ${andamento.iniciados} iniciados, ${andamento.abertos} sem resposta`;
}

const hostDe = (entrada: Parameters<typeof fetch>[0]) => {
  try {
    return new URL(entrada instanceof Request ? entrada.url : String(entrada)).host;
  } catch {
    return "endereço inválido";
  }
};

/**
 * Registra no log as falhas e as demoras do Blobs: método, status, tempo e host, nunca o endereço completo nem o token.
 * O cliente do Blobs repete pedidos com erro em silêncio; sem isso, a causa não aparece.
 */
export function buscarComRegistro(buscar: typeof fetch = fetch, lento = 1500): typeof fetch {
  return async (entrada, opcoes) => {
    const metodo = opcoes?.method ?? "GET";
    const inicio = Date.now();
    andamento.iniciados++;
    andamento.abertos++;
    try {
      const resposta = await buscar(entrada, opcoes);
      const ms = Date.now() - inicio;
      if (!resposta.ok && !RESPOSTAS_ESPERADAS.has(resposta.status)) console.warn(`Netlify Blobs respondeu ${resposta.status} (${metodo}, ${hostDe(entrada)}, ${ms} ms).`);
      else if (ms > lento) console.warn(`Netlify Blobs demorou ${ms} ms (${metodo} ${resposta.status}, ${hostDe(entrada)}).`);
      return resposta;
    } catch (erro) {
      console.warn(`Netlify Blobs não respondeu (${metodo}, ${hostDe(entrada)}, ${Date.now() - inicio} ms): ${erro instanceof Error ? erro.message : "erro desconhecido"}.`);
      throw erro;
    } finally {
      andamento.abertos--;
    }
  };
}

/**
 * A loja do contexto atual, ou null fora da Netlify.
 * "strong" lê sempre a versão mais nova (o contador precisa); "eventual" pode atrasar alguns segundos e passa pelo cache da borda.
 */
export function lojaDoContexto(base: string, consistencia: "strong" | "eventual" = "strong"): Store | null {
  try {
    return getStore({ name: nomeDaLoja(base), consistency: consistencia, fetch: buscarComRegistro(fetchForaDoCacheDoNext()) });
  } catch (erro) {
    console.info(`Netlify Blobs indisponível neste ambiente (${erro instanceof Error ? erro.name : "erro"}); usando a memória.`);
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
 * Continuam valendo o limite por IP na borda, a conferência de origem do pedido e a isca para robôs.
 */
export function contadorTolerante(contador: ContadorDiario, prazoMs = 3000): ContadorDiario {
  return {
    async somar(chave, dia) {
      try {
        return await comPrazo(contador.somar(chave, dia), prazoMs, "Contador diário");
      } catch (erro) {
        console.error(`Contador diário indisponível; a inscrição segue sem ele. ${erro instanceof Error ? erro.message : ""} (${situacaoDoBlobs()})`);
        return 0;
      }
    },
  };
}

const CHAVE_DAS_LEITURAS = "lista";

/** Confere cada item guardado: o que estiver fora do formato fica de fora. Capa de outro endereço some. */
function lerLista(guardadas: unknown): Leitura[] {
  if (!Array.isArray(guardadas)) return [];
  return guardadas.flatMap((item) => {
    const lido = esquemaLeitura.safeParse(item);
    if (!lido.success) {
      console.warn("Leitura guardada fora do formato foi ignorada.");
      return [];
    }
    // A política de conteúdo também bloquearia uma capa de fora.
    const { capa } = lido.data;
    return [{ ...lido.data, capa: capa && capaAceita(capa) ? capa : null }];
  });
}

/** As leituras ficam num só registro, para que ordem e visibilidade mudem juntas. */
export function leiturasEmBlobs(loja: Store): RepositorioDeLeituras {
  return {
    async todas(): Promise<Leitura[]> {
      return lerLista(await loja.get(CHAVE_DAS_LEITURAS, { type: "json" }));
    },
  };
}

/**
 * A lista que o painel edita, sempre lida na versão mais nova.
 * A gravação só vale se ninguém gravou no meio do caminho (ETag); se alguém gravou, a mudança é refeita sobre a lista nova.
 */
export function arquivoDeLeiturasEmBlobs(loja: Store, tentativas = 4): ArquivoDeLeituras {
  return {
    async todas() {
      return lerLista(await loja.get(CHAVE_DAS_LEITURAS, { type: "json", consistency: "strong" }));
    },
    async alterar(mudar) {
      for (let i = 0; i < tentativas; i++) {
        const atual = await loja.getWithMetadata(CHAVE_DAS_LEITURAS, { type: "json", consistency: "strong" });
        const nova = mudar(lerLista(atual?.data));
        const gravou = atual?.etag
          ? await loja.setJSON(CHAVE_DAS_LEITURAS, nova, { onlyIfMatch: atual.etag })
          : await loja.setJSON(CHAVE_DAS_LEITURAS, nova, { onlyIfNew: true });
        if (gravou.modified) return nova;
      }
      throw new Error("A lista mudou várias vezes seguidas. Tente de novo.");
    },
  };
}

/** Capas enviadas pelo painel. O tipo é conferido de novo na leitura, pelos bytes. */
export function capasEmBlobs(loja: Store): GuardaDeCapas {
  return {
    async guardar({ bytes, tipo }) {
      const id = randomBytes(16).toString("hex");
      const copia = bytes.slice().buffer as ArrayBuffer;
      await loja.set(id, copia, { metadata: { tipo } });
      return id;
    },
    async ler(id) {
      if (!/^[a-f0-9]{32}$/.test(id)) return null;
      const guardada = await loja.getWithMetadata(id, { type: "arrayBuffer" });
      if (!guardada?.data) return null;
      const bytes = new Uint8Array(guardada.data);
      const tipo = tipoDaImagem(bytes);
      return tipo ? { bytes, tipo } : null;
    },
    async apagar(id) {
      if (/^[a-f0-9]{32}$/.test(id)) await loja.delete(id);
    },
  };
}

/** Erros de senha por IP embaralhado. Registros velhos vencem sozinhos pela janela de 15 minutos. */
export function tentativasEmBlobs(loja: Store): Tentativas {
  const nome = (chave: string) => `entrada/${chave}`;
  return {
    async ler(chave) {
      const dado: unknown = await loja.get(nome(chave), { type: "json", consistency: "strong" });
      if (!dado || typeof dado !== "object") return null;
      const { falhas, desde } = dado as Partial<RegistroDeFalhas>;
      return typeof falhas === "number" && typeof desde === "number" ? { falhas, desde } : null;
    },
    async gravar(chave, registro) {
      await loja.setJSON(nome(chave), registro);
    },
    async limpar(chave) {
      await loja.delete(nome(chave));
    },
  };
}

/**
 * Se o Blobs falhar, a entrada não fica travada para a equipe: a trava some por um momento e o log avisa.
 * Continuam valendo o limite por IP na borda e o custo do Argon2id em cada tentativa.
 */
export function tentativasTolerantes(tentativas: Tentativas, prazoMs = 3000): Tentativas {
  const aviso = (erro: unknown) => console.error(`Painel: trava de tentativas indisponível. ${erro instanceof Error ? erro.message : ""} (${situacaoDoBlobs()})`);
  return {
    async ler(chave) {
      try {
        return await comPrazo(tentativas.ler(chave), prazoMs, "Trava de tentativas");
      } catch (erro) {
        aviso(erro);
        return null;
      }
    },
    async gravar(chave, registro) {
      await comPrazo(tentativas.gravar(chave, registro), prazoMs, "Trava de tentativas").catch(aviso);
    },
    async limpar(chave) {
      await comPrazo(tentativas.limpar(chave), prazoMs, "Trava de tentativas").catch(aviso);
    },
  };
}
