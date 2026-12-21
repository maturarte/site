import { lerContato } from "../dominio/contato";
import { telefoneInternacional } from "../dominio/telefone";
import type { ContadorDiario, ListaDeContatos, Relogio } from "./portas";

export type DependenciasDoContato = {
  lista: ListaDeContatos;
  contador: ContadorDiario;
  relogio: Relogio;
  limiteDiario: number;
};

export type ResultadoDoContato =
  | { situacao: "invalido"; campos: string[] }
  | { situacao: "sem-aceite" }
  | { situacao: "limite-do-dia" }
  | { situacao: "pendente" | "ja-na-lista" };

/**
 * Chega um contato pelo formulário (a equipe já recebeu por e-mail).
 * Só vai para a lista de e-mails quem marcou a caixa de avisos, e sempre com confirmação dupla.
 */
export async function registrarContato(deps: DependenciasDoContato, dados: Record<string, unknown>): Promise<ResultadoDoContato> {
  const lido = lerContato(dados);
  if (!lido.ok) return { situacao: "invalido", campos: lido.campos };

  const { contato } = lido;
  if (!contato.avisos) return { situacao: "sem-aceite" };

  const vezes = await deps.contador.somar("lista", deps.relogio.hoje());
  if (vezes > deps.limiteDiario) return { situacao: "limite-do-dia" };

  const situacao = await deps.lista.inscrever({
    email: contato.email,
    nome: contato.nome,
    origem: "contato",
    perfil: contato.perfil,
    whatsapp: telefoneInternacional(contato.fone),
    cidade: contato.cidade,
    faixa: contato.idade,
  });
  return { situacao };
}
