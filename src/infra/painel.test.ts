import { describe, expect, it } from "vitest";
import { lerAmbienteDoPainel } from "./ambiente";
import { conferenciaArgon2, gerarHashDaSenha } from "./senha";
import { abrirSessao, DURACAO_DA_SESSAO_MS, novoSegredo, selarSessao } from "./sessao";
import { decodificar, fonteDoSubstack, lerPaginaDoSubstack } from "./substack";

describe("senha do painel", () => {
  it("o hash confere só com a mesma senha", async () => {
    const hash = await gerarHashDaSenha("uma frase bem longa");
    expect(hash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(await conferenciaArgon2(hash).conferir("uma frase bem longa")).toBe(true);
    expect(await conferenciaArgon2(hash).conferir("uma frase bem longA")).toBe(false);
    expect(await conferenciaArgon2(hash).conferir("")).toBe(false);
  });

  it("hash quebrado nunca deixa entrar", async () => {
    const registro = console.error;
    console.error = () => {};
    expect(await conferenciaArgon2("$argon2id$quebrado").conferir("qualquer")).toBe(false);
    console.error = registro;
  });
});

describe("ambiente do painel", () => {
  const HASH = "$argon2id$v=19$m=19456,t=2,p=1$ImEx8eJxGnoXkoWL5+eOUg$Zz4Fm6fZkP7dgICVef2b4ztfxgXp7fxoaZi2DCe934g";

  it("sem hash, o painel pede a configuração", () => {
    expect(lerAmbienteDoPainel({})).toEqual({ situacao: "sem-senha" });
    expect(lerAmbienteDoPainel({ ADMIN_PASSWORD_HASH: "  " })).toEqual({ situacao: "sem-senha" });
  });

  it("aponta o que falta sem mostrar valores", () => {
    expect(lerAmbienteDoPainel({ ADMIN_PASSWORD_HASH: "senha-em-texto" })).toMatchObject({ situacao: "incompleto", falta: expect.stringMatching(/ADMIN_PASSWORD_HASH/) });
    expect(lerAmbienteDoPainel({ ADMIN_PASSWORD_HASH: HASH, SESSION_SECRET: "curta" })).toMatchObject({ situacao: "incompleto", falta: expect.stringMatching(/SESSION_SECRET/) });
  });

  it("aceita o $ escapado do .env.local", () => {
    const escapado = HASH.replaceAll("$", "\\$");
    expect(lerAmbienteDoPainel({ ADMIN_PASSWORD_HASH: escapado, SESSION_SECRET: "s".repeat(32) })).toEqual({ situacao: "pronto", hashDaSenha: HASH, segredo: "s".repeat(32) });
  });
});

describe("sessão do painel", () => {
  const segredo = novoSegredo();
  const agora = 1_800_000_000_000;

  it("abre o próprio selo dentro do prazo", () => {
    const selo = selarSessao({ vence: agora + 1000 }, segredo, "hash-1");
    expect(abrirSessao(selo, segredo, "hash-1", agora)).toEqual({ vence: agora + 1000 });
  });

  it("vence, não abre com outra chave e cai quando a senha muda", () => {
    const selo = selarSessao({ vence: agora + 1000 }, segredo, "hash-1");
    expect(abrirSessao(selo, segredo, "hash-1", agora + 1001)).toBeNull();
    expect(abrirSessao(selo, novoSegredo(), "hash-1", agora)).toBeNull();
    expect(abrirSessao(selo, segredo, "hash-2", agora)).toBeNull();
  });

  it("recusa selo alterado, vazio ou com prazo longo demais", () => {
    const selo = selarSessao({ vence: agora + 1000 }, segredo, "hash-1");
    const alterado = selo.slice(0, -2) + (selo.endsWith("A") ? "BB" : "AA");
    expect(abrirSessao(alterado, segredo, "hash-1", agora)).toBeNull();
    expect(abrirSessao(undefined, segredo, "hash-1", agora)).toBeNull();
    expect(abrirSessao("x".repeat(600), segredo, "hash-1", agora)).toBeNull();
    const longo = selarSessao({ vence: agora + DURACAO_DA_SESSAO_MS + 60_000 }, segredo, "hash-1");
    expect(abrirSessao(longo, segredo, "hash-1", agora)).toBeNull();
  });
});

describe("página do Substack", () => {
  const PAGINA = `<!doctype html><html><head>
    <meta content="O ateli&#234; cabe na mesa &amp; na cozinha" property="og:title">
    <meta property="og:image" content="https://substackcdn.com/image/fetch/w_1200/capa.jpg" />
    <meta property="article:published_time" content="2026-12-20T14:03:00.000Z">
    </head><body></body></html>`;

  it("lê título, capa e data das etiquetas de compartilhamento", () => {
    expect(lerPaginaDoSubstack(PAGINA)).toEqual({ titulo: "O ateliê cabe na mesa & na cozinha", capa: "https://substackcdn.com/image/fetch/w_1200/capa.jpg", data: "2026-12-20" });
  });

  it("capa de outro endereço fica de fora", () => {
    expect(lerPaginaDoSubstack(`<meta property="og:image" content="https://rastreador.example/x.png">`).capa).toBeNull();
  });

  it("decodifica entidades sem inventar caracteres", () => {
    expect(decodificar("&quot;Oi&quot; &#x1F600; &naoexiste; &#0;")).toBe('"Oi" 😀 &naoexiste; &#0;');
  });

  it("não segue redirecionamento e recusa o que não é página", async () => {
    const pedidos: RequestInit[] = [];
    const buscar = (async (_url: string, init: RequestInit) => {
      pedidos.push(init);
      return new Response("{}", { headers: { "content-type": "application/json" } });
    }) as unknown as typeof fetch;
    await expect(fonteDoSubstack(buscar).buscar("https://maturarte.substack.com/p/um")).rejects.toThrow(/não é uma página/);
    expect(pedidos[0]?.redirect).toBe("manual");
  });

  it("lê a página por partes e para no limite", async () => {
    const enorme = PAGINA + "x".repeat(2 * 1024 * 1024);
    const buscar = (async () => new Response(enorme, { headers: { "content-type": "text/html; charset=utf-8" } })) as unknown as typeof fetch;
    expect((await fonteDoSubstack(buscar).buscar("https://maturarte.substack.com/p/um")).titulo).toMatch(/ateliê/);
  });
});
