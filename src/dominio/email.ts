export const EMAIL_MAXIMO = 254;

const FORMATO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function emailValido(texto: string): boolean {
  const email = texto.trim();
  return email.length <= EMAIL_MAXIMO && FORMATO.test(email);
}
