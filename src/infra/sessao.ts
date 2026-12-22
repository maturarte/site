import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

/**
 * Sessão do painel num cookie cifrado (AES-256-GCM): ninguém lê nem altera o conteúdo sem a chave.
 * Guarda só o vencimento e a marca do hash da senha: trocar a senha derruba todas as sessões.
 */

export const DURACAO_DA_SESSAO_MS = 8 * 60 * 60 * 1000;

export type Sessao = { vence: number };

type Conteudo = { v: number; m: string };

const chaveDe = (segredo: string) => createHash("sha256").update(`maturarte-painel:${segredo}`).digest();

/** Marca curta do hash da senha. Não revela o hash, só muda quando ele muda. */
export const marcaDaSenha = (hashDaSenha: string) => createHash("sha256").update(hashDaSenha).digest("base64url").slice(0, 16);

export function selarSessao(sessao: Sessao, segredo: string, hashDaSenha: string): string {
  const iv = randomBytes(12);
  const cifra = createCipheriv("aes-256-gcm", chaveDe(segredo), iv);
  const conteudo: Conteudo = { v: sessao.vence, m: marcaDaSenha(hashDaSenha) };
  const corpo = Buffer.concat([cifra.update(JSON.stringify(conteudo), "utf8"), cifra.final()]);
  return Buffer.concat([iv, cifra.getAuthTag(), corpo]).toString("base64url");
}

/** Devolve a sessão só se o selo for íntegro, estiver no prazo e for da senha atual. */
export function abrirSessao(selo: string | undefined, segredo: string, hashDaSenha: string, agora = Date.now()): Sessao | null {
  if (!selo || selo.length > 512) return null;
  try {
    const bruto = Buffer.from(selo, "base64url");
    if (bruto.length < 29) return null;
    const decifra = createDecipheriv("aes-256-gcm", chaveDe(segredo), bruto.subarray(0, 12));
    decifra.setAuthTag(bruto.subarray(12, 28));
    const texto = Buffer.concat([decifra.update(bruto.subarray(28)), decifra.final()]).toString("utf8");
    const { v, m } = JSON.parse(texto) as Partial<Conteudo>;
    if (typeof v !== "number" || v <= agora || v > agora + DURACAO_DA_SESSAO_MS) return null;
    if (m !== marcaDaSenha(hashDaSenha)) return null;
    return { vence: v };
  } catch {
    return null;
  }
}

/** Segredo novo para SESSION_SECRET: 32 bytes aleatórios. */
export const novoSegredo = () => randomBytes(32).toString("base64url");
