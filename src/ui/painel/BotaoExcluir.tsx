"use client";

import { useState } from "react";
import { IconeLixeira } from "./icones";
import css from "./Painel.module.css";

/** Excluir pede confirmação na própria linha. Ocultar é o caminho sem volta zero. */
export function BotaoExcluir({ id, titulo, acao }: { id: string; titulo: string; acao: (dados: FormData) => Promise<void> }) {
  const [perguntando, setPerguntando] = useState(false);
  if (!perguntando) {
    return (
      <button type="button" className={css.icone} aria-label={`Excluir ${titulo}`} title="Excluir" onClick={() => setPerguntando(true)}>
        <IconeLixeira />
      </button>
    );
  }
  return (
    <form action={acao} className={css.confirmar}>
      <input type="hidden" name="id" value={id} />
      <span>Excluir?</span>
      <button type="submit" className={css.sim} autoFocus>
        Sim, excluir
      </button>
      <button type="button" onClick={() => setPerguntando(false)}>
        Não
      </button>
    </form>
  );
}
