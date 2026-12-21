"use client";

import { useEffect, useRef, useState } from "react";
import { Aspas } from "@/ui/comum/icones";
import { movimentoReduzido } from "@/ui/comum/ganchos";
import css from "./Vozes.module.css";

export function Vozes() {
  const trilho = useRef<HTMLDivElement>(null);
  const [pontas, setPontas] = useState({ inicio: true, fim: false });

  useEffect(() => {
    const T = trilho.current;
    if (!T) return;
    const medir = () => {
      const m = T.scrollWidth - T.clientWidth;
      setPontas({ inicio: T.scrollLeft < 8, fim: T.scrollLeft > m - 8 });
    };
    const quadro = requestAnimationFrame(medir);
    T.addEventListener("scroll", medir, { passive: true });
    addEventListener("resize", medir);
    return () => {
      cancelAnimationFrame(quadro);
      T.removeEventListener("scroll", medir);
      removeEventListener("resize", medir);
    };
  }, []);

  const passo = (direcao: 1 | -1) => {
    const T = trilho.current;
    T?.scrollBy({ left: direcao * T.clientWidth, behavior: movimentoReduzido() ? "auto" : "smooth" });
  };

  return (
    <section id="vozes" aria-labelledby="vozes-t">
      <h2 id="vozes-t">Vozes</h2>
      {/* rolável pelo teclado: o trilho recebe foco */}
      <div ref={trilho} className={css.trilho} tabIndex={0} role="group" aria-label="Citações">
        <figure>
          <Aspas />
          <blockquote className="d">Queremos ter livros publicados, autores, exposições realizadas, pessoas envolvidas e felizes.</blockquote>
          <figcaption>Silvana Gusmão e Helton Souto, fundadores da Maturarte</figcaption>
        </figure>
        <figure>
          <Aspas />
          <blockquote className="d">A próxima voz pode ser a sua.</blockquote>
          <figcaption>
            <a className="acao" href="#contato">
              Conte a sua história
            </a>
          </figcaption>
        </figure>
      </div>
      <div className={`duas ${css.botoes}`} data-wa-desvia>
        <button type="button" className="acao sobre-tinta" aria-disabled={pontas.inicio} onClick={() => passo(-1)}>
          Anterior
        </button>
        <button type="button" className="acao sobre-tinta" aria-disabled={pontas.fim} onClick={() => passo(1)}>
          Próxima
        </button>
      </div>
    </section>
  );
}
