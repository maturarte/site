/** Número no formato internacional, só dígitos: 55, DDD e número. */
const NUMERO = /^55[1-9][1-9]\d{8,9}$/;

export function numeroDeWhatsAppValido(numero: string | undefined): numero is string {
  return typeof numero === "string" && NUMERO.test(numero);
}

/** Link oficial de conversa (wa.me) com a mensagem já escrita. */
export function linkDoWhatsApp(numero: string, mensagem: string): string {
  if (!numeroDeWhatsAppValido(numero)) throw new Error("Número de WhatsApp inválido.");
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}
