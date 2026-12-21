"use client";

import { useState } from "react";
import { WHATSAPP } from "@/config/publico";
import { ARTES, FASES, mensagemDaFrase, montarFrase, preposicao, type Arte, type Fase } from "@/dominio/frase";
import { linkDoWhatsApp } from "@/dominio/whatsapp";
import { usePonte } from "@/ui/comum/Ponte";
import css from "./Conversa.module.css";

const RESPOSTAS: Record<Fase, string> = {
  "quero começar": "O desejo já é o primeiro passo. A gente mostra o caminho, do primeiro portfólio ao primeiro projeto.",
  "quero voltar": "O que você já fez continua seu. A gente ajuda a retomar de onde parou.",
  "já tenho uma trajetória": "A gente ajuda a organizar o portfólio, escrever projetos e encontrar os editais certos.",
};

/** "Monte a primeira frase. A gente continua." A frase vira a mensagem do WhatsApp ou do formulário. */
export function Conversa() {
  const ponte = usePonte();
  const [fase, setFase] = useState<Fase>(FASES[0]);
  const [arte, setArte] = useState<Arte>(ARTES[0].nome);
  const [aviso, setAviso] = useState("");
  const frase = montarFrase(fase, arte);
  const mensagem = mensagemDaFrase(frase);

  const escolher = (novaFase: Fase, novaArte: Arte) => {
    setFase(novaFase);
    setArte(novaArte);
    setAviso("");
    ponte.definirMensagem(mensagemDaFrase(montarFrase(novaFase, novaArte)));
  };

  return (
    <section id="conversa" aria-labelledby="conversa-t">
      <h2 id="conversa-t" className={css.chamada}>
        Monte a primeira frase. A gente continua.
      </h2>
      <div className={`d ${css.frase}`}>
        Eu{" "}
        <select aria-label="Seu momento" value={fase} onChange={(e) => escolher(e.currentTarget.value as Fase, arte)}>
          {FASES.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>{" "}
        <span>{preposicao(fase, arte)}</span>{" "}
        <select aria-label="Sua arte" value={arte} onChange={(e) => escolher(fase, e.currentTarget.value as Arte)}>
          {ARTES.map((a) => (
            <option key={a.nome}>{a.nome}</option>
          ))}
        </select>
        .
      </div>
      <div className={css.previa}>
        <p className={css.resposta} aria-live="polite">
          {RESPOSTAS[fase]}
        </p>
        <p>
          Sua mensagem: <q aria-live="polite">{mensagem}</q>
        </p>
        <div className="duas" data-wa-desvia>
          {WHATSAPP ? (
            <a className="acao" href={linkDoWhatsApp(WHATSAPP, mensagem)} target="_blank" rel="noopener noreferrer">
              Enviar pelo WhatsApp <span className="sr">(abre em outra aba)</span>
            </a>
          ) : (
            <button type="button" className="acao" onClick={() => setAviso("O número do WhatsApp entra aqui assim que a equipe confirmar. Por enquanto, use o formulário.")}>
              Enviar pelo WhatsApp
            </button>
          )}{" "}
          <a
            className="acao sobre-tinta"
            href="#contato"
            onClick={() => ponte.prepararContato({ perfil: "artista", somenteSeVazio: true, mensagem: `${frase}.` })}
          >
            Prefiro o formulário
          </a>
        </div>
        <p role="status">{aviso}</p>
      </div>
    </section>
  );
}
