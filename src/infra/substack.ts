import type { DadosDoSubstack, FonteDoSubstack } from "../aplicacao/portas";
import { capaAceita } from "../dominio/leitura";
import { TITULO_MAXIMO } from "../dominio/painel";
import { fetchForaDoCacheDoNext } from "./blobs";

/** O suficiente para o cabeçalho da página, onde ficam as etiquetas de compartilhamento. */
const BYTES_NO_MAXIMO = 512 * 1024;

const ENTIDADES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

export function decodificar(texto: string): string {
  return texto.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (inteira, nome: string) => {
    if (nome[0] === "#") {
      const codigo = nome[1]?.toLowerCase() === "x" ? parseInt(nome.slice(2), 16) : parseInt(nome.slice(1), 10);
      return Number.isFinite(codigo) && codigo > 0 && codigo < 0x110000 ? String.fromCodePoint(codigo) : inteira;
    }
    return ENTIDADES[nome.toLowerCase()] ?? inteira;
  });
}

/** Valor de uma etiqueta <meta property|name="..." content="...">, em qualquer ordem dos atributos. */
function meta(html: string, nome: string): string | null {
  for (const etiqueta of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const chave = /\b(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(etiqueta)?.[1];
    if (chave?.toLowerCase() !== nome) continue;
    const conteudo = /\bcontent\s*=\s*"([^"]*)"|\bcontent\s*=\s*'([^']*)'/i.exec(etiqueta);
    const valor = conteudo?.[1] ?? conteudo?.[2];
    if (valor) return decodificar(valor).trim();
  }
  return null;
}

/** Lê título, capa e data das etiquetas que o Substack publica para redes sociais. */
export function lerPaginaDoSubstack(html: string): DadosDoSubstack {
  const titulo = meta(html, "og:title") ?? meta(html, "twitter:title");
  const capa = meta(html, "og:image") ?? meta(html, "twitter:image");
  const quando = meta(html, "article:published_time") ?? /"datePublished"\s*:\s*"([^"]+)"/.exec(html)?.[1] ?? null;
  const data = quando && /^\d{4}-\d{2}-\d{2}/.test(quando) ? quando.slice(0, 10) : null;
  return {
    titulo: titulo ? titulo.replace(/\s+/g, " ").slice(0, TITULO_MAXIMO) : null,
    capa: capa && capaAceita(capa) ? capa : null,
    data,
  };
}

async function lerAte(resposta: Response, limite: number): Promise<string> {
  const leitor = resposta.body?.getReader();
  if (!leitor) return "";
  const pedacos: Uint8Array[] = [];
  let total = 0;
  while (total < limite) {
    const { done, value } = await leitor.read();
    if (done) break;
    pedacos.push(value);
    total += value.byteLength;
  }
  await leitor.cancel().catch(() => {});
  return new TextDecoder().decode(Buffer.concat(pedacos).subarray(0, limite));
}

/**
 * Busca a página do texto. O link já foi conferido (só o Substack da Maturarte).
 * Sem seguir redirecionamentos, com prazo e tamanho máximos: o servidor não vira ponte para outros endereços.
 */
export function fonteDoSubstack(buscar: typeof fetch = fetchForaDoCacheDoNext(globalThis.fetch, 6000)): FonteDoSubstack {
  return {
    async buscar(link) {
      const resposta = await buscar(link, { redirect: "manual", headers: { accept: "text/html", "user-agent": "MaturarteSite/1.0 (+painel)" } });
      if (!resposta.ok) throw new Error(`Substack respondeu ${resposta.status}`);
      if (!(resposta.headers.get("content-type") ?? "").includes("text/html")) throw new Error("A resposta não é uma página");
      return lerPaginaDoSubstack(await lerAte(resposta, BYTES_NO_MAXIMO));
    },
  };
}
