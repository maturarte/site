import type { Leitura } from "@/dominio/leitura";
import { Selo } from "@/ui/gravura/Selo";
import css from "./Capa.module.css";

/** A capa vem do Substack e aparece em preto e branco; sem capa, uma gravura feita do título. */
export function Capa({ leitura, mini = false, className = "" }: { leitura: Pick<Leitura, "titulo" | "capa">; mini?: boolean; className?: string }) {
  const classes = [css.quadro, mini ? css.mini : "", leitura.capa ? "" : css.sem, className].join(" ");
  return (
    <div className={classes} aria-hidden="true">
      {leitura.capa ? (
        // Imagem do Substack exibida como está: o otimizador de imagens do Next gastaria créditos da hospedagem.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={leitura.capa} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
      ) : (
        <Selo perfil="artista" nome={leitura.titulo} />
      )}
    </div>
  );
}
