import { guardaDeCapas } from "@/infra/montar";

/**
 * Capas enviadas pelo painel. Cada envio ganha um endereço novo, então a resposta pode ficar em cache para sempre.
 * O tipo vem dos bytes guardados, nunca do pedido.
 */
export async function GET(_pedido: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{32}$/.test(id)) return new Response(null, { status: 404 });
  try {
    const capa = await guardaDeCapas().ler(id);
    if (!capa) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
    return new Response(capa.bytes as Uint8Array<ArrayBuffer>, {
      headers: {
        "Content-Type": capa.tipo,
        "Content-Length": String(capa.bytes.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (erro) {
    console.error(`Capa não pôde ser lida (${erro instanceof Error ? erro.message : "erro"}).`);
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
