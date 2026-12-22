import { hash, verify } from "@node-rs/argon2";
import type { ConferenciaDeSenha } from "../aplicacao/portas";

/** Argon2id (algoritmo 2) com os parâmetros mínimos recomendados pela OWASP: 19 MiB, 2 passadas, 1 linha. */
const PARAMETROS = { algorithm: 2, memoryCost: 19456, timeCost: 2, parallelism: 1 } as const;

export const SENHA_MINIMA = 12;

export function gerarHashDaSenha(senha: string): Promise<string> {
  return hash(senha, PARAMETROS);
}

/** Confere a senha contra o hash guardado. Hash mal formado nunca deixa entrar. */
export function conferenciaArgon2(hashGuardado: string): ConferenciaDeSenha {
  return {
    async conferir(senha) {
      if (!senha) return false;
      try {
        return await verify(hashGuardado, senha);
      } catch {
        console.error("Painel: o hash da senha não pôde ser lido. Gere um novo.");
        return false;
      }
    },
  };
}
