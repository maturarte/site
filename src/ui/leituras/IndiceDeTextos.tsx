"use client";

import { useState } from "react";
import type { Leitura } from "@/dominio/leitura";
import { Capa } from "./Capa";
import css from "./IndiceDeTextos.module.css";

const numero = (i: number) => String(i + 1).padStart(2, "0");

/** Índice numerado. No computador, a capa do texto sob o mouse aparece ao lado; no celular, cada linha tem a sua. */
export function IndiceDeTextos({ leituras }: { leituras: Leitura[] }) {
  const [vez, setVez] = useState(0);
  const atual = leituras[vez];
  return (
    <div className={css.indice}>
      {atual && (
        <figure className={css.capa} aria-hidden="true">
          <Capa key={atual.id} leitura={atual} />
          <figcaption className="dica">
            {numero(vez)}. {atual.capa ? "Capa que vem do Substack, sempre em preto e branco." : "Texto sem capa: a gravura nasce das letras do título."}
          </figcaption>
        </figure>
      )}
      <ol className={css.lista}>
        {leituras.map((l, i) => (
          <li key={l.id} data-wa-desvia>
            <a
              className={i === vez ? css.vez : undefined}
              href={l.link}
              target="_blank"
              rel="noopener noreferrer"
              onPointerEnter={() => setVez(i)}
              onFocus={() => setVez(i)}
            >
              <span className={css.numero}>{numero(i)}</span>
              <span className={css.titulo}>{l.titulo}</span>
              <span className={css.vai}>
                Ler no Substack <span aria-hidden="true">↗</span>
                <span className="sr">, abre em outra aba</span>
              </span>
              <Capa leitura={l} mini className={css.mini} />
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
