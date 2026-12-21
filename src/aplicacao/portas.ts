import type { Faixa } from "../dominio/idade";
import type { Leitura } from "../dominio/leitura";
import type { Perfil } from "../dominio/perfil";

/** Uma pessoa que pediu para receber e-mails, marcando a caixa de autorização. */
export type PessoaNaLista = {
  email: string;
  nome: string;
  origem: "contato" | "newsletter";
  perfil?: Perfil;
  whatsapp?: string;
  cidade?: string;
  faixa?: Faixa;
};

/**
 * "inscrita": está na lista (nova ou que já estava; o Mailchimp responde igual nos dois casos).
 * "pendente": tinha saído da lista e precisa confirmar pelo e-mail para voltar.
 */
export type SituacaoNaLista = "inscrita" | "pendente";

export interface ListaDeContatos {
  inscrever(pessoa: PessoaNaLista): Promise<SituacaoNaLista>;
}

/** Conta quantas vezes algo aconteceu num dia e devolve o total já com esta vez. */
export interface ContadorDiario {
  somar(chave: string, dia: string): Promise<number>;
}

export interface RepositorioDeLeituras {
  todas(): Promise<Leitura[]>;
}

export interface Relogio {
  /** Dia de hoje em São Paulo, no formato AAAA-MM-DD. */
  hoje(): string;
}
