"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { IDADE_MAXIMA, IDADE_MINIMA, idadeNoIntervalo } from "@/dominio/idade";
import { usePonte } from "@/ui/comum/Ponte";
import { useNoNavegador } from "@/ui/comum/ganchos";
import { anel, peso } from "@/ui/gravura/geometria";
import css from "./Abertura.module.css";

const INICIAL = 63;

/** "Quantos anos você tem? Cada ano vira um anel." Os anéis só são desenhados no navegador. */
export function Aneis() {
  const ponte = usePonte();
  const noNavegador = useNoNavegador();
  const [anos, setAnos] = useState(INICIAL);
  // Os anéis do primeiro desenho entram um a um; os que a pessoa acrescenta depois entram juntos.
  const [doPrimeiroDesenho, setDoPrimeiroDesenho] = useState(INICIAL);
  const caminhos = useMemo(() => Array.from({ length: IDADE_MAXIMA }, (_, i) => anel(i + 1)), []);

  return (
    <div className={css.gravura}>
      <svg id="aneis" className={css.aneis} viewBox="-300 -300 600 600" role="img" aria-label="Gravura com um anel para cada ano de vida">
        {noNavegador &&
          caminhos
            .slice(0, anos)
            .map((d, i) => <path key={i} d={d} pathLength={1} style={{ strokeWidth: peso(i), "--i": i < doPrimeiroDesenho ? i : 0 } as CSSProperties} />)}
      </svg>
      <div className={css.idade}>
        <label htmlFor="anos">Quantos anos você tem? Cada ano vira um anel.</label>
        <input
          id="anos"
          type="range"
          min={IDADE_MINIMA}
          max={IDADE_MAXIMA}
          value={anos}
          onChange={(e) => {
            const n = idadeNoIntervalo(Number(e.currentTarget.value));
            setAnos(n);
            setDoPrimeiroDesenho((v) => Math.min(v, n));
            ponte.mexerNaIdade(n);
          }}
        />
        <output htmlFor="anos">
          {anos} anos, {anos} anéis
        </output>
      </div>
    </div>
  );
}
