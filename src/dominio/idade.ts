export const IDADE_MINIMA = 18;
export const IDADE_MAXIMA = 100;

export const FAIXAS = ["Menos de 50", "50 a 59", "60 a 69", "70 ou mais", "Prefiro não dizer"] as const;

export type Faixa = (typeof FAIXAS)[number];

/** A faixa de idade de quem tem `anos`. A pessoa sempre pode trocar por "Prefiro não dizer". */
export function faixaDaIdade(anos: number): Exclude<Faixa, "Prefiro não dizer"> {
  if (!Number.isFinite(anos)) throw new RangeError("Idade precisa ser um número.");
  if (anos < 50) return "Menos de 50";
  if (anos < 60) return "50 a 59";
  if (anos < 70) return "60 a 69";
  return "70 ou mais";
}

/** Prende a idade escolhida no controle entre o mínimo e o máximo, em anos inteiros. */
export function idadeNoIntervalo(anos: number): number {
  if (!Number.isFinite(anos)) return IDADE_MINIMA;
  return Math.min(IDADE_MAXIMA, Math.max(IDADE_MINIMA, Math.round(anos)));
}
