import { conferirImagem } from "../dominio/imagem";
import { CAPA_ENVIADA, linkDoSubstackDaMaturarte, type Leitura } from "../dominio/leitura";
import {
  adicionarTexto,
  alternarTexto,
  atualizarTexto,
  lerTextoDoPainel,
  moverTexto,
  removerTexto,
  type DadosDoTexto,
  type ErrosDoTexto,
} from "../dominio/painel";
import type { ArquivoDeLeituras, DadosDoSubstack, FonteDoSubstack, GuardaDeCapas } from "./portas";

export type DependenciasDosTextos = {
  arquivo: ArquivoDeLeituras;
  capas: GuardaDeCapas;
  hostDoSubstack: string | null;
  novoId: () => string;
};

export type PedidoDeTexto = {
  /** Sem id, o texto é novo. */
  id?: string;
  campos: { link?: unknown; titulo?: unknown; capa?: unknown; data?: unknown; visivel?: unknown };
  /** Imagem enviada no formulário, que substitui a capa. */
  arquivo?: Uint8Array | null;
};

export type ResultadoDoTexto = { ok: true; leitura: Leitura } | { ok: false; erros: ErrosDoTexto; geral?: string };

const idDaCapaEnviada = (capa: string | null) => (capa && CAPA_ENVIADA.test(capa) ? capa.slice("/capas/".length) : null);

/** Capa que deixou de ser usada sai da guarda. Falhar aqui não desfaz o que já foi salvo. */
async function descartarCapa(capas: GuardaDeCapas, capa: string | null) {
  const id = idDaCapaEnviada(capa);
  if (!id) return;
  try {
    await capas.apagar(id);
  } catch (erro) {
    console.warn(`Painel: não foi possível apagar uma capa antiga (${erro instanceof Error ? erro.message : "erro"}).`);
  }
}

export async function salvarTexto(pedido: PedidoDeTexto, dep: DependenciasDosTextos): Promise<ResultadoDoTexto> {
  const lido = lerTextoDoPainel(pedido.campos, dep.hostDoSubstack);
  if (!lido.ok) return lido;

  let dados: DadosDoTexto = lido.dados;
  let capaNova: string | null = null;
  if (pedido.arquivo && pedido.arquivo.byteLength > 0) {
    const imagem = conferirImagem(pedido.arquivo);
    if (!imagem.ok) return { ok: false, erros: { capa: imagem.erro } };
    capaNova = `/capas/${await dep.capas.guardar({ bytes: pedido.arquivo, tipo: imagem.tipo })}`;
    dados = { ...dados, capa: capaNova };
  }

  const id = pedido.id ?? dep.novoId();
  let capaAntiga: string | null = null;
  try {
    const lista = await dep.arquivo.alterar((atual) => {
      if (!pedido.id) return adicionarTexto(atual, id, dados);
      capaAntiga = atual.find((l) => l.id === id)?.capa ?? null;
      return atualizarTexto(atual, id, dados);
    });
    if (capaAntiga !== dados.capa) await descartarCapa(dep.capas, capaAntiga);
    return { ok: true, leitura: lista.find((l) => l.id === id)! };
  } catch (erro) {
    if (capaNova) await descartarCapa(dep.capas, capaNova);
    return { ok: false, erros: {}, geral: erro instanceof Error ? erro.message : "Não foi possível salvar. Tente de novo." };
  }
}

export async function moverNaLista(id: string, direcao: -1 | 1, dep: Pick<DependenciasDosTextos, "arquivo">) {
  return dep.arquivo.alterar((atual) => moverTexto(atual, id, direcao));
}

export async function mostrarOuOcultar(id: string, dep: Pick<DependenciasDosTextos, "arquivo">) {
  return dep.arquivo.alterar((atual) => alternarTexto(atual, id));
}

export async function excluirTexto(id: string, dep: Pick<DependenciasDosTextos, "arquivo" | "capas">) {
  let capa: string | null = null;
  const lista = await dep.arquivo.alterar((atual) => {
    capa = atual.find((l) => l.id === id)?.capa ?? null;
    return removerTexto(atual, id);
  });
  await descartarCapa(dep.capas, capa);
  return lista;
}

export type ResultadoDaBusca = { ok: true; dados: DadosDoSubstack } | { ok: false; erro: string };

/** Preenche o formulário com o que o Substack publica sobre o texto. Só busca no Substack da Maturarte. */
export async function buscarNoSubstack(link: string, dep: { fonte: FonteDoSubstack; hostDoSubstack: string | null }): Promise<ResultadoDaBusca> {
  const limpo = link.trim();
  if (!linkDoSubstackDaMaturarte(limpo, dep.hostDoSubstack)) {
    return { ok: false, erro: "Use o link de um texto do Substack da Maturarte (com /p/ no endereço)." };
  }
  try {
    return { ok: true, dados: await dep.fonte.buscar(limpo) };
  } catch (erro) {
    console.warn(`Painel: busca no Substack falhou (${erro instanceof Error ? erro.message : "erro"}).`);
    return { ok: false, erro: "Não consegui ler esse texto no Substack. Confira o link ou preencha à mão." };
  }
}
