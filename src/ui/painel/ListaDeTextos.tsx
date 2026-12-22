import type { Route } from "next";
import Link from "next/link";
import type { Leitura } from "@/dominio/leitura";
import { lugarNoSite, TEXTOS_NA_INICIO, type LugarNoSite } from "@/dominio/painel";
import { BotaoExcluir } from "./BotaoExcluir";
import { IconeDescer, IconeLapis, IconeOlho, IconeOlhoFechado, IconeSubir } from "./icones";
import css from "./Painel.module.css";

type Acao = (dados: FormData) => Promise<void>;

const ROTULO: Record<LugarNoSite, string> = {
  inicio: "Visível, aparece na Início",
  textos: "Visível em Todos os textos",
  oculto: "Oculto",
};

const dia = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });
const dataLegivel = (data: string | null) => (data ? dia.format(new Date(`${data}T12:00:00Z`)) : "Sem data");

/** A ordem da lista é a ordem do site. Cada botão é um formulário: funciona até sem JavaScript. */
export function ListaDeTextos({ lista, emEdicao, acoes }: { lista: Leitura[]; emEdicao: string | null; acoes: { mover: Acao; alternar: Acao; excluir: Acao } }) {
  if (!lista.length) {
    return <p className={css.vazio}>Nenhum texto ainda. Cole o link de um texto do Substack ao lado para começar.</p>;
  }
  const lugares = lugarNoSite(lista);
  return (
    <ol className={css.lista} aria-label={`Textos, na ordem do site. Os ${TEXTOS_NA_INICIO} primeiros visíveis aparecem na Início.`}>
      {lista.map((l, i) => {
        const lugar = lugares.get(l.id) ?? "oculto";
        const classes = [css.item, lugar === "inicio" ? css.naInicio : "", lugar === "oculto" ? css.oculto : "", emEdicao === l.id ? css.emEdicao : ""].join(" ");
        return (
          <li key={l.id} className={classes}>
            <span className={css.posicao} aria-label={`Posição ${i + 1}`}>
              {i + 1}
            </span>
            <div className={css.miniatura}>
              {l.capa ? (
                // Capa já conferida (Substack ou enviada pelo painel); o otimizador de imagens gastaria créditos.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={l.capa} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
              ) : (
                "Sem capa"
              )}
            </div>
            <div className={css.infoDoItem}>
              <a href={l.link} target="_blank" rel="noopener noreferrer">
                {l.titulo}
                <span className="sr"> (abre o texto no Substack)</span>
              </a>
              <span>
                {dataLegivel(l.data)} · {ROTULO[lugar]}
              </span>
            </div>
            <div className={css.botoes}>
              <form action={acoes.mover}>
                <input type="hidden" name="id" value={l.id} />
                <input type="hidden" name="direcao" value="subir" />
                <button type="submit" className={css.icone} aria-label={`Subir ${l.titulo}`} title="Subir" disabled={i === 0}>
                  <IconeSubir />
                </button>
              </form>
              <form action={acoes.mover}>
                <input type="hidden" name="id" value={l.id} />
                <input type="hidden" name="direcao" value="descer" />
                <button type="submit" className={css.icone} aria-label={`Descer ${l.titulo}`} title="Descer" disabled={i === lista.length - 1}>
                  <IconeDescer />
                </button>
              </form>
              <form action={acoes.alternar}>
                <input type="hidden" name="id" value={l.id} />
                <button type="submit" className={css.icone} aria-label={`${l.visivel ? "Ocultar" : "Mostrar"} ${l.titulo}`} title={l.visivel ? "Ocultar do site" : "Mostrar no site"}>
                  {l.visivel ? <IconeOlho /> : <IconeOlhoFechado />}
                </button>
              </form>
              <Link className={css.icone} href={`/painel?editar=${l.id}#formulario` as Route} aria-label={`Editar ${l.titulo}`} title="Editar">
                <IconeLapis />
              </Link>
              <BotaoExcluir id={l.id} titulo={l.titulo} acao={acoes.excluir} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
