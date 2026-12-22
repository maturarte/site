import "server-only";
import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { lerAmbienteDoPainel } from "@/infra/ambiente";
import { abrirSessao, DURACAO_DA_SESSAO_MS, selarSessao, type Sessao } from "@/infra/sessao";

/** __Host-: só HTTPS, só este domínio, caminho "/". Ninguém de outro subdomínio consegue escrever esse cookie. */
const COOKIE = "__Host-maturarte-painel";

/** A sessão vale se o cookie abre com a chave atual e é da senha atual. Toda página e toda ação do painel passa por aqui. */
export async function sessaoAtual(): Promise<Sessao | null> {
  // Tudo aqui é da visita: nada é decidido no build, quando as variáveis ainda não existem, e o relógio é o do pedido.
  await connection();
  const selo = (await cookies()).get(COOKIE)?.value;
  const ambiente = lerAmbienteDoPainel();
  if (ambiente.situacao !== "pronto") return null;
  return abrirSessao(selo, ambiente.segredo, ambiente.hashDaSenha);
}

export async function exigirSessao(): Promise<Sessao> {
  const sessao = await sessaoAtual();
  if (!sessao) redirect("/painel/entrar");
  return sessao;
}

export async function iniciarSessao(segredo: string, hashDaSenha: string): Promise<void> {
  const vence = Date.now() + DURACAO_DA_SESSAO_MS;
  (await cookies()).set(COOKIE, selarSessao({ vence }, segredo, hashDaSenha), {
    httpOnly: true,
    secure: true,
    sameSite: "strict",
    path: "/",
    maxAge: DURACAO_DA_SESSAO_MS / 1000,
  });
}

export async function encerrarSessao(): Promise<void> {
  (await cookies()).delete({ name: COOKIE, path: "/", secure: true, httpOnly: true, sameSite: "strict" });
}

/** Chave da trava de tentativas: o IP embaralhado com a chave do site, para não guardar IP em texto. */
export async function chaveDoVisitante(segredo: string): Promise<string> {
  const h = await headers();
  const ip = h.get("x-nf-client-connection-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  return createHash("sha256").update(`${segredo}:${ip}`).digest("base64url").slice(0, 32);
}
