import type { CSSProperties } from "react";
import type { Perfil } from "@/dominio/perfil";
import { desenharSelo } from "./geometria";
import css from "./Selo.module.css";

/** O selo de cada pessoa: a frase escolhida dá a estrutura, as letras do nome fazem o resto. */
export function Selo({ perfil, nome, tracar = false, className }: { perfil: Perfil | ""; nome: string; tracar?: boolean; className?: string }) {
  const { nucleos, linhas } = desenharSelo(perfil, nome);
  return (
    <svg className={[css.selo, tracar ? css.tracando : "", className ?? ""].join(" ")} viewBox="-200 -200 400 400" aria-hidden="true" focusable="false">
      {nucleos.map((d) => (
        <path key={d} className={css.nucleo} d={d} />
      ))}
      {linhas.map((l, i) => (
        <path key={i} pathLength={1} d={l.d} style={{ "--i": i, strokeWidth: l.largura } as CSSProperties} />
      ))}
    </svg>
  );
}
