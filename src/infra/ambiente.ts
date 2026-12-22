import { z } from "zod";

const vazioViraNada = (valor: unknown) => (typeof valor === "string" && valor.trim() === "" ? undefined : valor);

const esquema = z.object({
  MAILCHIMP_API_KEY: z.preprocess(vazioViraNada, z.string().regex(/^[0-9a-f]{32}-[a-z]{2,4}\d{1,3}$/).optional()),
  MAILCHIMP_LIST_ID: z.preprocess(vazioViraNada, z.string().regex(/^[0-9a-z]{6,20}$/).optional()),
  MAILCHIMP_LIMITE_DIARIO: z.preprocess(vazioViraNada, z.coerce.number().int().min(0).max(1000).default(40)),
});

export type Ambiente = {
  mailchimp: { chave: string; lista: string } | null;
  limiteDiario: number;
};

/** Lê as variáveis privadas. Valor mal formado desliga a integração e avisa no registro, sem mostrar o valor. */
export function lerAmbiente(fonte: Record<string, string | undefined> = process.env): Ambiente {
  const lido = esquema.safeParse(fonte);
  if (!lido.success) {
    const campos = [...new Set(lido.error.issues.map((p) => String(p.path[0])))].join(", ");
    console.error(`Variáveis de ambiente inválidas: ${campos}. A lista de e-mails fica desligada.`);
    return { mailchimp: null, limiteDiario: 0 };
  }
  const { MAILCHIMP_API_KEY: chave, MAILCHIMP_LIST_ID: lista, MAILCHIMP_LIMITE_DIARIO: limiteDiario } = lido.data;
  return { mailchimp: chave && lista ? { chave, lista } : null, limiteDiario };
}

export type AmbienteDoPainel =
  | { situacao: "sem-senha" }
  | { situacao: "incompleto"; falta: string }
  | { situacao: "pronto"; hashDaSenha: string; segredo: string };

/**
 * Senha do painel: só o hash Argon2id (ADMIN_PASSWORD_HASH) e a chave da sessão (SESSION_SECRET).
 * Sem o hash, o painel mostra a tela que gera os dois valores para colar na Netlify.
 */
export function lerAmbienteDoPainel(fonte: Record<string, string | undefined> = process.env): AmbienteDoPainel {
  // No .env.local, o $ do hash precisa vir escapado (\$); a Netlify guarda o valor como está.
  const hashDaSenha = fonte.ADMIN_PASSWORD_HASH?.trim().replace(/\\\$/g, "$");
  const segredo = fonte.SESSION_SECRET?.trim();
  if (!hashDaSenha) return { situacao: "sem-senha" };
  if (!/^\$argon2id\$v=\d+\$m=\d+,t=\d+,p=\d+\$[A-Za-z0-9+/]+\$[A-Za-z0-9+/]+$/.test(hashDaSenha)) {
    return { situacao: "incompleto", falta: "ADMIN_PASSWORD_HASH está fora do formato. Gere um novo." };
  }
  if (!segredo || segredo.length < 32) return { situacao: "incompleto", falta: "SESSION_SECRET falta ou tem menos de 32 caracteres." };
  return { situacao: "pronto", hashDaSenha, segredo };
}
