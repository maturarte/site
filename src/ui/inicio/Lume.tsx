"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { movimentoReduzido } from "@/ui/comum/ganchos";
import css from "./Manifesto.module.css";

/** A leitura acende as palavras, uma a uma, conforme o parágrafo sobe na tela. */
export function Lume({ children }: { children: ReactNode }) {
  const frase = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = frase.current;
    if (!el) return;
    const palavras = [...el.children];
    let pedido = 0;
    const ler = () => {
      pedido = 0;
      const b = el.getBoundingClientRect();
      const t = movimentoReduzido() ? 1 : (innerHeight * 0.85 - b.top) / (b.height + innerHeight * 0.25);
      palavras.forEach((p, i) => p.classList.toggle(css.lida!, i / palavras.length < t));
    };
    const pedir = () => {
      pedido ||= requestAnimationFrame(ler);
    };
    ler();
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", pedir);
    return () => {
      cancelAnimationFrame(pedido);
      removeEventListener("scroll", pedir);
      removeEventListener("resize", pedir);
    };
  }, []);

  return (
    <p ref={frase} className={`d ${css.frase}`}>
      {children}
    </p>
  );
}
