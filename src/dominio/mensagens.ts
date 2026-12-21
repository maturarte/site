/** Textos de erro, iguais no navegador e no servidor. */
export const ERROS = {
  perfil: "Escolha uma das quatro frases.",
  nome: "Escreva o seu nome.",
  email: "Confira o e-mail. Exemplo: nome@email.com",
  fone: "Confira o número com DDD. Exemplo: (11) 91234-5678",
  politica: "Para enviar, é preciso aceitar a política de privacidade.",
} as const;

export type CampoObrigatorio = keyof typeof ERROS;
