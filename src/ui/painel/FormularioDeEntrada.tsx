"use client";

import { useActionState, useState } from "react";
import { IconeOlho, IconeOlhoFechado } from "./icones";
import css from "./Painel.module.css";

type Estado = { erro?: string };

export function FormularioDeEntrada({ acao }: { acao: (anterior: Estado, dados: FormData) => Promise<Estado> }) {
  const [estado, enviar, enviando] = useActionState(acao, {});
  const [mostrar, setMostrar] = useState(false);
  return (
    <form className={css.form} action={enviar}>
      <label className={css.campo}>
        Senha
        <span className={css.comBotao}>
          <input
            type={mostrar ? "text" : "password"}
            name="senha"
            autoComplete="current-password"
            required
            maxLength={256}
            aria-invalid={estado.erro ? true : undefined}
            aria-describedby={estado.erro ? "erro-entrada" : undefined}
          />
          <button type="button" className={css.olho} onClick={() => setMostrar((m) => !m)} aria-label={mostrar ? "Esconder senha" : "Mostrar senha"} aria-pressed={mostrar}>
            {mostrar ? <IconeOlhoFechado /> : <IconeOlho />}
          </button>
        </span>
      </label>
      {estado.erro && (
        <p id="erro-entrada" role="alert" className={css.alerta}>
          {estado.erro}
        </p>
      )}
      <button className={css.botao} type="submit" disabled={enviando}>
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
