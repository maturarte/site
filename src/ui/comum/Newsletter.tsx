import Link from "next/link";
import type { ReactNode } from "react";
import { CNPJ, EMAIL_DE_CONTATO, INSTAGRAM, SUBSTACK, WHATSAPP } from "@/config/publico";
import { formatarTelefone } from "@/dominio/telefone";
import { FormularioDaNewsletter } from "./FormularioDaNewsletter";
import { IconeEmail, IconeInstagram, IconeSaida, IconeSubstack, IconeTopo, IconeWhatsApp } from "./icones";
import { LogoSemMancha } from "./Logo";
import css from "./Newsletter.module.css";

const ANO = 2026;

const SECOES = [
  { href: "/#manifesto", nome: "Sobre" },
  { href: "/#fazemos", nome: "O que fazemos" },
  { href: "/#parceiros", nome: "Para parceiros" },
  { href: "/#leituras", nome: "Conteúdos" },
  { href: "/#contato", nome: "Contato" },
] as const;

type Canal = { href: string; nome: string; detalhe: ReactNode; icone: ReactNode; fora: boolean };

/** E-mail longo quebra depois do @, nunca no meio do domínio. */
const comQuebra = (email: string) => {
  const [usuario, dominio] = email.split("@");
  return (
    <>
      {usuario}@<wbr />
      {dominio}
    </>
  );
};

/** Só entra o que está configurado: nada de "a confirmar" no rodapé. */
function canais(): Canal[] {
  const whatsapp = WHATSAPP ? formatarTelefone(WHATSAPP) : null;
  return [
    { href: INSTAGRAM.url, nome: "Instagram", detalhe: INSTAGRAM.nome, icone: <IconeInstagram />, fora: true },
    ...(SUBSTACK ? [{ href: SUBSTACK, nome: "Substack", detalhe: new URL(SUBSTACK).host, icone: <IconeSubstack />, fora: true }] : []),
    ...(WHATSAPP && whatsapp ? [{ href: `https://wa.me/${WHATSAPP}`, nome: "WhatsApp", detalhe: whatsapp, icone: <IconeWhatsApp />, fora: true }] : []),
    ...(EMAIL_DE_CONTATO ? [{ href: `mailto:${EMAIL_DE_CONTATO}`, nome: "E-mail", detalhe: comQuebra(EMAIL_DE_CONTATO), icone: <IconeEmail />, fora: false }] : []),
  ];
}

/** Fecho de todas as páginas: newsletter em amarelo e o rodapé. */
export function Newsletter() {
  return (
    <section id="newsletter" className={css.secao} aria-labelledby="newsletter-t">
      <h2 id="newsletter-t">Editais, histórias e convites, no seu e-mail</h2>
      <FormularioDaNewsletter />
      <footer className={css.rodape}>
        <LogoSemMancha />
        <div className={css.corpo}>
          <div className={css.marca}>
            <p className={css.lema}>Arte, maturidade e economia criativa.</p>
            <nav aria-labelledby="rodape-secoes">
              <p id="rodape-secoes" className={css.titulo}>
                Navegue
              </p>
              <ul className={css.secoes}>
                {SECOES.map((s) => (
                  <li key={s.href}>
                    <Link href={s.href}>{s.nome}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
          <div>
            <p id="rodape-canais" className={css.titulo}>
              Fale com a gente e acompanhe
            </p>
            <ul className={css.canais} aria-labelledby="rodape-canais">
              {canais().map((c) => (
                <li key={c.nome}>
                  <a className={css.canal} href={c.href} {...(c.fora ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    <span className={css.circulo}>{c.icone}</span>
                    <span className={css.nome}>{c.nome}</span>
                    <span className={css.detalhe}>{c.detalhe}</span>
                    {c.fora && <span className="sr">(abre em outra aba)</span>}
                    <IconeSaida className={css.seta} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className={css.base}>
          <p>
            © {ANO} Maturarte
            {CNPJ && <span className={css.cnpj}>CNPJ {CNPJ}</span>}
          </p>
          <a className="lk" href="/privacidade" data-politica>
            Política de privacidade
          </a>
          <a className={css.topo} href="#top">
            Voltar ao topo <IconeTopo />
          </a>
        </div>
      </footer>
    </section>
  );
}
