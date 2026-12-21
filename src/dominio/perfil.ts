/** Quem escreve para a Maturarte. A pessoa escolhe uma frase; cada frase é um perfil. */
export const PERFIS = ["artista", "parceiro", "instituicao", "outro"] as const;

export type Perfil = (typeof PERFIS)[number];

export function ehPerfil(valor: unknown): valor is Perfil {
  return typeof valor === "string" && (PERFIS as readonly string[]).includes(valor);
}

/** Parceiros e instituições falam por uma organização: só eles informam empresa e cargo. */
export function falaPorOrganizacao(perfil: Perfil): boolean {
  return perfil === "parceiro" || perfil === "instituicao";
}

/** Só quem cria responde se já desenvolveu ou quer desenvolver um projeto. */
export function falaDeProjeto(perfil: Perfil): boolean {
  return perfil === "artista";
}
