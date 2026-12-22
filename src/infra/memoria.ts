import { randomBytes } from "node:crypto";
import type { ArquivoDeLeituras, ContadorDiario, GuardaDeCapas, ImagemGuardada, RegistroDeFalhas, RepositorioDeLeituras, Tentativas } from "../aplicacao/portas";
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

/** Lista editável na memória do processo: serve ao desenvolvimento local e aos testes. */
export function arquivoDeLeiturasEmMemoria(inicial: readonly Leitura[] = []): ArquivoDeLeituras {
  let lista = inicial.map((l) => ({ ...l }));
  return {
    todas: async () => lista.map((l) => ({ ...l })),
    async alterar(mudar) {
      lista = mudar(lista.map((l) => ({ ...l })));
      return lista.map((l) => ({ ...l }));
    },
  };
}

export function capasEmMemoria(): GuardaDeCapas {
  const capas = new Map<string, ImagemGuardada>();
  return {
    async guardar(imagem) {
      const id = randomBytes(16).toString("hex");
      capas.set(id, { bytes: imagem.bytes.slice(), tipo: imagem.tipo });
      return id;
    },
    ler: async (id) => capas.get(id) ?? null,
    apagar: async (id) => void capas.delete(id),
  };
}

export function tentativasEmMemoria(): Tentativas {
  const registros = new Map<string, RegistroDeFalhas>();
  return {
    ler: async (chave) => registros.get(chave) ?? null,
    gravar: async (chave, registro) => void registros.set(chave, { ...registro }),
    limpar: async (chave) => void registros.delete(chave),
  };
}
