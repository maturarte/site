import { visiveisEmOrdem, type Leitura } from "../dominio/leitura";
import type { RepositorioDeLeituras } from "./portas";

export async function listarLeituras(repositorio: RepositorioDeLeituras): Promise<Leitura[]> {
  return visiveisEmOrdem(await repositorio.todas());
}
