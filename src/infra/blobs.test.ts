import type { Store } from "@netlify/blobs";
import { describe, expect, it } from "vitest";
import { contadorEmBlobs, leiturasEmBlobs } from "./blobs";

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
    expect(await leiturasEmBlobs(loja).todas()).toEqual([boa]);
  });

  it("capa fora dos servidores do Substack some", async () => {
    const item = { id: "a", titulo: "Um texto", link: "https://maturarte.substack.com/p/um", capa: "https://rastreador.example/x.png", visivel: true, ordem: 1 };
    expect((await leiturasEmBlobs(lojaFalsa({ lista: [item] }).loja).todas())[0]?.capa).toBeNull();
  });

  it("loja vazia é lista vazia", async () => {
    expect(await leiturasEmBlobs(lojaFalsa().loja).todas()).toEqual([]);
  });
});
