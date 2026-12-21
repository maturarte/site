import type { ContadorDiario, ListaDeContatos, RepositorioDeLeituras } from "../aplicacao/portas";
import { lerAmbiente } from "./ambiente";
import { contadorEmBlobs, contadorTolerante, leiturasEmBlobs, lojaDoContexto, situacaoDoBlobs } from "./blobs";
import { contextoAtual } from "./contexto";
import { LEITURAS_DE_EXEMPLO } from "./exemplos";
import { listaDesligada } from "./lista-desligada";
import { criarListaMailchimp } from "./mailchimp";
import { contadorEmMemoria, leiturasEmMemoria } from "./memoria";
import { comPrazo } from "./prazo";
import { relogioDeSaoPaulo } from "./relogio";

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
 * No ar, só o que a equipe cadastrou (ou nada, se a loja falhar).
 * Fora do ar, se a loja estiver vazia, os textos de exemplo, para a página não ficar em branco.
 */
export function montarRepositorioDeLeituras(): RepositorioDeLeituras {
  const noAr = contextoAtual() === "production";
  // Leitura da página: a versão do cache da borda basta; o painel, quando gravar, renova o cache do Next.
  const loja = lojaDoContexto("leituras", "eventual");
  const exemplos = leiturasEmMemoria(LEITURAS_DE_EXEMPLO);
  if (!loja) return noAr ? leiturasEmMemoria([]) : exemplos;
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
