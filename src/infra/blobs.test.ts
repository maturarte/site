import type { Store } from "@netlify/blobs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ContadorDiario } from "../aplicacao/portas";
import { arquivoDeLeiturasEmBlobs, buscarComRegistro, contadorEmBlobs, contadorTolerante, fetchForaDoCacheDoNext, leiturasEmBlobs, situacaoDoBlobs } from "./blobs";
import { comPrazo } from "./prazo";

/** Loja falsa com ETag, para testar a escrita condicional. */
function lojaFalsa(inicial: Record<string, unknown> = {}, corrida = 0) {
  const dados = new Map<string, { valor: unknown; etag: string }>(Object.entries(inicial).map(([k, v]) => [k, { valor: v, etag: "e0" }]));
  let versao = 0;
  let corridasRestantes = corrida;
  const loja = {
    async get(chave: string) {
      return dados.get(chave)?.valor ?? null;
    },
    async getWithMetadata(chave: string) {
      const d = dados.get(chave);
      return d ? { data: d.valor, etag: d.etag, metadata: {} } : null;
    },
    async setJSON(chave: string, valor: unknown, opcoes: { onlyIfNew?: boolean; onlyIfMatch?: string } = {}) {
      // simula outra visita escrevendo no meio do caminho
      if (corridasRestantes > 0) {
        corridasRestantes--;
        const atual = dados.get(chave);
        dados.set(chave, { valor: Number(atual?.valor ?? 0) + 1, etag: `e${++versao}` });
      }
      const atual = dados.get(chave);
      if (opcoes.onlyIfNew && atual) return { modified: false };
      if (opcoes.onlyIfMatch && atual?.etag !== opcoes.onlyIfMatch) return { modified: false };
      const etag = `e${++versao}`;
      dados.set(chave, { valor, etag });
      return { modified: true, etag };
    },
  };
  return { loja: loja as unknown as Store, dados };
}

describe("contador em Blobs", () => {
  it("conta a partir de 1 e soma", async () => {
    const { loja } = lojaFalsa();
    const contador = contadorEmBlobs(loja);
    expect(await contador.somar("lista", "2027-01-15")).toBe(1);
    expect(await contador.somar("lista", "2027-01-15")).toBe(2);
    expect(await contador.somar("lista", "2027-01-16")).toBe(1);
  });

  it("não perde contagem quando duas visitas escrevem juntas", async () => {
    const { loja, dados } = lojaFalsa({ "lista/2027-01-15": 4 }, 1);
    expect(await contadorEmBlobs(loja).somar("lista", "2027-01-15")).toBe(6);
    expect(dados.get("lista/2027-01-15")?.valor).toBe(6);
  });

  it("desiste depois de muitas tentativas", async () => {
    const { loja } = lojaFalsa({ "lista/2027-01-15": 1 }, 10);
    await expect(contadorEmBlobs(loja, 3).somar("lista", "2027-01-15")).rejects.toThrow(/ocupado/);
  });
});

describe("leituras em Blobs", () => {
  it("ignora o que estiver fora do formato", async () => {
    const boa = { id: "a", titulo: "Um texto", link: "https://maturarte.substack.com/p/um", capa: null, visivel: true, ordem: 1 };
    const { loja } = lojaFalsa({ lista: [boa, { id: "b", titulo: "", link: "javascript:alert(1)" }] });
    expect(await leiturasEmBlobs(loja).todas()).toEqual([{ ...boa, data: null }]);
  });

  it("capa fora dos servidores do Substack some", async () => {
    const item = { id: "a", titulo: "Um texto", link: "https://maturarte.substack.com/p/um", capa: "https://rastreador.example/x.png", visivel: true, ordem: 1 };
    expect((await leiturasEmBlobs(lojaFalsa({ lista: [item] }).loja).todas())[0]?.capa).toBeNull();
  });

  it("loja vazia é lista vazia", async () => {
    expect(await leiturasEmBlobs(lojaFalsa().loja).todas()).toEqual([]);
  });

  it("o painel cria a lista e depois altera sobre a versão guardada", async () => {
    const { loja, dados } = lojaFalsa();
    const arquivo = arquivoDeLeiturasEmBlobs(loja);
    const item = { id: "a", titulo: "Um texto", link: "https://maturarte.substack.com/p/um", capa: null, data: null, visivel: true, ordem: 1 };
    await arquivo.alterar((atual) => [...atual, item]);
    await arquivo.alterar((atual) => atual.map((l) => ({ ...l, visivel: false })));
    expect(dados.get("lista")?.valor).toEqual([{ ...item, visivel: false }]);
  });

  it("desiste se a lista muda a cada tentativa", async () => {
    const { loja } = lojaFalsa({ lista: [] }, 10);
    await expect(arquivoDeLeiturasEmBlobs(loja, 2).alterar((atual) => atual)).rejects.toThrow(/várias vezes/);
  });
});

describe("contador tolerante", () => {
  afterEach(() => vi.restoreAllMocks());

  const contadorQue = (somar: ContadorDiario["somar"]): ContadorDiario => ({ somar });

  it("repassa a contagem quando o contador responde", async () => {
    expect(await contadorTolerante(contadorQue(async () => 7)).somar("lista", "2027-01-15")).toBe(7);
  });

  it("segue com zero e registra o motivo quando o contador falha", async () => {
    const registro = vi.spyOn(console, "error").mockImplementation(() => {});
    const contador = contadorTolerante(contadorQue(async () => Promise.reject(new Error("Blobs fora"))));
    expect(await contador.somar("lista", "2027-01-15")).toBe(0);
    expect(registro).toHaveBeenCalledWith(expect.stringContaining("Blobs fora"));
  });

  it("não espera além do prazo", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const lento = contadorQue(() => new Promise<number>((resolver) => setTimeout(() => resolver(9), 1000)));
    const inicio = Date.now();
    expect(await contadorTolerante(lento, 20).somar("lista", "2027-01-15")).toBe(0);
    expect(Date.now() - inicio).toBeLessThan(500);
  });
});

