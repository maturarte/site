"use client";

import { useEffect, useRef, type ReactNode } from "react";
import css from "./Politica.module.css";

/**
 * Janela lateral com a política. Qualquer link com data-politica a abre;
 * sem JavaScript, o mesmo link leva à página /privacidade.
 */
export function Politica({ children }: { children: ReactNode }) {
  const janela = useRef<HTMLDialogElement>(null);
  const folha = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const abrir = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest("[data-politica]")) return;
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      janela.current?.showModal();
      if (folha.current) folha.current.scrollTop = 0;
    };
    document.addEventListener("click", abrir);
    return () => document.removeEventListener("click", abrir);
  }, []);

  return (
    <dialog
      ref={janela}
      className={css.janela}
      aria-labelledby="pol-t"
      onClick={(e) => {
        if (e.target === e.currentTarget || (e.target instanceof Element && e.target.closest("[data-fechar]"))) janela.current?.close();
      }}
    >
      <div ref={folha} className={css.folha}>
        <div className={css.topo}>
          <p className="dica">Texto de exemplo para a equipe revisar com quem cuida da parte jurídica.</p>
          <button type="button" className="acao sobre-tinta" data-fechar>
            Fechar
          </button>
        </div>
        {children}
        <p className={css.fim}>
          <button type="button" className="acao" data-fechar>
            Entendi
          </button>
        </p>
      </div>
    </dialog>
  );
}
