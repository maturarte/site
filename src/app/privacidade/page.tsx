import type { Metadata } from "next";
import { PoliticaTexto } from "@/ui/comum/PoliticaTexto";
import css from "@/ui/comum/Politica.module.css";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: "Como a Maturarte cuida dos dados de quem escreve pelo site ou assina a newsletter.",
  alternates: { canonical: "/privacidade" },
};

export default function Privacidade() {
  return (
    <section className={css.pagina} aria-labelledby="pol-pagina">
      <p className="dica">Texto de exemplo para a equipe revisar com quem cuida da parte jurídica.</p>
      <PoliticaTexto Titulo="h1" id="pol-pagina" />
    </section>
  );
}
