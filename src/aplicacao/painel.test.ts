import { describe, expect, it, vi } from "vitest";
import type { Leitura } from "../dominio/leitura";
import { entrarNoPainel, PAUSA_MS } from "./entrar-no-painel";
import { buscarNoSubstack, excluirTexto, salvarTexto } from "./gerir-textos";
import type { ArquivoDeLeituras, ConferenciaDeSenha, GuardaDeCapas, ImagemGuardada, RegistroDeFalhas, Tentativas } from "./portas";

function tentativasEmMemoria(): Tentativas {
  const registros = new Map<string, RegistroDeFalhas>();
  return { ler: async (c) => registros.get(c) ?? null, gravar: async (c, r) => void registros.set(c, r), limpar: async (c) => void registros.delete(c) };
}

function arquivoDeLeiturasEmMemoria(inicial: Leitura[] = []): ArquivoDeLeituras {
  let lista = inicial;
  return { todas: async () => lista, alterar: async (mudar) => (lista = mudar(lista)) };
}

function capasEmMemoria(): GuardaDeCapas {
  const capas = new Map<string, ImagemGuardada>();
  let n = 0;
  return {
    guardar: async (imagem) => {
      const id = String(++n).padStart(32, "0");
      capas.set(id, imagem);
      return id;
    },
    ler: async (id) => capas.get(id) ?? null,
    apagar: async (id) => void capas.delete(id),
  };
}

const senhaCerta: ConferenciaDeSenha = { conferir: async (s) => s === "a senha certa" };

describe("entrada no painel", () => {
  it("entra com a senha certa e esquece os erros anteriores", async () => {
    const tentativas = tentativasEmMemoria();
    const dep = { conferencia: senhaCerta, tentativas };
    expect(await entrarNoPainel({ senha: "errada", chave: "ip", agora: 0 }, dep)).toEqual({ resultado: "senha-errada", restam: 4 });
    expect(await entrarNoPainel({ senha: "a senha certa", chave: "ip", agora: 1000 }, dep)).toEqual({ resultado: "entrou" });
    expect(await tentativas.ler("ip")).toBeNull();
  });

  it("depois de 5 erros, pausa 15 minutos sem nem conferir a senha", async () => {
    const conferir = vi.fn(senhaCerta.conferir);
    const dep = { conferencia: { conferir }, tentativas: tentativasEmMemoria() };
    for (let i = 0; i < 4; i++) await entrarNoPainel({ senha: "errada", chave: "ip", agora: i }, dep);
    expect(await entrarNoPainel({ senha: "errada", chave: "ip", agora: 10 }, dep)).toEqual({ resultado: "pausa", minutos: 15 });
    conferir.mockClear();
    expect(await entrarNoPainel({ senha: "a senha certa", chave: "ip", agora: 60_000 }, dep)).toEqual({ resultado: "pausa", minutos: 14 });
    expect(conferir).not.toHaveBeenCalled();
  });

  it("a pausa vale por IP e acaba sozinha", async () => {
    const dep = { conferencia: senhaCerta, tentativas: tentativasEmMemoria() };
    for (let i = 0; i < 5; i++) await entrarNoPainel({ senha: "errada", chave: "ip", agora: 0 }, dep);
    expect((await entrarNoPainel({ senha: "a senha certa", chave: "outro-ip", agora: 1 }, dep)).resultado).toBe("entrou");
    expect((await entrarNoPainel({ senha: "a senha certa", chave: "ip", agora: PAUSA_MS + 1 }, dep)).resultado).toBe("entrou");
  });
});

const HOST = "maturarte.substack.com";
const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]);

function montar(inicial: Leitura[] = []) {
  let n = 0;
  return { arquivo: arquivoDeLeiturasEmMemoria(inicial), capas: capasEmMemoria(), hostDoSubstack: HOST, novoId: () => `id${++n}` };
}

const campos = (extra: Record<string, string> = {}) => ({ link: `https://${HOST}/p/um`, titulo: "Um texto", visivel: "sim", ...extra });

describe("textos do painel", () => {
  it("salva um texto novo e devolve os erros sem gravar nada", async () => {
    const dep = montar();
    expect(await salvarTexto({ campos: campos({ link: "https://outro.site/p/x" }) }, dep)).toMatchObject({ ok: false, erros: { link: expect.any(String) } });
    expect(await dep.arquivo.todas()).toEqual([]);
    const salvo = await salvarTexto({ campos: campos() }, dep);
    expect(salvo).toMatchObject({ ok: true, leitura: { id: "id1", titulo: "Um texto", ordem: 1 } });
  });

  it("guarda a capa enviada e apaga a antiga quando troca", async () => {
    const dep = montar();
    const primeiro = await salvarTexto({ campos: campos(), arquivo: JPEG }, dep);
    const capa1 = primeiro.ok ? primeiro.leitura.capa : null;
    expect(capa1).toMatch(/^\/capas\/[a-f0-9]{32}$/);
    const segundo = await salvarTexto({ id: "id1", campos: campos(), arquivo: JPEG }, dep);
    const capa2 = segundo.ok ? segundo.leitura.capa : null;
    expect(capa2).not.toBe(capa1);
    expect(await dep.capas.ler(capa1!.slice(7))).toBeNull();
    expect(await dep.capas.ler(capa2!.slice(7))).not.toBeNull();
  });

  it("recusa arquivo que não é imagem", async () => {
    const dep = montar();
    const r = await salvarTexto({ campos: campos(), arquivo: new TextEncoder().encode("<svg/>") }, dep);
    expect(r).toMatchObject({ ok: false, erros: { capa: expect.any(String) } });
  });

  it("se a gravação falha, a capa recém-enviada não fica perdida na guarda", async () => {
    const dep = montar([{ id: "a", titulo: "A", link: `https://${HOST}/p/um`, capa: null, data: null, visivel: true, ordem: 1 }]);
    const apagar = vi.spyOn(dep.capas, "apagar");
    const r = await salvarTexto({ campos: campos(), arquivo: JPEG }, dep);
    expect(r).toMatchObject({ ok: false, geral: expect.stringMatching(/já está/) });
    expect(apagar).toHaveBeenCalledOnce();
  });

  it("excluir leva junto a capa enviada", async () => {
    const dep = montar();
    const salvo = await salvarTexto({ campos: campos(), arquivo: JPEG }, dep);
    const capa = salvo.ok ? salvo.leitura.capa! : "";
    await excluirTexto("id1", dep);
    expect(await dep.arquivo.todas()).toEqual([]);
    expect(await dep.capas.ler(capa.slice(7))).toBeNull();
  });

  it("só busca no Substack da Maturarte", async () => {
    const fonte = { buscar: vi.fn(async () => ({ titulo: "T", capa: null, data: null })) };
    expect(await buscarNoSubstack("https://rastreador.example/p/x", { fonte, hostDoSubstack: HOST })).toMatchObject({ ok: false });
    expect(fonte.buscar).not.toHaveBeenCalled();
    expect(await buscarNoSubstack(` https://${HOST}/p/um `, { fonte, hostDoSubstack: HOST })).toEqual({ ok: true, dados: { titulo: "T", capa: null, data: null } });
  });

  it("busca que falha vira mensagem para a pessoa", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const fonte = { buscar: async () => Promise.reject(new Error("rede")) };
    expect(await buscarNoSubstack(`https://${HOST}/p/um`, { fonte, hostDoSubstack: HOST })).toMatchObject({ ok: false, erro: expect.stringMatching(/à mão/) });
  });
});
