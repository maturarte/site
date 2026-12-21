import type { Faixa } from "../dominio/idade";
import type { Leitura } from "../dominio/leitura";
import type { Perfil } from "../dominio/perfil";

/** Uma pessoa que pediu para receber e-mails. Sempre com confirmação dupla. */
export type PessoaNaLista = {
  email: string;
  nome: string;
  origem: "contato" | "newsletter";
  perfil?: Perfil;
  whatsapp?: string;
  cidade?: string;
  faixa?: Faixa;
};

/** "pendente": a lista mandou o e-mail de confirmação. "ja-na-lista": a pessoa já estava inscrita. */
export type SituacaoNaLista = "pendente" | "ja-na-lista";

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
