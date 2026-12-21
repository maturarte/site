import { Fragment } from "react";
import { Lume } from "./Lume";
import css from "./Manifesto.module.css";

const MANIFESTO = "Envelhecer não é sair de cena. É ganhar repertório. A maturidade é matéria-prima da arte, e o lugar de criar também é seu, no seu tempo.";

export function Manifesto() {
  const palavras = MANIFESTO.split(" ");
  return (
    <section id="manifesto" aria-label="Manifesto">
      <Lume>
        {palavras.map((p, i) => (
          <Fragment key={i}>
            <span>{p}</span>
            {i < palavras.length - 1 ? " " : null}
          </Fragment>
        ))}
      </Lume>
      <p className={css.dado}>
        Mais de 32 milhões de brasileiros têm 60 anos ou mais. O assunto costuma ser saúde e renda. O nosso é criação.
        <small>Fonte: Censo 2022, IBGE</small>
      </p>
    </section>
  );
}
