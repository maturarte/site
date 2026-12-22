import type { Faixa } from "../dominio/idade";
import type { TipoDeImagem } from "../dominio/imagem";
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

/** A lista que o painel edita. A mudança é aplicada sobre a versão mais nova, para duas abas não se atropelarem. */
export interface ArquivoDeLeituras extends RepositorioDeLeituras {
  alterar(mudar: (atual: Leitura[]) => Leitura[]): Promise<Leitura[]>;
}

export type ImagemGuardada = { bytes: Uint8Array; tipo: TipoDeImagem };

/** Capas enviadas pelo painel. O id é gerado aqui e vira o endereço /capas/<id>. */
export interface GuardaDeCapas {
  guardar(imagem: ImagemGuardada): Promise<string>;
  ler(id: string): Promise<ImagemGuardada | null>;
  apagar(id: string): Promise<void>;
}

/** Erros de senha por chave (o IP, já embaralhado), para a trava de tentativas. */
export type RegistroDeFalhas = { falhas: number; desde: number };

export interface Tentativas {
  ler(chave: string): Promise<RegistroDeFalhas | null>;
  gravar(chave: string, registro: RegistroDeFalhas): Promise<void>;
  limpar(chave: string): Promise<void>;
}

export interface ConferenciaDeSenha {
  conferir(senha: string): Promise<boolean>;
}

export type DadosDoSubstack = { titulo: string | null; capa: string | null; data: string | null };

export interface FonteDoSubstack {
  buscar(link: string): Promise<DadosDoSubstack>;
}

export interface Relogio {
  /** Dia de hoje em São Paulo, no formato AAAA-MM-DD. */
  hoje(): string;
}
