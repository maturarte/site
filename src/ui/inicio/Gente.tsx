"use client";

import { useMemo, useState } from "react";
import { useNoNavegador } from "@/ui/comum/ganchos";
import { aneis } from "@/ui/gravura/geometria";
import css from "./Gente.module.css";

const EQUIPE = [
  { nome: "Silvana Gusmão", papel: "Cofundadora. Cientista social e gestora cultural" },
  { nome: "Helton Souto", papel: "Cofundador. Artista visual e cientista social" },
  { nome: "Alexandre Dantas", papel: "Escritor e doutor em Sociologia" },
  { nome: "Cinara Moura", papel: "Comunicação. Fundadora da Varanda Comunica" },
] as const;

/** Enquanto os retratos não chegam (sempre em preto e branco), os anéis guardam o lugar. */
function Fundo({ quantos, s, estilo }: { quantos: number; s: number; estilo?: React.CSSProperties }) {
  const noNavegador = useNoNavegador();
  const caminhos = useMemo(() => aneis(quantos, s), [quantos, s]);
  return (
    <svg viewBox="-300 -300 600 600" aria-hidden="true" focusable="false" style={estilo}>
      {noNavegador && caminhos.map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}

export function Gente() {
  const [vez, setVez] = useState(0);
  return (
    <section id="gente" aria-labelledby="gente-t">
      <h2 id="gente-t">Quem faz</h2>
      <div className={css.gente}>
        <ul>
          {EQUIPE.map((p, i) => (
            <li key={p.nome} className={i === vez ? css.vez : undefined} onPointerEnter={() => setVez(i)}>
              <span className={`d ${css.nome}`}>{p.nome}</span>
              {p.papel}
              <div className={`${css.retrato} ${css.soCelular}`}>
                <Fundo quantos={60} s={4 + i * 1.3} />
                <p>Retrato a receber</p>
              </div>
            </li>
          ))}
        </ul>
        <div className={css.retrato}>
          <Fundo quantos={90} s={4} estilo={{ transform: `rotate(${vez * 38}deg) scale(${1 + vez * 0.12})` }} />
          <p>{EQUIPE[vez]!.nome}: retrato em preto e branco a receber</p>
        </div>
      </div>
    </section>
  );
}
