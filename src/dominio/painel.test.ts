import { describe, expect, it } from "vitest";
import { conferirImagem, tipoDaImagem } from "./imagem";
import { capaAceita, linkDoSubstackDaMaturarte, type Leitura } from "./leitura";
import { adicionarTexto, alternarTexto, atualizarTexto, lerTextoDoPainel, lugarNoSite, moverTexto, removerTexto, TEXTOS_NO_MAXIMO, TITULO_MAXIMO } from "./painel";

const HOST = "maturarte.substack.com";
const l = (id: string, ordem: number, visivel = true): Leitura => ({ id, titulo: `Texto ${id}`, link: `https://${HOST}/p/${id}`, capa: null, data: null, visivel, ordem });
const ids = (lista: Leitura[]) => lista.map((x) => x.id);

describe("formulário do painel", () => {
  const campos = { link: `https://${HOST}/p/um-texto`, titulo: "  Um   texto  ", capa: "", data: "2026-12-21", visivel: "sim" };

  it("aceita o texto e limpa os espaços do título", () => {
    expect(lerTextoDoPainel(campos, HOST)).toEqual({
      ok: true,
      dados: { link: `https://${HOST}/p/um-texto`, titulo: "Um texto", capa: null, data: "2026-12-21", visivel: true },
    });
  });

  it("sem a caixa marcada, o texto fica oculto", () => {
    const lido = lerTextoDoPainel({ ...campos, visivel: undefined }, HOST);
    expect(lido.ok && lido.dados.visivel).toBe(false);
  });

  it("aponta cada campo com problema", () => {
    const lido = lerTextoDoPainel({ link: "https://outro.site/p/x", titulo: "x".repeat(TITULO_MAXIMO + 1), capa: "https://rastreador.example/x.png", data: "2026-02-30" }, HOST);
    expect(lido.ok).toBe(false);
    if (!lido.ok) expect(Object.keys(lido.erros).sort()).toEqual(["capa", "data", "link", "titulo"]);
  });

  it("pede link e título", () => {
    const lido = lerTextoDoPainel({}, HOST);
    expect(!lido.ok && lido.erros).toEqual({ link: expect.any(String), titulo: expect.any(String) });
  });
});

describe("Substack e capas", () => {
  it("sem endereço configurado, aceita qualquer publicação do substack.com", () => {
    expect(linkDoSubstackDaMaturarte("https://qualquer.substack.com/p/um", null)).toBe(true);
    expect(linkDoSubstackDaMaturarte("https://substack.com.golpe.com/p/um", null)).toBe(false);
    expect(linkDoSubstackDaMaturarte("https://qualquer.substack.com/sobre", null)).toBe(false);
  });

  it("aceita a capa enviada pelo painel e nada parecido", () => {
    expect(capaAceita(`/capas/${"a1".repeat(16)}`)).toBe(true);
    expect(capaAceita("/capas/../segredo")).toBe(false);
    expect(capaAceita("//rastreador.example/capas/x")).toBe(false);
  });

  it("reconhece a imagem pelos bytes", () => {
    expect(tipoDaImagem(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe("image/jpeg");
    expect(tipoDaImagem(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe("image/png");
    expect(tipoDaImagem(new TextEncoder().encode("RIFF1234WEBPVP8 "))).toBe("image/webp");
    expect(tipoDaImagem(new TextEncoder().encode("<svg onload=alert(1)>"))).toBeNull();
  });

  it("recusa imagem vazia, grande demais ou de outro tipo", () => {
    expect(conferirImagem(new Uint8Array()).ok).toBe(false);
    const grande = new Uint8Array(2 * 1024 * 1024 + 1);
    grande.set([0xff, 0xd8, 0xff]);
    expect(conferirImagem(grande).ok).toBe(false);
    expect(conferirImagem(new TextEncoder().encode("GIF89a")).ok).toBe(false);
  });
});

describe("lista do painel", () => {
  const dados = { titulo: "Novo", link: `https://${HOST}/p/novo`, capa: null, data: null, visivel: true };

  it("texto novo entra no topo e a ordem é refeita", () => {
    const lista = adicionarTexto([l("a", 1), l("b", 2)], "n", dados);
    expect(lista.map((x) => [x.id, x.ordem])).toEqual([
      ["n", 1],
      ["a", 2],
      ["b", 3],
    ]);
  });

  it("não aceita o mesmo link duas vezes nem passar do limite", () => {
    expect(() => adicionarTexto([l("a", 1)], "n", { ...dados, link: `https://${HOST}/p/a` })).toThrow(/já está/);
    const cheia = Array.from({ length: TEXTOS_NO_MAXIMO }, (_, i) => l(`t${i}`, i + 1));
    expect(() => adicionarTexto(cheia, "n", dados)).toThrow(/até/);
  });

  it("edita só o texto escolhido, sem roubar o link de outro", () => {
    const lista = atualizarTexto([l("a", 1), l("b", 2)], "b", { ...dados, titulo: "Outro título" });
    expect(lista[1]).toMatchObject({ id: "b", titulo: "Outro título", ordem: 2 });
    expect(() => atualizarTexto([l("a", 1), l("b", 2)], "b", { ...dados, link: `https://${HOST}/p/a` })).toThrow(/outro texto/);
    expect(() => atualizarTexto([l("a", 1)], "sumiu", dados)).toThrow(/não está/);
  });

  it("sobe e desce sem sair da lista", () => {
    const lista = [l("a", 1), l("b", 2), l("c", 3)];
    expect(ids(moverTexto(lista, "c", -1))).toEqual(["a", "c", "b"]);
    expect(ids(moverTexto(lista, "a", 1))).toEqual(["b", "a", "c"]);
    expect(ids(moverTexto(lista, "a", -1))).toEqual(["a", "b", "c"]);
    expect(ids(moverTexto(lista, "c", 1))).toEqual(["a", "b", "c"]);
  });

  it("oculta, mostra e exclui", () => {
    expect(alternarTexto([l("a", 1)], "a")[0]?.visivel).toBe(false);
    expect(ids(removerTexto([l("a", 1), l("b", 2)], "a"))).toEqual(["b"]);
    expect(removerTexto([l("a", 1), l("b", 2)], "a")[0]?.ordem).toBe(1);
  });

  it("os 3 primeiros visíveis vão para a Início", () => {
    const lugares = lugarNoSite([l("a", 1), l("b", 2, false), l("c", 3), l("d", 4), l("e", 5)]);
    expect([...lugares.entries()]).toEqual([
      ["a", "inicio"],
      ["b", "oculto"],
      ["c", "inicio"],
      ["d", "inicio"],
      ["e", "textos"],
    ]);
  });
});
