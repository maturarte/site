/** A seção que está na metade de cima da tela agora. */
export function secaoAtual(): string | undefined {
  const secoes = [...document.querySelectorAll<HTMLElement>("main section[id]")].filter((s) => !s.hidden && s.getBoundingClientRect().top < innerHeight * 0.5);
  return secoes.at(-1)?.id;
}

/** O que o WhatsApp leva escrito, conforme a seção em que a pessoa está. */
export const MENSAGEM_POR_SECAO: Record<string, string> = {
  manifesto: "Olá! Li o manifesto da Maturarte e quero saber mais.",
  fazemos: "Olá! Quero entender como vocês podem me ajudar.",
  parceiros: "Olá! Represento uma empresa e quero conversar sobre parceria.",
  vozes: "Olá! Quero contar a minha história.",
  gente: "Olá! Conheci a equipe no site e quero conversar.",
  contato: "Olá! Prefiro conversar por aqui.",
  leituras: "Olá! Cheguei pelos textos da Maturarte.",
  textos: "Olá! Cheguei pelos textos da Maturarte.",
  newsletter: "Olá! Quero saber dos próximos editais.",
};

/** Item do menu que corresponde a cada seção, para o "você está aqui". */
export const ITEM_DO_MENU_POR_SECAO: Record<string, string> = {
  manifesto: "manifesto",
  vozes: "manifesto",
  gente: "manifesto",
  fazemos: "fazemos",
  conversa: "fazemos",
  parceiros: "parceiros",
  leituras: "leituras",
  textos: "leituras",
  contato: "contato",
};
