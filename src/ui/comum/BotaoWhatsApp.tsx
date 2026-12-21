"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { WHATSAPP } from "@/config/publico";
import { linkDoWhatsApp } from "@/dominio/whatsapp";
import { SimboloWhatsApp } from "./icones";
import { usePonte } from "./Ponte";
import { MENSAGEM_POR_SECAO, secaoAtual } from "./secoes";
import css from "./BotaoWhatsApp.module.css";

const LEMBRETE = "wa-falou";

/** Algo cobre a faixa de baixo da tela, onde o botão fica? */
function cobre(el: Element | null, de: number, ate: number): boolean {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.height > 0 && r.top < de && r.bottom > ate;
}

function deveSumir(): boolean {
  const H = innerHeight;
  const estreito = innerWidth <= 860 || H <= 500;
  const formulario = document.getElementById("carta");
  const newsletter = document.getElementById("news");
  const sobreFormulario =
    estreito &&
    ((formulario !== null && !formulario.hidden && cobre(formulario, H * 0.8, H * 0.8)) ||
      (newsletter !== null && newsletter.getBoundingClientRect().top < H * 0.8) ||
      [...document.querySelectorAll("[data-wa-desvia]")].some((el) => cobre(el, H - 18, H - 90)));
  // Na conversa, a própria seção já oferece o WhatsApp.
  return sobreFormulario || cobre(document.getElementById("conversa"), H * 0.8, H * 0.2);
}

/**
 * Botão flutuante: aparece depois da abertura, se apresenta uma vez e leva a mensagem da seção.
 * Sem número confirmado, leva ao formulário.
 */
export function BotaoWhatsApp() {
  const ponte = usePonte();
  const [visivel, setVisivel] = useState(false);
  const [fala, setFala] = useState(false);
  const falou = useRef(false);

  useEffect(() => {
    try {
      falou.current = localStorage.getItem(LEMBRETE) === "1";
    } catch {
      falou.current = false;
    }
    let pedido = 0;
    let silencio: ReturnType<typeof setTimeout> | undefined;
    const olhar = () => {
      pedido = 0;
      const passou = scrollY > innerHeight * 0.7;
      setVisivel(passou && !deveSumir());
      if (passou && !falou.current) {
        falou.current = true;
        try {
          localStorage.setItem(LEMBRETE, "1");
        } catch {
          /* navegação privada: só não lembra */
        }
        setFala(true);
        silencio = setTimeout(() => setFala(false), 6000);
      }
    };
    const pedir = () => {
      pedido ||= requestAnimationFrame(olhar);
    };
    pedir();
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", pedir);
    return () => {
      cancelAnimationFrame(pedido);
      clearTimeout(silencio);
      removeEventListener("scroll", pedir);
      removeEventListener("resize", pedir);
    };
  }, []);

  const levarMensagem = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!WHATSAPP) return;
    const secao = secaoAtual();
    e.currentTarget.href = linkDoWhatsApp(WHATSAPP, (secao && MENSAGEM_POR_SECAO[secao]) || ponte.mensagemMontada());
  };

  const destino = WHATSAPP ? { href: linkDoWhatsApp(WHATSAPP, MENSAGEM_POR_SECAO.contato!), target: "_blank", rel: "noopener noreferrer" } : { href: "/#contato" };

  return (
    <aside aria-label="Contato rápido" data-fora-do-menu>
      <a
        {...destino}
        className={`${css.wa} ${visivel ? "" : css.fora} ${fala ? css.fala : ""}`}
        aria-label={WHATSAPP ? "Fale com a gente pelo WhatsApp" : "Fale com a gente"}
        tabIndex={visivel ? undefined : -1}
        onClick={levarMensagem}
      >
        <span>Fale com a gente</span>
        <i>
          <SimboloWhatsApp />
        </i>
      </a>
    </aside>
  );
}
