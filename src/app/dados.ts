import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { listarLeituras } from "@/aplicacao/listar-leituras";
import type { Leitura } from "@/dominio/leitura";
import { montarRepositorioDeLeituras } from "@/infra/montar";

/** Marca do cache das leituras: o painel a renova quando a equipe muda a lista, sem novo deploy. */
export const MARCA_DAS_LEITURAS = "leituras";

export async function leiturasDoSite(): Promise<Leitura[]> {
  "use cache";
  cacheTag(MARCA_DAS_LEITURAS);
  cacheLife("days");
  return listarLeituras(montarRepositorioDeLeituras());
}
