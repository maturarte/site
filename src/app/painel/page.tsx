import type { Metadata } from "next";
import { Suspense } from "react";
import { renumerar } from "@/dominio/painel";
import { dependenciasDosTextos } from "@/infra/montar";
import { FormularioDoTexto } from "@/ui/painel/FormularioDoTexto";
import { ListaDeTextos } from "@/ui/painel/ListaDeTextos";
import css from "@/ui/painel/Painel.module.css";
import { TopoDoPainel } from "@/ui/painel/TopoDoPainel";
import { alternar, buscarDados, excluir, mover, sair, salvar } from "./acoes";
import { exigirSessao } from "./sessao";

export const metadata: Metadata = { title: "Textos do Substack" };

type Busca = Promise<{ editar?: string | string[]; feito?: string | string[] }>;

const FEITO: Record<string, string> = {
  adicionado: "Texto adicionado. O site já mostra a lista nova.",
  editado: "Texto salvo. O site já mostra a mudança.",
  excluido: "Texto excluído.",
};

export default function Painel({ searchParams }: { searchParams: Busca }) {
  return (
    <Suspense fallback={<p className={css.vazio}>Carregando o painel…</p>}>
      <Textos searchParams={searchParams} />
    </Suspense>
  );
}

async function Textos({ searchParams }: { searchParams: Busca }) {
  const sessao = await exigirSessao();
  const busca = await searchParams;
  const editar = typeof busca.editar === "string" ? busca.editar : null;
  const feito = typeof busca.feito === "string" ? FEITO[busca.feito] : undefined;

  const { arquivo, hostDoSubstack } = dependenciasDosTextos();
  let lista: Awaited<ReturnType<typeof arquivo.todas>> = [];
  let falhou = false;
  try {
    lista = renumerar(await arquivo.todas());
  } catch (erro) {
    falhou = true;
    console.error(`Painel: a lista não pôde ser lida (${erro instanceof Error ? erro.message : "erro"}).`);
  }
  const emEdicao = editar ? (lista.find((l) => l.id === editar) ?? null) : null;

  return (
    <>
      <TopoDoPainel vence={sessao.vence} sair={sair} />
      <main className={css.grade}>
        <section className={css.colunaDaLista} aria-labelledby="lista-t">
          <div className={css.intro}>
            <h1 id="lista-t">Textos do Substack</h1>
            <p>A ordem desta lista é a ordem do site. Os 3 primeiros visíveis aparecem na Início, com borda amarela.</p>
          </div>
          {feito && (
            <p role="status" className={css.aviso}>
              {feito}
            </p>
          )}
          {falhou ? (
            <p role="alert" className={css.alerta}>
              Não consegui ler a lista agora. Recarregue a página em alguns segundos.
            </p>
          ) : (
            <ListaDeTextos lista={lista} emEdicao={emEdicao?.id ?? null} acoes={{ mover, alternar, excluir }} />
          )}
        </section>
        <FormularioDoTexto key={emEdicao?.id ?? "novo"} texto={emEdicao} hostDoSubstack={hostDoSubstack} salvar={salvar} buscar={buscarDados} />
      </main>
    </>
  );
}
