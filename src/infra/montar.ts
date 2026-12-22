import { randomBytes } from "node:crypto";
import type { DependenciasDosTextos } from "../aplicacao/gerir-textos";
import type { ArquivoDeLeituras, ContadorDiario, FonteDoSubstack, GuardaDeCapas, ListaDeContatos, RepositorioDeLeituras, Tentativas } from "../aplicacao/portas";
import { SUBSTACK } from "../config/publico";
import { lerAmbiente } from "./ambiente";
import {
  arquivoDeLeiturasEmBlobs,
  capasEmBlobs,
  contadorEmBlobs,
  contadorTolerante,
  leiturasEmBlobs,
  lojaDoContexto,
  situacaoDoBlobs,
  tentativasEmBlobs,
  tentativasTolerantes,
} from "./blobs";
import { contextoAtual } from "./contexto";
import { LEITURAS_DE_EXEMPLO } from "./exemplos";
import { listaDesligada } from "./lista-desligada";
import { criarListaMailchimp } from "./mailchimp";
import { arquivoDeLeiturasEmMemoria, capasEmMemoria, contadorEmMemoria, leiturasEmMemoria, tentativasEmMemoria } from "./memoria";
import { comPrazo } from "./prazo";
import { relogioDeSaoPaulo } from "./relogio";
import { fonteDoSubstack } from "./substack";

/** Ponto único onde as portas ganham implementação. */

let contadorLocal: ContadorDiario | undefined;

function montarLista(): ListaDeContatos {
  const { mailchimp } = lerAmbiente();
  return mailchimp ? criarListaMailchimp(mailchimp) : listaDesligada;
}

function montarContador(): ContadorDiario {
  const loja = lojaDoContexto("contadores");
  if (loja) return contadorTolerante(contadorEmBlobs(loja));
  contadorLocal ??= contadorEmMemoria();
  return contadorLocal;
}

export function dependenciasDaLista() {
  return {
    lista: montarLista(),
    contador: montarContador(),
    relogio: relogioDeSaoPaulo,
    limiteDiario: lerAmbiente().limiteDiario,
  };
}

/**
 * Fora da Netlify (desenvolvimento e testes), painel e páginas dividem a mesma lista na memória, começando pelos exemplos.
 * Fica no globalThis porque o Next carrega páginas, ações e rotas em pacotes separados, cada um com sua cópia deste módulo.
 */
type NaMemoria = { arquivo?: ArquivoDeLeituras; capas?: GuardaDeCapas; tentativas?: Tentativas };
const naMemoria: NaMemoria = ((globalThis as { __maturarteNaMemoria?: NaMemoria }).__maturarteNaMemoria ??= {});
const arquivoLocal = () => (naMemoria.arquivo ??= arquivoDeLeiturasEmMemoria(LEITURAS_DE_EXEMPLO));

/**
 * No ar, só o que a equipe cadastrou (ou nada, se a loja falhar).
 * Fora do ar, se a loja estiver vazia, os textos de exemplo, para a página não ficar em branco.
 * A leitura é "strong": a página fica em cache por dias e só lê de novo quando o painel grava, então precisa da versão mais nova.
 */
export function montarRepositorioDeLeituras(): RepositorioDeLeituras {
  const noAr = contextoAtual() === "production";
  const loja = lojaDoContexto("leituras");
  const exemplos = leiturasEmMemoria(LEITURAS_DE_EXEMPLO);
  if (!loja) return noAr ? leiturasEmMemoria([]) : arquivoLocal();
  const guardadas = leiturasEmBlobs(loja);
  return {
    async todas() {
      try {
        const lista = await comPrazo(guardadas.todas(), 3000, "Leituras");
        return lista.length || noAr ? lista : exemplos.todas();
      } catch (erro) {
        console.error(`Não foi possível ler as leituras. ${erro instanceof Error ? erro.message : ""} (${situacaoDoBlobs()})`);
        return noAr ? [] : exemplos.todas();
      }
    },
  };
}

const hostDoSubstack = () => (SUBSTACK ? new URL(SUBSTACK).hostname : null);

export function dependenciasDosTextos(): DependenciasDosTextos & { fonte: FonteDoSubstack } {
  const leituras = lojaDoContexto("leituras");
  const capas = lojaDoContexto("capas");
  return {
    arquivo: leituras ? arquivoDeLeiturasEmBlobs(leituras) : arquivoLocal(),
    capas: capas ? capasEmBlobs(capas) : (naMemoria.capas ??= capasEmMemoria()),
    hostDoSubstack: hostDoSubstack(),
    novoId: () => randomBytes(8).toString("hex"),
    fonte: fonteDoSubstack(),
  };
}

export function tentativasDoPainel(): Tentativas {
  const loja = lojaDoContexto("painel");
  return loja ? tentativasTolerantes(tentativasEmBlobs(loja)) : (naMemoria.tentativas ??= tentativasEmMemoria());
}

/** Só para ler capas: a rota pública /capas/<id> não precisa do resto. */
export function guardaDeCapas(): GuardaDeCapas {
  const loja = lojaDoContexto("capas");
  return loja ? capasEmBlobs(loja) : (naMemoria.capas ??= capasEmMemoria());
}
