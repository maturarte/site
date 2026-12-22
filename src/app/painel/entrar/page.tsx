import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { lerAmbienteDoPainel } from "@/infra/ambiente";
import { LogoComMancha } from "@/ui/comum/Logo";
import { ConfigurarSenha } from "@/ui/painel/ConfigurarSenha";
import { FormularioDeEntrada } from "@/ui/painel/FormularioDeEntrada";
import css from "@/ui/painel/Painel.module.css";
import { entrar, gerarCodigos } from "../acoes";
import { sessaoAtual } from "../sessao";

export const metadata: Metadata = { title: "Entrar" };

export default function Entrar() {
  return (
    <main className={css.centro}>
      <Suspense fallback={<div className={css.cartao} aria-busy="true" />}>
        <Entrada />
      </Suspense>
    </main>
  );
}

/** A configuração é lida a cada visita: a senha muda na Netlify, não no código. */
async function Entrada() {
  await connection();
  if (await sessaoAtual()) redirect("/painel");
  const ambiente = lerAmbienteDoPainel();

  if (ambiente.situacao === "sem-senha") {
    return (
      <div className={`${css.cartao} ${css.largo}`}>
        <span className={css.marca}>
          <LogoComMancha />
        </span>
        <div className={css.intro}>
          <h1>Configurar o painel</h1>
          <p>O painel ainda não tem senha. Escolha uma e siga os passos para ativá-la na Netlify.</p>
        </div>
        <ConfigurarSenha acao={gerarCodigos} />
      </div>
    );
  }

  return (
    <div className={css.cartao}>
      <span className={css.marca}>
        <LogoComMancha />
      </span>
      <div className={css.intro}>
        <h1>Entrar no painel</h1>
        <p>Área restrita da equipe Maturarte.</p>
      </div>
      {ambiente.situacao === "incompleto" ? (
        <p role="alert" className={css.alerta}>
          O painel está com a configuração incompleta: {ambiente.falta}
        </p>
      ) : (
        <FormularioDeEntrada acao={entrar} />
      )}
      <p className={css.rodapeDoCartao}>Esqueceu a senha? Fale com o responsável técnico do site.</p>
    </div>
  );
}
