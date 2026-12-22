"use client";

import { useActionState, useState } from "react";
import css from "./Painel.module.css";

type Estado = { erro?: string; hash?: string; segredo?: string };

function Codigo({ rotulo, valor }: { rotulo: string; valor: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <div className={css.codigo}>
      <strong>{rotulo}</strong>
      <code>{valor}</code>
      <button
        type="button"
        className={css.botaoClaro}
        onClick={async () => {
          await navigator.clipboard.writeText(valor);
          setCopiado(true);
        }}
      >
        {copiado ? "Copiado" : "Copiar"}
      </button>
    </div>
  );
}

/**
 * Primeira configuração: a pessoa escolhe a senha e recebe os dois valores para colar na Netlify.
 * Nada fica guardado no site; sem esses valores na Netlify, ninguém entra.
 */
export function ConfigurarSenha({ acao }: { acao: (anterior: Estado, dados: FormData) => Promise<Estado> }) {
  const [estado, enviar, enviando] = useActionState(acao, {});
  if (estado.hash && estado.segredo) {
    return (
      <div className={css.form}>
        <p className={css.aviso}>Pronto. Agora é com a Netlify: a senha só passa a valer depois destes passos.</p>
        <ol className={css.passos}>
          <li>
            Na Netlify, abra o projeto e vá em <b>Manage</b>, depois <b>Keys and secrets</b>.
          </li>
          <li>
            Crie a variável <b>ADMIN_PASSWORD_HASH</b> com o primeiro valor e a <b>SESSION_SECRET</b> com o segundo. Marque <b>Contains secret values</b>.
          </li>
          <li>Publique o site de novo. Depois disso, esta tela vira a de entrada.</li>
        </ol>
        <Codigo rotulo="ADMIN_PASSWORD_HASH" valor={estado.hash} />
        <Codigo rotulo="SESSION_SECRET" valor={estado.segredo} />
        <p className={css.ajuda}>Guarde a senha num lugar seguro. Estes valores não revelam a senha, e o site não guarda nenhum dos dois.</p>
      </div>
    );
  }
  return (
    <form className={css.form} action={enviar}>
      <label className={css.campo}>
        Escolha a senha do painel
        <input type="password" name="senha" autoComplete="new-password" required minLength={12} maxLength={128} />
      </label>
      <p className={css.ajuda}>Pelo menos 12 caracteres. Uma frase curta e fácil de lembrar funciona bem.</p>
      <label className={css.campo}>
        Repita a senha
        <input type="password" name="confirmacao" autoComplete="new-password" required minLength={12} maxLength={128} />
      </label>
      {estado.erro && (
        <p role="alert" className={css.alerta}>
          {estado.erro}
        </p>
      )}
      <button className={css.botao} type="submit" disabled={enviando}>
        {enviando ? "Gerando…" : "Gerar os códigos"}
      </button>
    </form>
  );
}
