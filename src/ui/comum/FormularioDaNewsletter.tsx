"use client";

import { useRef, useState, type FormEvent } from "react";
import { emailValido } from "@/dominio/email";
import css from "./Newsletter.module.css";

type Problema = { campo: "nome" | "email" | "ok"; texto: string };

const RESPOSTAS = {
  enviado: "Pronto, você está na lista. As novidades da Maturarte chegam no seu e-mail.",
  limite: "Hoje chegaram mais pedidos do que conseguimos receber. Tente de novo amanhã, por favor.",
  falha: "Não conseguimos inscrever você agora. Confira a conexão e tente de novo em instantes.",
} as const;

export function FormularioDaNewsletter() {
  const [resposta, setResposta] = useState("");
  const [invalidos, setInvalidos] = useState<Set<Problema["campo"]>>(new Set());
  const [enviando, setEnviando] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dados = new FormData(e.currentTarget);
    const nome = String(dados.get("nome") ?? "").trim();
    const email = String(dados.get("email") ?? "").trim();
    const aceite = dados.get("aceite") === "sim";
    const problemas: Problema[] = [
      ...(nome ? [] : [{ campo: "nome", texto: "escreva o seu nome" } as const]),
      ...(emailValido(email) ? [] : [{ campo: "email", texto: "confira o e-mail (exemplo: nome@email.com)" } as const]),
      ...(aceite ? [] : [{ campo: "ok", texto: "marque a caixa de autorização" } as const]),
    ];
    setInvalidos(new Set(problemas.map((p) => p.campo)));
    if (problemas.length) {
      setResposta(`Antes de enviar: ${problemas.map((p) => p.texto).join("; ")}.`);
      form.current?.querySelector<HTMLElement>(`#news-${problemas[0]!.campo}`)?.focus();
      return;
    }

    setEnviando(true);
    setResposta("Enviando…");
    try {
      const r = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, aceite, site: String(dados.get("site") ?? "") }),
      });
      if (r.ok) {
        form.current?.reset();
        setResposta(RESPOSTAS.enviado);
      } else {
        setResposta(r.status === 429 ? RESPOSTAS.limite : RESPOSTAS.falha);
      }
    } catch {
      setResposta(RESPOSTAS.falha);
    } finally {
      setEnviando(false);
    }
  }

  const invalido = (campo: Problema["campo"]) => (invalidos.has(campo) ? true : undefined);

  return (
    <form ref={form} id="news" className={css.form} noValidate onSubmit={enviar}>
      <label htmlFor="news-nome">
        Nome
        <input id="news-nome" name="nome" autoComplete="name" required maxLength={120} aria-invalid={invalido("nome")} />
      </label>
      <label htmlFor="news-email">
        E-mail
        <input id="news-email" name="email" type="email" autoComplete="email" required maxLength={254} aria-invalid={invalido("email")} />
      </label>
      <label className={css.ok} htmlFor="news-ok">
        <input id="news-ok" name="aceite" value="sim" type="checkbox" required aria-invalid={invalido("ok")} />
        <span>
          Quero receber e-mails da Maturarte e li a{" "}
          <a className="lk" href="/privacidade" data-politica>
            política de privacidade
          </a>
          .
        </span>
      </label>
      {/* isca para robôs: pessoas não veem nem preenchem */}
      <div className={css.isca} aria-hidden="true">
        <label htmlFor="news-site">Site</label>
        <input id="news-site" name="site" tabIndex={-1} autoComplete="off" />
      </div>
      <button className="acao sobre-tinta" disabled={enviando}>
        Quero receber
      </button>
      <p className={css.resposta} role="status">
        {resposta}
      </p>
    </form>
  );
}
