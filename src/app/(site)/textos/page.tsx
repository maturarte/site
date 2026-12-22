import type { Metadata } from "next";
import Link from "next/link";
import { IndiceDeTextos } from "@/ui/leituras/IndiceDeTextos";
import { leiturasDoSite } from "@/app/dados";
import css from "./textos.module.css";

export const metadata: Metadata = {
  title: "Todos os textos",
  description: "Os textos da Maturarte sobre arte, maturidade e economia criativa, na ordem que a equipe escolheu.",
  alternates: { canonical: "/textos" },
  openGraph: { url: "/textos", title: "Todos os textos da Maturarte" },
};

export default async function Textos() {
  const leituras = await leiturasDoSite();
  return (
    <section id="textos" className={css.secao} aria-labelledby="textos-t">
      <nav aria-label="Você está em">
        <p className={css.trilha}>
          <Link href="/">Início</Link> <span aria-hidden="true">/</span> Textos
        </p>
      </nav>
      <h1 id="textos-t">Todos os textos</h1>
      <p className={css.lead}>Os textos da Maturarte, na ordem que a equipe escolheu. Cada um abre no Substack, em outra aba.</p>
      {leituras.length ? <IndiceDeTextos leituras={leituras} /> : <p className={css.vazio}>Os primeiros textos chegam em breve.</p>}
    </section>
  );
}
