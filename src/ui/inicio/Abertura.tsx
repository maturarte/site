import { Aneis } from "./Aneis";
import css from "./Abertura.module.css";

export function Abertura() {
  return (
    <section className={css.abre} id="inicio" aria-labelledby="inicio-t">
      <div>
        <h1 id="inicio-t">
          A arte não tem prazo de <em>validade.</em>
        </h1>
        <p className={css.lead}>A Maturarte apoia pessoas com mais de 50 anos a começar ou retomar a carreira nas artes visuais e na literatura.</p>
        <div className="duas" data-wa-desvia>
          <a className="acao" href="#manifesto">
            Conheça a Maturarte
          </a>
          <a className="acao sobre-tinta" href="#contato">
            Fale conosco
          </a>
        </div>
      </div>
      <Aneis />
    </section>
  );
}
