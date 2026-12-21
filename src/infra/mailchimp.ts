import { createHash } from "node:crypto";
import type { ListaDeContatos, PessoaNaLista, SituacaoNaLista } from "../aplicacao/portas";

/**
 * Lista de e-mails no Mailchimp, pela API de marketing (v3), sem SDK.
 * Inscrição direta: quem marcou a caixa entra como "subscribed", sem e-mail de confirmação.
 * Quem tinha saído da lista e pediu de novo volta como "pending" e confirma pelo e-mail, como o Mailchimp exige.
 * Campos da audiência: FNAME (padrão), WHATS e CIDADE (texto, criados na conta).
 * Perfil, faixa de idade e origem viram etiquetas, que o Mailchimp cria sozinho.
 */
export class ErroDaLista extends Error {
  constructor(
    readonly status: number,
    titulo: string,
  ) {
    super(`Mailchimp respondeu ${status}: ${titulo}`);
    this.name = "ErroDaLista";
  }
}

type Opcoes = { chave: string; lista: string; buscar?: typeof fetch; tempoMaximoMs?: number };

type Membro = { status?: string };

const etiqueta = (texto: string) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export function etiquetasDe(pessoa: PessoaNaLista): string[] {
  return [
    `origem-${pessoa.origem}`,
    ...(pessoa.perfil ? [`perfil-${pessoa.perfil}`] : []),
    ...(pessoa.faixa ? [`idade-${etiqueta(pessoa.faixa)}`] : []),
  ];
}

export function hashDoEmail(email: string): string {
  return createHash("md5").update(email.trim().toLowerCase()).digest("hex");
}

export function criarListaMailchimp({ chave, lista, buscar = fetch, tempoMaximoMs = 5000 }: Opcoes): ListaDeContatos {
  const centro = chave.split("-").pop();
  if (!centro || !/^[a-z]{2,4}\d{1,3}$/.test(centro)) throw new Error("Chave do Mailchimp sem o centro de dados.");
  const base = `https://${centro}.api.mailchimp.com/3.0/lists/${encodeURIComponent(lista)}/members/`;
  const autorizacao = `Basic ${Buffer.from(`maturarte:${chave}`).toString("base64")}`;

  async function pedir(caminho: string, metodo: "PUT" | "PATCH" | "POST", corpo: unknown): Promise<Response> {
    return buscar(base + caminho, {
      method: metodo,
      headers: { Authorization: autorizacao, "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(tempoMaximoMs),
    });
  }

  async function falha(resposta: Response): Promise<never> {
    const corpo = (await resposta.json().catch(() => ({}))) as { title?: string };
    throw new ErroDaLista(resposta.status, corpo.title ?? resposta.statusText);
  }

  return {
    async inscrever(pessoa: PessoaNaLista): Promise<SituacaoNaLista> {
      const hash = hashDoEmail(pessoa.email);
      const campos = {
        FNAME: pessoa.nome,
        ...(pessoa.whatsapp ? { WHATS: pessoa.whatsapp } : {}),
        ...(pessoa.cidade ? { CIDADE: pessoa.cidade } : {}),
      };
      const membro = { email_address: pessoa.email.trim(), status_if_new: "subscribed", merge_fields: campos };

      let resposta = await pedir(hash, "PUT", membro);
      // Se a audiência ainda não tem WHATS ou CIDADE, guarda ao menos o nome, em vez de perder a pessoa.
      if (resposta.status === 400) resposta = await pedir(hash, "PUT", { ...membro, merge_fields: { FNAME: pessoa.nome } });
      if (!resposta.ok) return falha(resposta);

      const { status } = (await resposta.json()) as Membro;
      console.info(`Mailchimp aceitou a inscrição de origem ${pessoa.origem} com status ${status}.`);
      let situacao: SituacaoNaLista = status === "subscribed" ? "ja-na-lista" : "inscrita";
      if (status === "pending") {
        // Pediu quando a inscrição ainda exigia confirmação e não confirmou: o novo pedido vale como aceite.
        const confirma = await pedir(hash, "PATCH", { status: "subscribed" });
        if (confirma.ok) situacao = "inscrita";
        else {
          console.warn(`Mailchimp não confirmou a inscrição pendente (status ${confirma.status}).`);
          situacao = "pendente";
        }
      } else if (status === "unsubscribed") {
        // Quem saiu da lista e pediu de novo recebe a confirmação por e-mail.
        const volta = await pedir(hash, "PATCH", { status: "pending" });
        if (!volta.ok) return falha(volta);
        situacao = "pendente";
      }

      const marcar = await pedir(`${hash}/tags`, "POST", { tags: etiquetasDe(pessoa).map((name) => ({ name, status: "active" })) });
      if (!marcar.ok) console.warn(`Mailchimp não aplicou as etiquetas (status ${marcar.status}).`);
      return situacao;
    },
  };
}
