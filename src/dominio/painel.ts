import { capaAceita, linkDoSubstackDaMaturarte, type Leitura } from "./leitura";

/** Regras da lista de textos que a equipe mantém no painel. Funções puras: recebem a lista e devolvem outra. */

export const TITULO_MAXIMO = 140;
export const TEXTOS_NO_MAXIMO = 200;
/** Quantos textos visíveis aparecem na página inicial. */
export const TEXTOS_NA_INICIO = 3;

export type DadosDoTexto = Pick<Leitura, "titulo" | "link" | "capa" | "data" | "visivel">;

export type CampoDoTexto = "link" | "titulo" | "data" | "capa";
export type ErrosDoTexto = Partial<Record<CampoDoTexto, string>>;

export type LeituraDoFormulario = { ok: true; dados: DadosDoTexto } | { ok: false; erros: ErrosDoTexto };

const DATA = /^\d{4}-\d{2}-\d{2}$/;

function dataValida(texto: string): boolean {
  if (!DATA.test(texto)) return false;
  const dia = new Date(`${texto}T12:00:00Z`);
  return !Number.isNaN(dia.getTime()) && dia.toISOString().startsWith(texto);
}

/** Confere o que veio do formulário do painel. Todos os valores chegam como texto. */
export function lerTextoDoPainel(
  campos: { link?: unknown; titulo?: unknown; capa?: unknown; data?: unknown; visivel?: unknown },
  hostDoSubstack: string | null,
): LeituraDoFormulario {
  const texto = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const link = texto(campos.link);
  const titulo = texto(campos.titulo).replace(/\s+/g, " ");
  const capa = texto(campos.capa);
  const data = texto(campos.data);
  const erros: ErrosDoTexto = {};

  if (!link) erros.link = "Cole o link do texto no Substack.";
  else if (!linkDoSubstackDaMaturarte(link, hostDoSubstack)) erros.link = "Use o link de um texto do Substack da Maturarte (com /p/ no endereço).";
  if (!titulo) erros.titulo = "Escreva o título.";
  else if (titulo.length > TITULO_MAXIMO) erros.titulo = `O título pode ter até ${TITULO_MAXIMO} caracteres.`;
  if (data && !dataValida(data)) erros.data = "Confira a data.";
  if (capa && !capaAceita(capa)) erros.capa = "Essa capa não veio do Substack. Envie uma imagem ou deixe sem capa.";

  if (Object.keys(erros).length) return { ok: false, erros };
  return { ok: true, dados: { link, titulo, capa: capa || null, data: data || null, visivel: campos.visivel === "sim" || campos.visivel === "on" } };
}

/** Ordem 1, 2, 3... seguindo a posição atual. */
export function renumerar(lista: readonly Leitura[]): Leitura[] {
  return lista.toSorted((a, b) => a.ordem - b.ordem).map((l, i) => ({ ...l, ordem: i + 1 }));
}

/** Texto novo entra no topo: em geral é o mais recente. */
export function adicionarTexto(lista: readonly Leitura[], id: string, dados: DadosDoTexto): Leitura[] {
  if (lista.length >= TEXTOS_NO_MAXIMO) throw new Error(`A lista aceita até ${TEXTOS_NO_MAXIMO} textos.`);
  if (lista.some((l) => l.link === dados.link)) throw new Error("Esse texto já está na lista.");
  return renumerar([{ id, ...dados, ordem: 0 }, ...lista]);
}

export function atualizarTexto(lista: readonly Leitura[], id: string, dados: DadosDoTexto): Leitura[] {
  if (!lista.some((l) => l.id === id)) throw new Error("Esse texto não está mais na lista.");
  if (lista.some((l) => l.id !== id && l.link === dados.link)) throw new Error("Esse link já está em outro texto da lista.");
  return renumerar(lista.map((l) => (l.id === id ? { ...l, ...dados } : l)));
}

export function moverTexto(lista: readonly Leitura[], id: string, direcao: -1 | 1): Leitura[] {
  const emOrdem = renumerar(lista);
  const i = emOrdem.findIndex((l) => l.id === id);
  const j = i + direcao;
  if (i < 0 || j < 0 || j >= emOrdem.length) return emOrdem;
  [emOrdem[i], emOrdem[j]] = [emOrdem[j]!, emOrdem[i]!];
  return emOrdem.map((l, k) => ({ ...l, ordem: k + 1 }));
}

export function alternarTexto(lista: readonly Leitura[], id: string): Leitura[] {
  return renumerar(lista.map((l) => (l.id === id ? { ...l, visivel: !l.visivel } : l)));
}

export function removerTexto(lista: readonly Leitura[], id: string): Leitura[] {
  return renumerar(lista.filter((l) => l.id !== id));
}

export type LugarNoSite = "inicio" | "textos" | "oculto";

/** Onde cada texto aparece: os primeiros visíveis na Início, os outros visíveis só em Todos os textos. */
export function lugarNoSite(lista: readonly Leitura[]): Map<string, LugarNoSite> {
  let visiveis = 0;
  return new Map(
    renumerar(lista).map((l) => {
      if (!l.visivel) return [l.id, "oculto"];
      visiveis++;
      return [l.id, visiveis <= TEXTOS_NA_INICIO ? "inicio" : "textos"];
    }),
  );
}
