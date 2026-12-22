/** Imagens de capa que o painel aceita. O tipo é lido dos primeiros bytes do arquivo, nunca do nome ou do navegador. */

export const IMAGEM_NO_MAXIMO = 2 * 1024 * 1024;

export type TipoDeImagem = "image/jpeg" | "image/png" | "image/webp";

const comeca = (bytes: Uint8Array, assinatura: number[], desde = 0) => assinatura.every((b, i) => bytes[desde + i] === b);

export function tipoDaImagem(bytes: Uint8Array): TipoDeImagem | null {
  if (comeca(bytes, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (comeca(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  // RIFF....WEBP
  if (comeca(bytes, [0x52, 0x49, 0x46, 0x46]) && comeca(bytes, [0x57, 0x45, 0x42, 0x50], 8)) return "image/webp";
  return null;
}

export type ImagemConferida = { ok: true; tipo: TipoDeImagem } | { ok: false; erro: string };

export function conferirImagem(bytes: Uint8Array): ImagemConferida {
  if (bytes.byteLength === 0) return { ok: false, erro: "O arquivo da capa está vazio." };
  if (bytes.byteLength > IMAGEM_NO_MAXIMO) return { ok: false, erro: "A capa pode ter até 2 MB." };
  const tipo = tipoDaImagem(bytes);
  return tipo ? { ok: true, tipo } : { ok: false, erro: "Envie a capa em JPG, PNG ou WebP." };
}
