/** Quem escreve para a Maturarte. A pessoa escolhe uma frase; cada frase é um perfil. */
export const PERFIS = ["artista", "parceiro", "instituicao", "outro"] as const;

export type Perfil = (typeof PERFIS)[number];

/** Como o perfil aparece no aviso por e-mail e no painel de envios, para a equipe ler sem tradução. */
export const PERFIL_POR_EXTENSO: Record<Perfil, string> = {
  artista: "Artista ou escritor(a)",
  parceiro: "Patrocinador ou parceiro",
  instituicao: "Instituição cultural",
  outro: "Dúvida ou outro assunto",
};

/** Lê o perfil de um envio: aceita o código ("artista") ou o texto por extenso. */
export function perfilDoEnvio(valor: unknown): Perfil | undefined {
  if (ehPerfil(valor)) return valor;
  return PERFIS.find((p) => PERFIL_POR_EXTENSO[p] === valor);
}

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
