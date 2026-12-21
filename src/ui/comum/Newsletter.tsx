import Link from "next/link";
import { EMAIL_DE_CONTATO, INSTAGRAM, SUBSTACK, WHATSAPP } from "@/config/publico";
import { formatarTelefone } from "@/dominio/telefone";
import { FormularioDaNewsletter } from "./FormularioDaNewsletter";
import { LogoSemMancha } from "./Logo";
import css from "./Newsletter.module.css";

const ANO = 2026;

/** Fecho de todas as páginas: newsletter em amarelo e o rodapé. */
export function Newsletter() {
  const whatsapp = WHATSAPP ? formatarTelefone(WHATSAPP) : null;
  return (
    <section id="newsletter" className={css.secao} aria-labelledby="newsletter-t">
      <h2 id="newsletter-t">Editais, histórias e convites, no seu e-mail</h2>
      <FormularioDaNewsletter />
      <footer className={css.rodape}>
        <LogoSemMancha />
        <div className={css.colunas}>
          <div>
            <p>Arte, maturidade e economia criativa.</p>
            <p className={css.legal}>
              © {ANO} Maturarte
              <br />
              CNPJ a informar
            </p>
          </div>
          <ul aria-label="Seções">
            <li>
              <Link href="/#manifesto">Sobre</Link>
            </li>
            <li>
              <Link href="/#fazemos">O que fazemos</Link>
            </li>
            <li>
              <Link href="/#parceiros">Para parceiros</Link>
            </li>
            <li>
              <Link href="/#leituras">Conteúdos</Link>
            </li>
            <li>
              <Link href="/#contato">Contato</Link>
            </li>
          </ul>
          <ul aria-label="Contatos">
            <li>{EMAIL_DE_CONTATO ? <a href={`mailto:${EMAIL_DE_CONTATO}`}>{EMAIL_DE_CONTATO}</a> : "E-mail a confirmar"}</li>
            <li>
              {WHATSAPP && whatsapp ? (
                <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer">
                  WhatsApp {whatsapp}
                </a>
              ) : (
                "WhatsApp a confirmar"
              )}
            </li>
            <li>
              <a href={INSTAGRAM.url} rel="noopener noreferrer">
                Instagram
              </a>
            </li>
            <li>
              {SUBSTACK ? (
                <a href={SUBSTACK} rel="noopener noreferrer">
                  Substack
                </a>
              ) : (
                "Substack a confirmar"
              )}
            </li>
            <li>
              <a className="lk" href="/privacidade" data-politica>
                Política de privacidade
              </a>
            </li>
          </ul>
        </div>
      </footer>
    </section>
  );
}
