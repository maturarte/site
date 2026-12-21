/** Rejeita se a promessa não terminar no prazo, para que nenhuma dependência lenta segure a resposta. */
export function comPrazo<T>(promessa: Promise<T>, ms: number, descricao: string): Promise<T> {
  let relogio: ReturnType<typeof setTimeout> | undefined;
  const limite = new Promise<never>((_, rejeitar) => {
    relogio = setTimeout(() => rejeitar(new Error(`${descricao}: sem resposta em ${ms} ms.`)), ms);
  });
  return Promise.race([promessa, limite]).finally(() => clearTimeout(relogio));
}
