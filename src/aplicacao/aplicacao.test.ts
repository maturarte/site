import { describe, expect, it, vi } from "vitest";
import { inscreverNaNewsletter } from "./inscrever-na-newsletter";
import { listarLeituras } from "./listar-leituras";
import type { ContadorDiario, ListaDeContatos, PessoaNaLista } from "./portas";
import { registrarContato } from "./registrar-contato";

function montar(limiteDiario = 5) {
  const inscritos: PessoaNaLista[] = [];
  const lista: ListaDeContatos = {
    inscrever: vi.fn(async (p: PessoaNaLista) => {
      inscritos.push(p);
      return "inscrita" as const;
    }),
  };
  const contagem = new Map<string, number>();
  const contador: ContadorDiario = {
    somar: async (chave, dia) => {
      const total = (contagem.get(`${chave}:${dia}`) ?? 0) + 1;
      contagem.set(`${chave}:${dia}`, total);
      return total;
    },
  };
  return { deps: { lista, contador, relogio: { hoje: () => "2027-01-15" }, limiteDiario }, inscritos, lista };
}

const contato = {
  perfil: "parceiro",
  nome: "Joana Prado",
  email: "joana@empresa.com.br",
  fone: "(11) 3456-7890",
  empresa: "Empresa",
  cidade: "São Paulo, SP",
  idade: "50 a 59",
  politica: "sim",
};

describe("registrar contato", () => {
  it("quem não marcou a caixa de avisos não vai para a lista", async () => {
    const { deps, lista } = montar();
    expect(await registrarContato(deps, contato)).toEqual({ situacao: "sem-aceite" });
    expect(lista.inscrever).not.toHaveBeenCalled();
  });

  it("quem marcou vai, com os dados que a lista usa", async () => {
    const { deps, inscritos } = montar();
    expect(await registrarContato(deps, { ...contato, avisos: "sim" })).toEqual({ situacao: "inscrita" });
    expect(inscritos).toEqual([
      { email: "joana@empresa.com.br", nome: "Joana Prado", origem: "contato", perfil: "parceiro", whatsapp: "551134567890", cidade: "São Paulo, SP", faixa: "50 a 59" },
    ]);
  });

  it("envio inválido não chega à lista", async () => {
    const { deps, lista } = montar();
    const r = await registrarContato(deps, { ...contato, email: "x", avisos: "sim" });
    expect(r).toEqual({ situacao: "invalido", campos: ["email"] });
    expect(lista.inscrever).not.toHaveBeenCalled();
  });

  it("para no limite do dia", async () => {
    const { deps, lista } = montar(1);
    await registrarContato(deps, { ...contato, avisos: "sim" });
    expect(await registrarContato(deps, { ...contato, avisos: "sim" })).toEqual({ situacao: "limite-do-dia" });
    expect(lista.inscrever).toHaveBeenCalledTimes(1);
  });
});

describe("newsletter", () => {
  it("inscreve quem autorizou", async () => {
    const { deps, inscritos } = montar();
    expect(await inscreverNaNewsletter(deps, { nome: "Ana", email: "ana@email.com", aceite: true })).toEqual({ ok: true });
    expect(inscritos[0]).toEqual({ email: "ana@email.com", nome: "Ana", origem: "newsletter" });
  });

  it("recusa sem aceite e não gasta o limite", async () => {
    const { deps, lista } = montar(1);
    expect(await inscreverNaNewsletter(deps, { nome: "Ana", email: "ana@email.com", aceite: false })).toEqual({ ok: false, motivo: "invalido" });
    expect(await inscreverNaNewsletter(deps, { nome: "Ana", email: "ana@email.com", aceite: true })).toEqual({ ok: true });
    expect(lista.inscrever).toHaveBeenCalledTimes(1);
  });

  it("para no limite do dia", async () => {
    const { deps } = montar(0);
    expect(await inscreverNaNewsletter(deps, { nome: "Ana", email: "ana@email.com", aceite: true })).toEqual({ ok: false, motivo: "limite-do-dia" });
  });
});

describe("leituras", () => {
  it("devolve só as visíveis, em ordem", async () => {
    const l = (id: string, ordem: number, visivel: boolean) => ({ id, titulo: id, link: "https://m.substack.com/p/" + id, capa: null, data: null, visivel, ordem });
    const repositorio = { todas: async () => [l("b", 2, true), l("x", 0, false), l("a", 1, true)] };
    expect((await listarLeituras(repositorio)).map((x) => x.id)).toEqual(["a", "b"]);
  });
});
