import type { ReactNode } from "react";
import { EMAIL_DE_CONTATO, INSTAGRAM, SUBSTACK, WHATSAPP } from "@/config/publico";
import { formatarTelefone } from "@/dominio/telefone";
import { linkDoWhatsApp } from "@/dominio/whatsapp";
import { IconeEmail, IconeInstagram, IconeSubstack, IconeWhatsApp } from "./icones";

export type ChaveDoCanal = "whatsapp" | "email" | "instagram" | "substack";

export type Canal = { chave: ChaveDoCanal; href: string; nome: string; detalhe: ReactNode; icone: ReactNode; fora: boolean };

/** E-mail longo quebra depois do @, nunca no meio do domínio. */
export const comQuebra = (email: string) => {
  const [usuario, dominio] = email.split("@");
  return (
    <>
      {usuario}@<wbr />
      {dominio}
    </>
  );
};

/**
 * Os canais da Maturarte. Só entra o que está configurado: nada de "a confirmar" na tela.
 * Com mensagem, o WhatsApp já abre com o texto escrito.
 */
export function canais({ ordem, mensagem }: { ordem: readonly ChaveDoCanal[]; mensagem?: string }): Canal[] {
  const whatsapp = WHATSAPP ? formatarTelefone(WHATSAPP) : null;
  const todos: Canal[] = [
    ...(WHATSAPP && whatsapp
      ? [{ chave: "whatsapp" as const, href: mensagem ? linkDoWhatsApp(WHATSAPP, mensagem) : `https://wa.me/${WHATSAPP}`, nome: "WhatsApp", detalhe: whatsapp, icone: <IconeWhatsApp />, fora: true }]
      : []),
    ...(EMAIL_DE_CONTATO ? [{ chave: "email" as const, href: `mailto:${EMAIL_DE_CONTATO}`, nome: "E-mail", detalhe: comQuebra(EMAIL_DE_CONTATO), icone: <IconeEmail />, fora: false }] : []),
    { chave: "instagram" as const, href: INSTAGRAM.url, nome: "Instagram", detalhe: INSTAGRAM.nome, icone: <IconeInstagram />, fora: true },
    ...(SUBSTACK ? [{ chave: "substack" as const, href: SUBSTACK, nome: "Substack", detalhe: new URL(SUBSTACK).host, icone: <IconeSubstack />, fora: true }] : []),
  ];
  return ordem.flatMap((chave) => todos.filter((c) => c.chave === chave));
}
