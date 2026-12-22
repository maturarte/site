import type { Leitura } from "../dominio/leitura";

/**
 * Textos de exemplo, só para desenvolvimento e prévias, enquanto o painel não tem nada.
 * As capas são coloridas de propósito: o site mostra toda capa em preto e branco.
 */
const TITULOS: [string, number | null][] = [
  ["O que muda quando a gente volta a desenhar", 1],
  ["Edital não é bicho de sete cabeças", 2],
  ["Um livro na gaveta também é um começo", null],
  ["Cartas para quem começou depois dos sessenta", 3],
  ["O ateliê cabe na mesa da cozinha", null],
  ["Proponente, contrapartida e outras palavras difíceis, traduzidas", 4],
  ["Por que a maturidade é matéria-prima", null],
  ["Cinco perguntas antes de inscrever um projeto", 5],
];

export const LEITURAS_DE_EXEMPLO: Leitura[] = TITULOS.map(([titulo, capa], i) => ({
  id: `exemplo-${i + 1}`,
  titulo,
  link: `https://substack.com/exemplo-${i + 1}`,
  capa: capa ? `/exemplos/capa-${capa}.svg` : null,
  data: null,
  visivel: true,
  ordem: i + 1,
}));
