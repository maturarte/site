/**
 * Senha do painel e segredo de sessão só de teste. Valem apenas no servidor local que o Playwright sobe;
 * o hash abaixo é o da SENHA_DE_TESTE.
 */
export const SENHA_DE_TESTE = "teste-e2e-do-painel";

export const AMBIENTE_DE_TESTE = {
  ADMIN_PASSWORD_HASH: "$argon2id$v=19$m=19456,t=2,p=1$fy80eX/+IUjb+r1/TjI3IA$/fMIQNs1/4jh9ppibn1UW9wWkX+BRa+Q1ea9ViwzRUg",
  SESSION_SECRET: "segredo-de-sessao-usado-so-nos-testes-e2e",
};
