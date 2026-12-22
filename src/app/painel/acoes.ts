"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { entrarNoPainel } from "@/aplicacao/entrar-no-painel";
import { buscarNoSubstack, excluirTexto, moverNaLista, mostrarOuOcultar, salvarTexto, type ResultadoDaBusca } from "@/aplicacao/gerir-textos";
import { MARCA_DAS_LEITURAS } from "@/app/dados";
import { IMAGEM_NO_MAXIMO } from "@/dominio/imagem";
import type { ErrosDoTexto } from "@/dominio/painel";
import { lerAmbienteDoPainel } from "@/infra/ambiente";
import { dependenciasDosTextos, tentativasDoPainel } from "@/infra/montar";
import { conferenciaArgon2, gerarHashDaSenha, SENHA_MINIMA } from "@/infra/senha";
import { novoSegredo } from "@/infra/sessao";
import { chaveDoVisitante, encerrarSessao, exigirSessao, iniciarSessao } from "./sessao";

/**
 * Ações do painel. Cada uma confere a sessão por conta própria: nenhuma confia na página que a chamou.
 * O registro anota a ação e o texto, nunca dados de quem entrou.
 */

const texto = (valor: FormDataEntryValue | null, maximo = 2048) => (typeof valor === "string" ? valor.slice(0, maximo) : "");
const ID = /^[a-z0-9-]{1,64}$/;

export type EstadoDaEntrada = { erro?: string };

export async function entrar(_anterior: EstadoDaEntrada, dados: FormData): Promise<EstadoDaEntrada> {
  const ambiente = lerAmbienteDoPainel();
  if (ambiente.situacao !== "pronto") return { erro: "O painel ainda não está configurado." };
  const senha = texto(dados.get("senha"), 256);
  const resultado = await entrarNoPainel(
    { senha, chave: await chaveDoVisitante(ambiente.segredo), agora: Date.now() },
    { conferencia: conferenciaArgon2(ambiente.hashDaSenha), tentativas: tentativasDoPainel() },
  );
  if (resultado.resultado === "pausa") {
    console.warn("Painel: entrada em pausa depois de muitas tentativas.");
    return { erro: `Muitas tentativas. Tente de novo em ${resultado.minutos} ${resultado.minutos === 1 ? "minuto" : "minutos"}.` };
  }
  if (resultado.resultado === "senha-errada") {
    const r = resultado.restam;
    return { erro: `Senha incorreta. ${r === 1 ? "Resta 1 tentativa" : `Restam ${r} tentativas`} antes de uma pausa de 15 minutos.` };
  }
  await iniciarSessao(ambiente.segredo, ambiente.hashDaSenha);
  console.info("Painel: entrada.");
  redirect("/painel");
}

export async function sair(): Promise<void> {
  await encerrarSessao();
  redirect("/painel/entrar");
}

export type EstadoDosCodigos = { erro?: string; hash?: string; segredo?: string };

/**
 * Só enquanto o painel não tem senha: transforma a senha escolhida no hash e sorteia a chave da sessão.
 * Nada é gravado. Quem configura cola os dois valores na Netlify e publica de novo.
 */
export async function gerarCodigos(_anterior: EstadoDosCodigos, dados: FormData): Promise<EstadoDosCodigos> {
  if (lerAmbienteDoPainel().situacao !== "sem-senha") return { erro: "O painel já tem senha. Para trocar, apague ADMIN_PASSWORD_HASH na Netlify e publique de novo." };
  const senha = texto(dados.get("senha"), 256);
  const confirmacao = texto(dados.get("confirmacao"), 256);
  if (senha.length < SENHA_MINIMA) return { erro: `A senha precisa de pelo menos ${SENHA_MINIMA} caracteres.` };
  if (senha.length > 128) return { erro: "A senha pode ter até 128 caracteres." };
  if (senha !== confirmacao) return { erro: "As duas senhas não são iguais." };
  return { hash: await gerarHashDaSenha(senha), segredo: novoSegredo() };
}

export async function buscarDados(link: string): Promise<ResultadoDaBusca> {
  await exigirSessao();
  const { fonte, hostDoSubstack } = dependenciasDosTextos();
  return buscarNoSubstack(String(link).slice(0, 2048), { fonte, hostDoSubstack });
}

export type EstadoDoTexto = { erros?: ErrosDoTexto; geral?: string };

export async function salvar(_anterior: EstadoDoTexto, dados: FormData): Promise<EstadoDoTexto> {
  await exigirSessao();
  const id = texto(dados.get("id"), 64);
  if (id && !ID.test(id)) return { geral: "Texto não encontrado." };

  const enviado = dados.get("arquivo");
  let arquivo: Uint8Array | null = null;
  if (enviado instanceof File && enviado.size > 0) {
    if (enviado.size > IMAGEM_NO_MAXIMO) return { erros: { capa: "A capa pode ter até 2 MB." } };
    arquivo = new Uint8Array(await enviado.arrayBuffer());
  }

  const resultado = await salvarTexto(
    {
      ...(id ? { id } : {}),
      campos: { link: texto(dados.get("link")), titulo: texto(dados.get("titulo"), 400), capa: texto(dados.get("capa")), data: texto(dados.get("data"), 10), visivel: texto(dados.get("visivel"), 3) },
      arquivo,
    },
    dependenciasDosTextos(),
  );
  if (!resultado.ok) return { erros: resultado.erros, ...(resultado.geral ? { geral: resultado.geral } : {}) };

  updateTag(MARCA_DAS_LEITURAS);
  console.info(`Painel: texto ${id ? "editado" : "adicionado"} (${resultado.leitura.id}).`);
  redirect(`/painel?feito=${id ? "editado" : "adicionado"}`);
}

function idDoFormulario(dados: FormData): string | null {
  const id = texto(dados.get("id"), 64);
  return ID.test(id) ? id : null;
}

export async function mover(dados: FormData): Promise<void> {
  await exigirSessao();
  const id = idDoFormulario(dados);
  if (!id) return;
  await moverNaLista(id, texto(dados.get("direcao"), 8) === "subir" ? -1 : 1, dependenciasDosTextos());
  updateTag(MARCA_DAS_LEITURAS);
  console.info(`Painel: ordem alterada (${id}).`);
}

export async function alternar(dados: FormData): Promise<void> {
  await exigirSessao();
  const id = idDoFormulario(dados);
  if (!id) return;
  await mostrarOuOcultar(id, dependenciasDosTextos());
  updateTag(MARCA_DAS_LEITURAS);
  console.info(`Painel: visibilidade alterada (${id}).`);
}

export async function excluir(dados: FormData): Promise<void> {
  await exigirSessao();
  const id = idDoFormulario(dados);
  if (!id) return;
  await excluirTexto(id, dependenciasDosTextos());
  updateTag(MARCA_DAS_LEITURAS);
  console.info(`Painel: texto excluído (${id}).`);
  redirect("/painel?feito=excluido");
}
