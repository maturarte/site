import { z } from "zod";
import { emailValido, EMAIL_MAXIMO } from "./email";
import { FAIXAS } from "./idade";
import { falaDeProjeto, falaPorOrganizacao, PERFIS } from "./perfil";
import { telefoneValido } from "./telefone";

export const LIMITES = {
  nome: 120,
  empresa: 120,
  cargo: 120,
  cidade: 120,
  mensagem: 1500,
} as const;

const vazioViraNada = (valor: unknown) => (typeof valor === "string" && valor.trim() === "" ? undefined : valor);
const opcional = (maximo: number) => z.preprocess(vazioViraNada, z.string().trim().max(maximo).optional());
const simOuNao = z.preprocess(vazioViraNada, z.enum(["sim", "nao"]).optional());
/** Caixa marcada chega como "sim" (nosso envio) ou "on" (padrão do navegador). */
const caixa = z.preprocess((valor) => valor === "sim" || valor === "on" || valor === "true" || valor === true, z.boolean());

export const esquemaContato = z
  .object({
    perfil: z.enum(PERFIS),
    nome: z.string().trim().min(1).max(LIMITES.nome),
    email: z.string().trim().max(EMAIL_MAXIMO).refine(emailValido),
    fone: z.string().trim().max(40).refine(telefoneValido),
    empresa: opcional(LIMITES.empresa),
    cargo: opcional(LIMITES.cargo),
    cidade: opcional(LIMITES.cidade),
    idade: z.preprocess(vazioViraNada, z.enum(FAIXAS).optional()),
    ja: simOuNao,
    quer: simOuNao,
    mensagem: opcional(LIMITES.mensagem),
    avisos: caixa,
    politica: caixa.refine((aceitou) => aceitou),
  })
  // O que não vale para o perfil escolhido é descartado, mesmo que alguém envie.
  .transform((c) => ({
    ...c,
    empresa: falaPorOrganizacao(c.perfil) ? c.empresa : undefined,
    cargo: falaPorOrganizacao(c.perfil) ? c.cargo : undefined,
    ja: falaDeProjeto(c.perfil) ? c.ja : undefined,
    quer: falaDeProjeto(c.perfil) ? c.quer : undefined,
  }));

export type Contato = z.output<typeof esquemaContato>;

export type LeituraDoContato = { ok: true; contato: Contato } | { ok: false; campos: string[] };

/** Lê um envio do formulário (todos os valores chegam como texto). */
export function lerContato(dados: Record<string, unknown>): LeituraDoContato {
  const resultado = esquemaContato.safeParse(dados);
  if (resultado.success) return { ok: true, contato: resultado.data };
  const campos = [...new Set(resultado.error.issues.map((problema) => String(problema.path[0] ?? "")))];
  return { ok: false, campos };
}
