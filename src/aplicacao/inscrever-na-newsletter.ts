import { esquemaInscricao } from "../dominio/newsletter";
import type { ContadorDiario, ListaDeContatos, Relogio } from "./portas";

export type DependenciasDaNewsletter = {
  lista: ListaDeContatos;
  contador: ContadorDiario;
  relogio: Relogio;
  limiteDiario: number;
};

export type ResultadoDaNewsletter = { ok: true } | { ok: false; motivo: "invalido" | "limite-do-dia" };

/**
 * Inscrição na newsletter. A resposta é a mesma para quem já estava na lista,
 * para que ninguém descubra pelo site se um e-mail está cadastrado.
 */
export async function inscreverNaNewsletter(deps: DependenciasDaNewsletter, entrada: unknown): Promise<ResultadoDaNewsletter> {
  const lido = esquemaInscricao.safeParse(entrada);
  if (!lido.success) return { ok: false, motivo: "invalido" };

  const vezes = await deps.contador.somar("lista", deps.relogio.hoje());
  if (vezes > deps.limiteDiario) return { ok: false, motivo: "limite-do-dia" };

  await deps.lista.inscrever({ email: lido.data.email, nome: lido.data.nome, origem: "newsletter" });
  return { ok: true };
}
