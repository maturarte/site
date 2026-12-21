/**
 * Telefones do Brasil com DDD. Aceita o que a pessoa digitar (espaços, parênteses, traço, +55)
 * e guarda só os dígitos. DDD não tem zero; celular tem 9 dígitos e começa com 9; fixo começa de 2 a 5.
 */
const CELULAR_OU_FIXO = /^[1-9][1-9](9\d{8}|[2-5]\d{7})$/;

export function digitosDoTelefone(texto: string): string {
  return texto.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
}

export function telefoneValido(texto: string): boolean {
  return CELULAR_OU_FIXO.test(digitosDoTelefone(texto));
}

/** "(11) 91234-5678". Devolve null se o número ainda não tem 10 ou 11 dígitos. */
export function formatarTelefone(texto: string): string | null {
  const d = digitosDoTelefone(texto);
  if (!/^\d{10,11}$/.test(d)) return null;
  return `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}`;
}

/** "5511912345678", o formato que o WhatsApp e as listas de e-mail entendem. */
export function telefoneInternacional(texto: string): string {
  return `55${digitosDoTelefone(texto)}`;
}
