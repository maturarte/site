import Link from "next/link";
import { SUBSTACK } from "@/config/publico";
import type { Leitura } from "@/dominio/leitura";
import { Capa } from "./Capa";
import { LinkDoSubstack } from "./LinkDoSubstack";
import css from "./Leituras.module.css";

/** "Para ler sem pressa": um destaque, mais dois, e o caminho para todos os textos. */
export function Leituras({ leituras }: { leituras: Leitura[] }) {
  const [destaque, ...resto] = leituras;
  return (
    <section id="leituras" aria-labelledby="leituras-t">
      <h2 id="leituras-t">Para ler sem pressa</h2>
      {destaque ? (
        <div className={css.sumario}>
          <figure>
            <Capa leitura={destaque} />
            <figcaption data-wa-desvia>
              <h3>{destaque.titulo}</h3>
              <LinkDoSubstack className="acao sobre-tinta" href={destaque.link}>
                Ler no Substack
              </LinkDoSubstack>
            </figcaption>
          </figure>
          <ol>
            {resto.slice(0, 2).map((l) => (
              <li key={l.id} data-wa-desvia>
                <h3>{l.titulo}</h3>
                <LinkDoSubstack className="acao sobre-tinta" href={l.link}>
                  Ler no Substack
                </LinkDoSubstack>
              </li>
            ))}
            <li data-wa-desvia>
              <Link className="acao sobre-tinta" href="/textos">
                Ver todos os textos
              </Link>
            </li>
          </ol>
        </div>
      ) : (
        <div className={css.vazio}>
          <p>Os primeiros textos chegam em breve.</p>
          {SUBSTACK && (
            <a className="acao sobre-tinta" href={SUBSTACK} rel="noopener noreferrer">
              Conheça o Substack da Maturarte
            </a>
          )}
        </div>
      )}
    </section>
  );
}
