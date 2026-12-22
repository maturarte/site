import type { ConferenciaDeSenha, Tentativas } from "./portas";

export const TENTATIVAS_NO_MAXIMO = 5;
export const PAUSA_MS = 15 * 60 * 1000;

export type ResultadoDaEntrada = { resultado: "entrou" } | { resultado: "senha-errada"; restam: number } | { resultado: "pausa"; minutos: number };

/**
 * Cinco erros em quinze minutos travam a entrada por aquele IP até a janela fechar.
 * A senha nem é conferida durante a pausa, para que a trava não sirva de oráculo.
 */
export async function entrarNoPainel(
  pedido: { senha: string; chave: string; agora: number },
  dependencias: { conferencia: ConferenciaDeSenha; tentativas: Tentativas },
): Promise<ResultadoDaEntrada> {
  const { senha, chave, agora } = pedido;
  const { conferencia, tentativas } = dependencias;

  const anterior = await tentativas.ler(chave);
  const vigente = anterior && agora - anterior.desde < PAUSA_MS ? anterior : null;
  const minutosAteAbrir = (desde: number) => Math.max(1, Math.ceil((desde + PAUSA_MS - agora) / 60_000));

  if (vigente && vigente.falhas >= TENTATIVAS_NO_MAXIMO) return { resultado: "pausa", minutos: minutosAteAbrir(vigente.desde) };

  if (await conferencia.conferir(senha)) {
    if (anterior) await tentativas.limpar(chave);
    return { resultado: "entrou" };
  }

  const registro = { falhas: (vigente?.falhas ?? 0) + 1, desde: vigente?.desde ?? agora };
  await tentativas.gravar(chave, registro);
  const restam = TENTATIVAS_NO_MAXIMO - registro.falhas;
  return restam > 0 ? { resultado: "senha-errada", restam } : { resultado: "pausa", minutos: minutosAteAbrir(registro.desde) };
}
