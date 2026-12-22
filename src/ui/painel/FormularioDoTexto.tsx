"use client";

import type { Route } from "next";
import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState, useTransition, type ChangeEvent, type FormEvent } from "react";
import type { Leitura } from "@/dominio/leitura";
import { TITULO_MAXIMO, type CampoDoTexto, type ErrosDoTexto } from "@/dominio/painel";
import css from "./Painel.module.css";

type Estado = { erros?: ErrosDoTexto; geral?: string };
type Busca = { ok: true; dados: { titulo: string | null; capa: string | null; data: string | null } } | { ok: false; erro: string };

type Props = {
  texto: Leitura | null;
  hostDoSubstack: string | null;
  salvar: (anterior: Estado, dados: FormData) => Promise<Estado>;
  buscar: (link: string) => Promise<Busca>;
};

/** Adicionar ou editar um texto. "Buscar dados" lê título, capa e data no Substack; tudo pode ser ajustado antes de salvar. */
export function FormularioDoTexto({ texto, hostDoSubstack, salvar, buscar }: Props) {
  const [estado, enviar, salvando] = useActionState(salvar, {});
  const [buscando, iniciarBusca] = useTransition();
  const [link, setLink] = useState(texto?.link ?? "");
  const [titulo, setTitulo] = useState(texto?.titulo ?? "");
  const [capa, setCapa] = useState(texto?.capa ?? "");
  const [data, setData] = useState(texto?.data ?? "");
  const [previa, setPrevia] = useState<string | null>(null);
  const [nomeDoArquivo, setNomeDoArquivo] = useState<string | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const arquivo = useRef<HTMLInputElement>(null);

  useEffect(() => () => void (previa && URL.revokeObjectURL(previa)), [previa]);

  const erros = estado.erros ?? {};
  const erro = (campo: CampoDoTexto) => erros[campo];
  const invalido = (campo: CampoDoTexto) => (erros[campo] ? true : undefined);
  const exemplo = hostDoSubstack ? `https://${hostDoSubstack}/p/...` : "https://maturarte.substack.com/p/...";

  function buscarDados() {
    setAviso(null);
    iniciarBusca(async () => {
      const r = await buscar(link);
      if (!r.ok) return setAviso({ tipo: "erro", texto: r.erro });
      if (r.dados.titulo) setTitulo(r.dados.titulo);
      if (r.dados.capa && !previa) setCapa(r.dados.capa);
      if (r.dados.data) setData(r.dados.data);
      const achou = [r.dados.titulo && "título", r.dados.capa && "capa", r.dados.data && "data"].filter(Boolean);
      setAviso(achou.length ? { tipo: "ok", texto: `Preenchido pelo Substack: ${achou.join(", ")}. Confira antes de salvar.` } : { tipo: "erro", texto: "O Substack não informou título nem capa. Preencha à mão." });
    });
  }

  function escolherArquivo(evento: ChangeEvent<HTMLInputElement>) {
    const escolhido = evento.target.files?.[0];
    setPrevia(escolhido ? URL.createObjectURL(escolhido) : null);
    setNomeDoArquivo(escolhido?.name ?? null);
  }

  function tirarCapa() {
    setCapa("");
    setPrevia(null);
    setNomeDoArquivo(null);
    if (arquivo.current) arquivo.current.value = "";
  }

  // Envio manual: com action direto no form, o React limparia o arquivo escolhido quando a validação devolve erro.
  function enviarFormulario(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    startTransition(() => enviar(dados));
  }

  const imagem = previa ?? (capa || null);

  return (
    <section id="formulario" className={css.colunaDoFormulario} aria-labelledby="formulario-t">
      <h2 id="formulario-t">{texto ? "Editar texto" : "Adicionar texto"}</h2>
      <form className={css.form} action={enviar} onSubmit={enviarFormulario} noValidate>
        {texto && <input type="hidden" name="id" value={texto.id} />}
        <input type="hidden" name="capa" value={previa ? "" : capa} />

        <label className={css.campo}>
          Link do Substack
          <span className={css.linhaComBotao}>
            <input
              type="url"
              name="link"
              required
              inputMode="url"
              placeholder={exemplo}
              value={link}
              onChange={(e) => setLink(e.target.value)}
              aria-invalid={invalido("link")}
              aria-describedby="ajuda-link erro-link"
            />
            <button type="button" className={css.botaoDeLado} onClick={buscarDados} disabled={buscando || !link.trim()}>
              {buscando ? "Buscando…" : "Buscar dados"}
            </button>
          </span>
        </label>
        <p id="ajuda-link" className={css.ajuda}>
          Só aceita links do Substack da Maturarte. Título, data e capa vêm preenchidos.
        </p>
        {erro("link") && (
          <p id="erro-link" className={css.erroDoCampo}>
            {erro("link")}
          </p>
        )}
        {aviso && (
          <p role="status" className={aviso.tipo === "ok" ? css.aviso : css.alerta}>
            {aviso.texto}
          </p>
        )}

        <div className={css.capa}>
          {imagem ? (
            // Prévia local (blob:) ou capa já conferida; sempre em preto e branco, como no site.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imagem} alt="Prévia da capa, em preto e branco como no site" referrerPolicy="no-referrer" />
          ) : (
            "Sem capa: o site desenha uma gravura a partir do título"
          )}
        </div>
        {imagem && (
          <button type="button" className={css.tirarCapa} onClick={tirarCapa}>
            Tirar a capa
          </button>
        )}

        <label className={css.campo}>
          Título
          <input
            type="text"
            name="titulo"
            required
            maxLength={TITULO_MAXIMO}
            value={titulo}
            onChange={(e) => setTitulo(e.target.value)}
            aria-invalid={invalido("titulo")}
            aria-describedby="erro-titulo"
          />
        </label>
        {erro("titulo") && (
          <p id="erro-titulo" className={css.erroDoCampo}>
            {erro("titulo")}
          </p>
        )}

        <div className={css.duas}>
          <label className={css.campo}>
            Data
            <input type="date" name="data" value={data} onChange={(e) => setData(e.target.value)} aria-invalid={invalido("data")} aria-describedby="erro-data" />
          </label>
          <div className={css.campo}>
            <span id="rotulo-capa">{imagem ? "Trocar capa" : "Capa"}</span>
            <div className={css.arquivo}>
              <label className={css.escolher}>
                Escolher imagem
                <input
                  ref={arquivo}
                  type="file"
                  name="arquivo"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={escolherArquivo}
                  aria-labelledby="rotulo-capa"
                  aria-invalid={invalido("capa")}
                  aria-describedby="ajuda-capa erro-capa"
                />
              </label>
              {nomeDoArquivo && <span className={css.nomeDoArquivo}>{nomeDoArquivo}</span>}
            </div>
          </div>
        </div>
        <p id="ajuda-capa" className={css.ajuda}>
          JPG, PNG ou WebP, até 2 MB. No site, toda capa aparece em preto e branco.
        </p>
        {erro("data") && (
          <p id="erro-data" className={css.erroDoCampo}>
            {erro("data")}
          </p>
        )}
        {erro("capa") && (
          <p id="erro-capa" className={css.erroDoCampo}>
            {erro("capa")}
          </p>
        )}

        <label className={css.marcar}>
          <input type="checkbox" name="visivel" value="sim" defaultChecked={texto?.visivel ?? true} />
          Visível no site
        </label>

        {estado.geral && (
          <p role="alert" className={css.alerta}>
            {estado.geral}
          </p>
        )}

        <div className={css.acoes}>
          <button type="submit" className={css.botaoAmarelo} disabled={salvando}>
            {salvando ? "Salvando…" : "Salvar texto"}
          </button>
          {texto ? (
            <Link className={css.botaoClaro} href={"/painel" as Route}>
              Cancelar
            </Link>
          ) : (
            <button
              type="reset"
              className={css.botaoClaro}
              onClick={() => {
                setLink("");
                setTitulo("");
                setData("");
                tirarCapa();
                setAviso(null);
              }}
            >
              Limpar
            </button>
          )}
        </div>
      </form>
    </section>
  );
}
