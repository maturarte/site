/** "Monte a primeira frase": a pessoa escolhe o momento e a arte, e a frase vira mensagem. */
export const FASES = ["quero começar", "quero voltar", "já tenho uma trajetória"] as const;
export type Fase = (typeof FASES)[number];

export const ARTES = [
  { nome: "pintura", genero: "f" },
  { nome: "desenho", genero: "m" },
  { nome: "escrita", genero: "f" },
  { nome: "fotografia", genero: "f" },
  { nome: "gravura", genero: "f" },
  { nome: "colagem", genero: "f" },
] as const;
export type Arte = (typeof ARTES)[number]["nome"];

/** Começar na pintura, voltar à pintura, voltar ao desenho. */
export function preposicao(fase: Fase, arte: Arte): "na" | "no" | "à" | "ao" {
  const masculino = ARTES.find((a) => a.nome === arte)?.genero === "m";
  if (fase === "quero voltar") return masculino ? "ao" : "à";
  return masculino ? "no" : "na";
}

export function montarFrase(fase: Fase, arte: Arte): string {
  return `Eu ${fase} ${preposicao(fase, arte)} ${arte}`;
}

export function mensagemDaFrase(frase: string): string {
  return `Olá, Maturarte! ${frase} e gostaria de conversar.`;
}
