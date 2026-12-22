import { describe, expect, it } from "vitest";
import { lerContato, VAZIO_NO_ENVIO } from "./contato";
import { emailValido } from "./email";
import { mensagemDaFrase, montarFrase, preposicao } from "./frase";
import { faixaDaIdade, idadeNoIntervalo } from "./idade";
import { capaAceita, linkDoSubstackDaMaturarte, visiveisEmOrdem, type Leitura } from "./leitura";
import { formatarCnpj } from "./cnpj";
import { esquemaInscricao } from "./newsletter";
import { ehPerfil, PERFIL_POR_EXTENSO, PERFIS, perfilDoEnvio } from "./perfil";
import { digitosDoTelefone, formatarTelefone, telefoneInternacional, telefoneValido } from "./telefone";
import { linkDoWhatsApp, numeroDeWhatsAppValido } from "./whatsapp";

describe("idade", () => {
  it.each([
    [18, "Menos de 50"],
    [49, "Menos de 50"],
    [50, "50 a 59"],
    [59, "50 a 59"],
    [60, "60 a 69"],
    [69, "60 a 69"],
    [70, "70 ou mais"],
    [100, "70 ou mais"],
  ])("%i anos ficam em %s", (anos, faixa) => {
    expect(faixaDaIdade(anos)).toBe(faixa);
  });

  it("recusa o que não é número", () => {
    expect(() => faixaDaIdade(Number.NaN)).toThrow(RangeError);
  });

  it("prende a idade entre 18 e 100", () => {
    expect(idadeNoIntervalo(3)).toBe(18);
    expect(idadeNoIntervalo(140)).toBe(100);
    expect(idadeNoIntervalo(63.4)).toBe(63);
  });
});

describe("telefone", () => {
  it.each(["(11) 91234-5678", "11912345678", "+55 11 91234-5678", "5511912345678", "(21) 3456-7890"])("aceita %s", (n) => {
    expect(telefoneValido(n)).toBe(true);
  });

  it.each(["", "1234", "(10) 91234-5678", "(01) 91234-5678", "(11) 81234-5678", "(11) 1234-5678", "119123456789"])("recusa %s", (n) => {
    expect(telefoneValido(n)).toBe(false);
  });

  it("formata e devolve os dígitos", () => {
    expect(formatarTelefone("11912345678")).toBe("(11) 91234-5678");
    expect(formatarTelefone("+55 (21) 3456-7890")).toBe("(21) 3456-7890");
    expect(formatarTelefone("123")).toBeNull();
    expect(digitosDoTelefone("+55 (11) 91234-5678")).toBe("11912345678");
    expect(telefoneInternacional("(11) 91234-5678")).toBe("5511912345678");
  });
});

describe("e-mail", () => {
  it("aceita endereços comuns e recusa os incompletos", () => {
    expect(emailValido("nome@email.com")).toBe(true);
    expect(emailValido("  nome.sobrenome@empresa.com.br ")).toBe(true);
    expect(emailValido("nome@email")).toBe(false);
    expect(emailValido("nome email@x.com")).toBe(false);
    expect(emailValido(`${"a".repeat(250)}@x.com`)).toBe(false);
  });
});

describe("perfil", () => {
  it("reconhece só as quatro frases", () => {
    expect(ehPerfil("artista")).toBe(true);
    expect(ehPerfil("admin")).toBe(false);
    expect(ehPerfil(undefined)).toBe(false);
  });

  it("lê o perfil pelo código ou por extenso", () => {
    for (const p of PERFIS) expect(perfilDoEnvio(PERFIL_POR_EXTENSO[p])).toBe(p);
    expect(perfilDoEnvio("parceiro")).toBe("parceiro");
    expect(perfilDoEnvio("Eu sou o admin")).toBeUndefined();
  });
});

describe("CNPJ", () => {
  it("formata um CNPJ válido, com ou sem pontuação", () => {
    expect(formatarCnpj("11222333000181")).toBe("11.222.333/0001-81");
    expect(formatarCnpj(" 11.222.333/0001-81 ")).toBe("11.222.333/0001-81");
  });

  it("vazio, repetido ou com dígito errado não aparece", () => {
    expect(formatarCnpj(undefined)).toBeNull();
    expect(formatarCnpj("")).toBeNull();
    expect(formatarCnpj("11111111111111")).toBeNull();
    expect(formatarCnpj("11222333000182")).toBeNull();
    expect(formatarCnpj("1122233300018")).toBeNull();
  });
});

