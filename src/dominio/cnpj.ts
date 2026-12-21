/** CNPJ com os dígitos verificadores conferidos, no formato 00.000.000/0000-00. Inválido ou vazio vira null. */
export function formatarCnpj(valor: string | undefined): string | null {
  const digitos = (valor ?? "").replace(/\D/g, "");
  if (digitos.length !== 14 || /^(\d)\1+$/.test(digitos)) return null;

  const verificador = (base: string) => {
    const pesos = base.length === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const resto = [...base].reduce((soma, d, i) => soma + Number(d) * pesos[i]!, 0) % 11;
    return resto < 2 ? 0 : 11 - resto;
  };
  const primeiro = verificador(digitos.slice(0, 12));
  const segundo = verificador(digitos.slice(0, 12) + primeiro);
  if (digitos.slice(12) !== `${primeiro}${segundo}`) return null;

  return digitos.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
}
