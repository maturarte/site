"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { WHATSAPP, INSTAGRAM } from "@/config/publico";
import { linkDoWhatsApp } from "@/dominio/whatsapp";
import { CAMINHO_DA_GOTA } from "@/ui/gravura/geometria";
import { SimboloWhatsApp } from "./icones";
import { LogoComMancha } from "./Logo";
import { ITEM_DO_MENU_POR_SECAO, MENSAGEM_POR_SECAO, secaoAtual } from "./secoes";
import css from "./Cabecalho.module.css";

const ITENS = [
  { alvo: "manifesto", titulo: "Sobre", descricao: "Quem somos e no que acreditamos" },
  { alvo: "fazemos", titulo: "O que fazemos", descricao: "Literatura, artes visuais e projetos" },
  { alvo: "parceiros", titulo: "Para parceiros", descricao: "Uma carta para quem patrocina cultura" },
  { alvo: "leituras", titulo: "Conteúdos", descricao: "Textos para ler sem pressa" },
  { alvo: "contato", titulo: "Fale conosco", descricao: "Formulário, WhatsApp ou e-mail" },
] as const;

/** Enquanto o menu do celular está aberto, o resto da página fica fora de alcance. */
function travarPagina(travar: boolean) {
  document.documentElement.style.overflow = travar ? "hidden" : "";
  document.documentElement.toggleAttribute("data-menu-aberto", travar);
  for (const el of document.querySelectorAll<HTMLElement>("main, [data-fora-do-menu]")) el.inert = travar;
}

function ouvirRolagem(avisar: () => void) {
  addEventListener("scroll", avisar, { passive: true });
  return () => removeEventListener("scroll", avisar);
}

export function Cabecalho() {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const curto = useSyncExternalStore(
    ouvirRolagem,
    () => scrollY > 60,
    () => false,
  );
  const [aqui, setAqui] = useState<string | undefined>();
  const [atalho, setAtalho] = useState("/#contato");
  const botao = useRef<HTMLButtonElement>(null);

  const menu = useCallback((abrir: boolean) => {
    if (abrir) {
      const secao = secaoAtual();
      setAqui(secao && ITEM_DO_MENU_POR_SECAO[secao]);
      setAtalho(WHATSAPP ? linkDoWhatsApp(WHATSAPP, (secao && MENSAGEM_POR_SECAO[secao]) || MENSAGEM_POR_SECAO.contato!) : "/#contato");
    }
    setAberto(abrir);
    travarPagina(abrir);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      menu(false);
      botao.current?.focus();
    };
    const largo = matchMedia("(min-width: 861px)");
    const mudou = (e: MediaQueryListEvent) => e.matches && menu(false);
    addEventListener("keydown", tecla);
    largo.addEventListener("change", mudou);
    return () => {
      removeEventListener("keydown", tecla);
      largo.removeEventListener("change", mudou);
    };
  }, [aberto, menu]);

  useEffect(() => () => travarPagina(false), []);

  const nosTextos = caminho === "/textos";

  return (
    <header className={`${css.cabecalho} ${curto ? css.curto : ""}`}>
      <Link className={css.marca} href="/" aria-label="Maturarte, início" onClick={() => menu(false)}>
        <LogoComMancha />
      </Link>
      <button ref={botao} type="button" className={css.abrir} aria-expanded={aberto} aria-controls="menu" onClick={() => menu(!aberto)}>
        <i aria-hidden="true" />
        <span>{aberto ? "Fechar" : "Menu"}</span>
      </button>
      <nav id="menu" aria-label="Principal" className={`${css.menu} ${aberto ? css.aberto : ""}`}>
        <ul className={css.lista}>
          {ITENS.map((item, k) => {
            const atual = nosTextos && item.alvo === "leituras" ? "page" : aberto && aqui === item.alvo ? "location" : undefined;
            return (
              <li key={item.alvo} style={{ "--k": k } as CSSProperties}>
                <Link className={item.alvo === "contato" ? css.fale : undefined} href={`/#${item.alvo}`} aria-current={atual} onClick={() => menu(false)}>
                  <b className={css.numero} aria-hidden="true">
                    {String(k + 1).padStart(2, "0")}
                  </b>
                  <span className={css.titulo}>{item.titulo}</span>
                  <small>{item.descricao}</small>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className={css.pe}>
          <p>Prefere conversar agora?</p>
          <a className={css.atalho} href={atalho} {...(WHATSAPP ? { target: "_blank", rel: "noopener noreferrer" } : {})} onClick={() => menu(false)}>
            <i aria-hidden="true">
              <SimboloWhatsApp />
            </i>
            <span>Fale com a gente pelo WhatsApp</span>
          </a>
          <a href={INSTAGRAM.url} rel="noopener noreferrer">
            Instagram {INSTAGRAM.nome}
          </a>
        </div>
        <svg className={css.gotaDoMenu} viewBox="-100 -100 200 200" aria-hidden="true" focusable="false">
          <path d={CAMINHO_DA_GOTA} />
        </svg>
      </nav>
    </header>
  );
}