describe("contato", () => {
  const base = {
    perfil: "artista",
    nome: "Maria da Silva",
    email: "maria@email.com",
    fone: "(11) 91234-5678",
    politica: "sim",
  };

  it("lê um envio completo e descarta campos vazios", () => {
    const lido = lerContato({ ...base, cidade: "", idade: "60 a 69", ja: "sim", quer: "", mensagem: "  Olá  ", avisos: "sim" });
    expect(lido).toEqual({
      ok: true,
      contato: expect.objectContaining({ cidade: undefined, idade: "60 a 69", ja: "sim", quer: undefined, mensagem: "Olá", avisos: true, politica: true }),
    });
  });

  it("sem a caixa de avisos, avisos fica falso", () => {
    const lido = lerContato(base);
    expect(lido.ok && lido.contato.avisos).toBe(false);
  });

  it("exige o aceite da política", () => {
    expect(lerContato({ ...base, politica: "" })).toEqual({ ok: false, campos: ["politica"] });
  });

  it("aponta os campos com problema", () => {
    const lido = lerContato({ perfil: "x", nome: " ", email: "a@b", fone: "1", politica: "sim" });
    expect(lido.ok).toBe(false);
    expect(!lido.ok && lido.campos.toSorted()).toEqual(["email", "fone", "nome", "perfil"]);
  });

  it("descarta o que não vale para o perfil", () => {
    const parceiro = lerContato({ ...base, perfil: "parceiro", empresa: "Acme", ja: "sim" });
    expect(parceiro.ok && parceiro.contato.empresa).toBe("Acme");
    expect(parceiro.ok && parceiro.contato.ja).toBeUndefined();
    const artista = lerContato({ ...base, empresa: "Acme" });
    expect(artista.ok && artista.contato.empresa).toBeUndefined();
  });

  it("lê o envio como a equipe vê no e-mail: por extenso, com acento e travessão no vazio", () => {
    const lido = lerContato({
      perfil: "Artista ou escritor(a)",
      nome: "Maria da Silva",
      email: "maria@email.com",
      fone: "(11) 91234-5678",
      cidade: VAZIO_NO_ENVIO,
      idade: VAZIO_NO_ENVIO,
      empresa: VAZIO_NO_ENVIO,
      cargo: VAZIO_NO_ENVIO,
      ja: "Não",
      quer: "Sim",
      mensagem: VAZIO_NO_ENVIO,
      avisos: "Sim",
      politica: "Sim",
    });
    expect(lido).toEqual({
      ok: true,
      contato: expect.objectContaining({ perfil: "artista", cidade: undefined, idade: undefined, ja: "nao", quer: "sim", mensagem: undefined, avisos: true, politica: true }),
    });
    const semAvisos = lerContato({ ...base, avisos: "Não" });
    expect(semAvisos.ok && semAvisos.contato.avisos).toBe(false);
  });

  it("recusa faixa de idade inventada e textos longos demais", () => {
    expect(lerContato({ ...base, idade: "12" }).ok).toBe(false);
    expect(lerContato({ ...base, mensagem: "a".repeat(1501) }).ok).toBe(false);
  });
});

describe("newsletter", () => {
  it("exige nome, e-mail e aceite", () => {
    expect(esquemaInscricao.safeParse({ nome: "Ana", email: "ana@email.com", aceite: true }).success).toBe(true);
    expect(esquemaInscricao.safeParse({ nome: "Ana", email: "ana@email.com", aceite: false }).success).toBe(false);
    expect(esquemaInscricao.safeParse({ nome: "", email: "ana@email.com", aceite: true }).success).toBe(false);
  });
});

describe("frase da conversa", () => {
  it("acerta a preposição", () => {
    expect(preposicao("quero começar", "pintura")).toBe("na");
    expect(preposicao("quero começar", "desenho")).toBe("no");
    expect(preposicao("quero voltar", "escrita")).toBe("à");
    expect(preposicao("quero voltar", "desenho")).toBe("ao");
    expect(preposicao("já tenho uma trajetória", "gravura")).toBe("na");
  });

  it("vira mensagem", () => {
    expect(mensagemDaFrase(montarFrase("quero voltar", "desenho"))).toBe("Olá, Maturarte! Eu quero voltar ao desenho e gostaria de conversar.");
  });
});

describe("WhatsApp", () => {
  it("monta o link com a mensagem codificada", () => {
    expect(linkDoWhatsApp("5511912345678", "Olá! Tudo bem?")).toBe("https://wa.me/5511912345678?text=Ol%C3%A1!%20Tudo%20bem%3F");
  });

  it("recusa número fora do formato", () => {
    expect(numeroDeWhatsAppValido("11912345678")).toBe(false);
    expect(numeroDeWhatsAppValido(undefined)).toBe(false);
    expect(() => linkDoWhatsApp("123", "oi")).toThrow();
  });
});

describe("leituras", () => {
  it("aceita só links do Substack da Maturarte", () => {
    const host = "maturarte.substack.com";
    expect(linkDoSubstackDaMaturarte("https://maturarte.substack.com/p/um-texto", host)).toBe(true);
    expect(linkDoSubstackDaMaturarte("http://maturarte.substack.com/p/um-texto", host)).toBe(false);
    expect(linkDoSubstackDaMaturarte("https://outra.substack.com/p/um-texto", host)).toBe(false);
    expect(linkDoSubstackDaMaturarte("https://maturarte.substack.com.golpe.com/p/x", host)).toBe(false);
    expect(linkDoSubstackDaMaturarte("https://user:senha@maturarte.substack.com/p/x", host)).toBe(false);
    expect(linkDoSubstackDaMaturarte("javascript:alert(1)", host)).toBe(false);
  });

  it("aceita capas só dos servidores do Substack", () => {
    expect(capaAceita("https://substackcdn.com/image/fetch/x.jpg")).toBe(true);
    expect(capaAceita("https://substack-post-media.s3.amazonaws.com/public/images/x.png")).toBe(true);
    expect(capaAceita("https://exemplo.com/x.jpg")).toBe(false);
    expect(capaAceita("https://substackcdn.com:8443/x.jpg")).toBe(false);
  });

  it("mostra só as visíveis, na ordem da equipe", () => {
    const l = (id: string, ordem: number, visivel = true): Leitura => ({ id, titulo: id, link: "https://x.substack.com/p/" + id, capa: null, data: null, visivel, ordem });
    expect(visiveisEmOrdem([l("c", 3), l("a", 1), l("b", 2, false)]).map((x) => x.id)).toEqual(["a", "c"]);
  });
});