describe("prazo", () => {
  it("devolve o resultado dentro do prazo", async () => {
    await expect(comPrazo(Promise.resolve("ok"), 50, "Teste")).resolves.toBe("ok");
  });

  it("rejeita com a descrição quando estoura", async () => {
    await expect(comPrazo(new Promise(() => {}), 10, "Teste")).rejects.toThrow("Teste: sem resposta em 10 ms.");
  });
});

describe("fetch do Blobs fora do cache do Next", () => {
  it("usa o fetch original do Next e marca o pedido como interno", async () => {
    const original = vi.fn(async () => new Response("{}"));
    const doNext = Object.assign(vi.fn(async () => new Response("errado")), { _nextOriginalFetch: original });
    await fetchForaDoCacheDoNext(doNext as unknown as typeof fetch)("https://blobs.exemplo/chave", { method: "PUT" });
    expect(doNext).not.toHaveBeenCalled();
    expect(original).toHaveBeenCalledWith("https://blobs.exemplo/chave", { method: "PUT", signal: expect.any(AbortSignal), next: { internal: true } });
  });

  it("fora do Next, usa o fetch que houver", async () => {
    const comum = vi.fn(async () => new Response("{}"));
    await fetchForaDoCacheDoNext(comum as unknown as typeof fetch)("https://blobs.exemplo/chave");
    expect(comum).toHaveBeenCalledWith("https://blobs.exemplo/chave", { signal: expect.any(AbortSignal), next: { internal: true } });
  });

  it("com o fetch do Next, descartar um 404 termina (sem o sinal, travaria)", async () => {
    // Mesmo código que o Next usa no servidor para duplicar respostas de GET.
    const { createDedupeFetch } = await import("next/dist/server/lib/dedupe-fetch");
    const doNext = createDedupeFetch(async () => new Response("não existe", { status: 404 })) as typeof fetch;
    const descartar = async (r: Response) => {
      const fim = await Promise.race([r.body!.cancel().then(() => "descartou"), new Promise((ok) => setTimeout(() => ok("travou"), 300))]);
      return fim;
    };
    expect(await descartar(await doNext("https://blobs.exemplo/chave", { method: "GET" }))).toBe("travou");
    expect(await descartar(await fetchForaDoCacheDoNext(doNext)("https://blobs.exemplo/chave", { method: "GET" }))).toBe("descartou");
  });

  it("mantém o sinal de quem chamou", async () => {
    const comum = vi.fn(async () => new Response("{}"));
    const sinal = new AbortController().signal;
    await fetchForaDoCacheDoNext(comum as unknown as typeof fetch)("https://blobs.exemplo/chave", { signal: sinal });
    expect(comum).toHaveBeenCalledWith("https://blobs.exemplo/chave", { signal: sinal, next: { internal: true } });
  });
});

describe("registro das falhas do Blobs", () => {
  afterEach(() => vi.restoreAllMocks());

  it("registra status de erro sem o endereço", async () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    const buscar = buscarComRegistro(async () => new Response("", { status: 403 }));
    await buscar("https://blobs.exemplo/segredo?token=abc", { method: "PUT" });
    expect(aviso).toHaveBeenCalledWith(expect.stringMatching(/^Netlify Blobs respondeu 403 \(PUT, blobs\.exemplo, \d+ ms\)\.$/));
    expect(aviso.mock.calls.flat().join(" ")).not.toMatch(/segredo|token/);
  });

  it("registra pedidos lentos, com o tempo", async () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    const lento = buscarComRegistro(async () => new Promise<Response>((r) => setTimeout(() => r(new Response("{}")), 30)), 10);
    await lento("https://blobs.exemplo/chave");
    expect(aviso).toHaveBeenCalledWith(expect.stringMatching(/^Netlify Blobs demorou \d+ ms \(GET 200, blobs\.exemplo\)\.$/));
  });

  it("conta os pedidos que ainda esperam resposta", async () => {
    let soltar: (r: Response) => void = () => {};
    const preso = buscarComRegistro(() => new Promise<Response>((r) => (soltar = r)));
    const antes = situacaoDoBlobs();
    const pedido = preso("https://blobs.exemplo/chave");
    expect(situacaoDoBlobs()).not.toBe(antes);
    expect(situacaoDoBlobs()).toMatch(/1 sem resposta/);
    soltar(new Response("{}"));
    await pedido;
    expect(situacaoDoBlobs()).toMatch(/0 sem resposta/);
  });

  it("não registra respostas esperadas", async () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    for (const status of [200, 404, 412]) {
      await buscarComRegistro(async () => new Response(status === 200 ? "{}" : "", { status }))("https://blobs.exemplo/chave");
    }
    expect(aviso).not.toHaveBeenCalled();
  });

  it("registra e repassa erro de rede", async () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    const buscar = buscarComRegistro(async () => Promise.reject(new Error("conexão recusada")));
    await expect(buscar("https://blobs.exemplo/chave")).rejects.toThrow("conexão recusada");
    expect(aviso).toHaveBeenCalledWith(expect.stringMatching(/^Netlify Blobs não respondeu \(GET, blobs\.exemplo, \d+ ms\): conexão recusada\.$/));
  });
});
