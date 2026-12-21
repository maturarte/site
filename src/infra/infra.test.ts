import { describe, expect, it, vi } from "vitest";
import { lerAmbiente } from "./ambiente";
import { nomeDaLoja } from "./contexto";
import { criarListaMailchimp, etiquetasDe, hashDoEmail } from "./mailchimp";

const CHAVE = `${"a".repeat(32)}-us21`;

function respostas(...lista: { status: number; corpo?: unknown }[]) {
  const pedidos: { url: string; metodo: string; corpo: unknown; auth: string | null }[] = [];
  const buscar = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    pedidos.push({ url: String(url), metodo: init?.method ?? "GET", corpo: init?.body ? JSON.parse(String(init.body)) : undefined, auth: new Headers(init?.headers).get("authorization") });
    const r = lista.shift() ?? { status: 204 };
    return new Response(r.corpo === undefined ? null : JSON.stringify(r.corpo), { status: r.status });
  });
  return { buscar: buscar as unknown as typeof fetch, pedidos };
}

describe("Mailchimp", () => {
  const pessoa = { email: " Ana@Email.com ", nome: "Ana", origem: "contato" as const, perfil: "artista" as const, whatsapp: "5511912345678", faixa: "60 a 69" as const };

  it("inscreve direto, no centro de dados da chave", async () => {
    const { buscar, pedidos } = respostas({ status: 200, corpo: { status: "subscribed" } });
    const lista = criarListaMailchimp({ chave: CHAVE, lista: "abc123", buscar });
    expect(await lista.inscrever(pessoa)).toBe("ja-na-lista");
    expect(pedidos[0]).toMatchObject({
      url: `https://us21.api.mailchimp.com/3.0/lists/abc123/members/${hashDoEmail("ana@email.com")}`,
      metodo: "PUT",
      corpo: { email_address: "Ana@Email.com", status_if_new: "subscribed", merge_fields: { FNAME: "Ana", WHATS: "5511912345678" } },
    });
    expect(pedidos[0]?.auth).toBe(`Basic ${Buffer.from(`maturarte:${CHAVE}`).toString("base64")}`);
    expect(pedidos[1]).toMatchObject({ metodo: "POST", corpo: { tags: [{ name: "origem-contato" }, { name: "perfil-artista" }, { name: "idade-60-a-69" }] } });
  });

  it("quem ficou pendente na época da confirmação entra na lista", async () => {
    const { buscar, pedidos } = respostas({ status: 200, corpo: { status: "pending" } }, { status: 200, corpo: {} });
    expect(await criarListaMailchimp({ chave: CHAVE, lista: "abc123", buscar }).inscrever(pessoa)).toBe("inscrita");
    expect(pedidos[1]).toMatchObject({ metodo: "PATCH", corpo: { status: "subscribed" } });
  });

  it("se o Mailchimp não aceitar a troca, a pessoa segue pendente, sem erro", async () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { buscar } = respostas({ status: 200, corpo: { status: "pending" } }, { status: 400, corpo: {} });
    expect(await criarListaMailchimp({ chave: CHAVE, lista: "abc123", buscar }).inscrever(pessoa)).toBe("pendente");
    expect(aviso).toHaveBeenCalledWith(expect.stringContaining("400"));
    aviso.mockRestore();
  });

  it("quem já está inscrito continua como está", async () => {
    const { buscar } = respostas({ status: 200, corpo: { status: "subscribed" } });
    expect(await criarListaMailchimp({ chave: CHAVE, lista: "abc123", buscar }).inscrever(pessoa)).toBe("ja-na-lista");
  });

  it("quem saiu e pediu de novo recebe outra confirmação", async () => {
    const { buscar, pedidos } = respostas({ status: 200, corpo: { status: "unsubscribed" } }, { status: 200, corpo: {} });
    expect(await criarListaMailchimp({ chave: CHAVE, lista: "abc123", buscar }).inscrever(pessoa)).toBe("pendente");
    expect(pedidos[1]).toMatchObject({ metodo: "PATCH", corpo: { status: "pending" } });
  });

  it("sem os campos extras na audiência, guarda ao menos o nome", async () => {
    const { buscar, pedidos } = respostas({ status: 400, corpo: { title: "Invalid Resource" } }, { status: 200, corpo: { status: "subscribed" } });
    expect(await criarListaMailchimp({ chave: CHAVE, lista: "abc123", buscar }).inscrever(pessoa)).toBe("ja-na-lista");
    expect(pedidos[1]?.corpo).toMatchObject({ merge_fields: { FNAME: "Ana" } });
    expect((pedidos[1]?.corpo as { merge_fields: object }).merge_fields).not.toHaveProperty("WHATS");
  });

  it("erro do serviço vira exceção, sem o e-mail na mensagem", async () => {
    const { buscar } = respostas({ status: 401, corpo: { title: "API Key Invalid" } });
    await expect(criarListaMailchimp({ chave: CHAVE, lista: "abc123", buscar }).inscrever(pessoa)).rejects.toThrow(/401: API Key Invalid/);
    await expect(criarListaMailchimp({ chave: CHAVE, lista: "abc123", buscar: respostas({ status: 500 }).buscar }).inscrever(pessoa)).rejects.not.toThrow(/ana@/i);
  });

  it("recusa chave sem centro de dados", () => {
    expect(() => criarListaMailchimp({ chave: "semcentro", lista: "abc123" })).toThrow();
  });

  it("etiquetas sem acento", () => {
    expect(etiquetasDe({ email: "a@b.co", nome: "A", origem: "newsletter", faixa: "Prefiro não dizer" })).toEqual(["origem-newsletter", "idade-prefiro-nao-dizer"]);
  });
});

describe("ambiente", () => {
  it("liga o Mailchimp só com chave e lista válidas", () => {
    expect(lerAmbiente({ MAILCHIMP_API_KEY: CHAVE, MAILCHIMP_LIST_ID: "abc123" })).toEqual({ mailchimp: { chave: CHAVE, lista: "abc123" }, limiteDiario: 40 });
    expect(lerAmbiente({ MAILCHIMP_API_KEY: "", MAILCHIMP_LIST_ID: "" })).toEqual({ mailchimp: null, limiteDiario: 40 });
  });

  it("valor mal formado desliga, sem mostrar o valor", () => {
    const erro = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(lerAmbiente({ MAILCHIMP_API_KEY: "segredo-errado", MAILCHIMP_LIST_ID: "abc123" })).toEqual({ mailchimp: null, limiteDiario: 0 });
    expect(erro.mock.calls.flat().join(" ")).not.toContain("segredo-errado");
  });
});

describe("lojas", () => {
  it("cada contexto tem a sua", () => {
    expect(nomeDaLoja("leituras", "production")).toBe("leituras-production");
    expect(nomeDaLoja("leituras", "deploy-preview")).toBe("leituras-deploy-preview");
  });
});
