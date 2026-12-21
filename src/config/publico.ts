import { formatarCnpj } from "../dominio/cnpj";
import { numeroDeWhatsAppValido } from "../dominio/whatsapp";

/**
 * Configuração que o navegador também vê. Só entra aqui o que pode ser público.
 * O Next troca cada process.env.NEXT_PUBLIC_* pelo valor no build, por isso cada um aparece por extenso.
 */
const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP?.trim();
const substack = process.env.NEXT_PUBLIC_SUBSTACK?.trim();
const email = process.env.NEXT_PUBLIC_EMAIL_CONTATO?.trim();
const cnpj = process.env.NEXT_PUBLIC_CNPJ?.trim();

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://www.maturarte.art.br").replace(/\/$/, "");

/** Sem número confirmado, os botões de WhatsApp levam ao formulário. */
export const WHATSAPP: string | null = numeroDeWhatsAppValido(whatsapp) ? whatsapp : null;

/** "netlify" envia de verdade (produção). "simulado" não envia nada (desenvolvimento e prévias). */
export const FORMULARIO: "netlify" | "simulado" = process.env.NEXT_PUBLIC_FORMULARIO === "netlify" ? "netlify" : "simulado";

/** Endereço do Substack da Maturarte, como https://maturarte.substack.com. */
export const SUBSTACK: string | null = substack && /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)+\/?$/i.test(substack) ? substack.replace(/\/$/, "") : null;

/** E-mail público da equipe. Sem ele, o site escreve "a confirmar". */
export const EMAIL_DE_CONTATO: string | null = email && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : null;

/** CNPJ da Maturarte, já formatado. Sem ele (ou inválido), o site não mostra a linha do CNPJ. */
export const CNPJ: string | null = formatarCnpj(cnpj);

export const INSTAGRAM = { url: "https://www.instagram.com/ato_arte_matura/", nome: "@ato_arte_matura" } as const;
