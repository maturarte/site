"use client";

import { useEffect, useRef } from "react";
import { movimentoReduzido } from "@/ui/comum/ganchos";
import { CAMINHO_DA_GOTA } from "@/ui/gravura/geometria";
import css from "./Abertura.module.css";

/**
 * A gota amarela nasce no centro da gravura de anéis, segue a leitura
 * e cobre a tela quando a pessoa chega à newsletter. Com movimento reduzido, fica parada.
 */
export function Gota() {
  const gota = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const G = gota.current;
    const aneis = document.getElementById("aneis");
    const newsletter = document.getElementById("newsletter");
    if (!G || !aneis || !newsletter) return;

    let origem: [number, number, number] = [0, 0, 1];
    let fim = 1;
    let pedido = 0;

    const medir = () => {
      const b = aneis.getBoundingClientRect();
      origem = [b.left + b.width / 2, b.top + scrollY + b.height / 2, ((b.width / 600) * 19) / 86];
      fim = Math.max(1, newsletter.offsetTop - innerHeight * 0.55);
    };

    const pintar = () => {
      pedido = 0;
      const [ox, oy, os] = origem;
      const W = innerWidth;
      const H = innerHeight;
      const y = scrollY;
      if (movimentoReduzido()) {
        G.style.transform = `translate(${ox}px,${oy - y}px) scale(${os / 8})`;
      } else {
        const q = Math.min(1, y / fim);
        const k = Math.min(1, y / (H * 1.1));
        const e = k * k * (3 - 2 * k);
        const cheio = (Math.hypot(W, H) / 2 / 78) * 1.25;
        const c = Math.max(0, (q - 0.6) / 0.4);
        const px = W * (0.86 - 0.36 * c);
        const py = H * (0.62 - 0.12 * c);
        const s = os + (W < 860 ? 0.35 : 0.75) * e + cheio * Math.pow(q, 6);
        G.style.transform = `translate(${ox + (px - ox) * e}px,${(oy - y) * (1 - e) + py * e}px) rotate(${q * 80}deg) scale(${s / 8})`;
      }
      G.dataset.pronta = "";
    };

    const pedir = () => {
      pedido ||= requestAnimationFrame(pintar);
    };
    const tudo = () => {
      medir();
      pintar();
    };

    const observador = new ResizeObserver(() => {
      medir();
      pedir();
    });
    observador.observe(document.body);
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", tudo);
    addEventListener("load", tudo);
    void document.fonts?.ready.then(tudo);
    tudo();
    return () => {
      cancelAnimationFrame(pedido);
      observador.disconnect();
      removeEventListener("scroll", pedir);
      removeEventListener("resize", tudo);
      removeEventListener("load", tudo);
    };
  }, []);

  return (
    <svg ref={gota} className={css.gota} viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
      <path d={CAMINHO_DA_GOTA} />
    </svg>
  );
}
