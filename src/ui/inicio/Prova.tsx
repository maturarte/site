"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { movimentoReduzido } from "@/ui/comum/ganchos";
import css from "./Fazemos.module.css";

/**
 * A prova de cada ofício se faz quando chega à tela: o rascunho se corrige, o traço se desenha.
 * Sem JavaScript ou com movimento reduzido, já aparece pronta.
 */
export function Prova({ como = "div", children }: { como?: "div" | "p"; children: ReactNode }) {
  // Serve tanto para <p> quanto para <div>.
  const el = useRef<HTMLDivElement & HTMLParagraphElement>(null);

  useEffect(() => {
    const alvo = el.current;
    if (!alvo || movimentoReduzido() || !("IntersectionObserver" in window)) return;
    alvo.classList.add(css.espera!);
    const io = new IntersectionObserver(
      (vistos) => {
        if (vistos.some((v) => v.isIntersecting)) {
          alvo.classList.remove(css.espera!);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(alvo);
    return () => io.disconnect();
  }, []);

  return como === "p" ? (
    <p ref={el} className={css.prova}>
      {children}
    </p>
  ) : (
    <div ref={el} className={css.prova}>
      {children}
    </div>
  );
}
