import type { ContadorDiario, RepositorioDeLeituras } from "../aplicacao/portas";
import type { Leitura } from "../dominio/leitura";

export function contadorEmMemoria(): ContadorDiario {
  const contagem = new Map<string, number>();
  return {
    async somar(chave, dia) {
      const total = (contagem.get(`${chave}/${dia}`) ?? 0) + 1;
      contagem.set(`${chave}/${dia}`, total);
      return total;
    },
  };
}

export function leiturasEmMemoria(leituras: readonly Leitura[]): RepositorioDeLeituras {
  return { todas: async () => leituras.map((l) => ({ ...l })) };
}
