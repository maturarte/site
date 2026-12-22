import Link from "next/link";
import { MolduraDoSite } from "@/ui/comum/MolduraDoSite";

export default function NaoEncontrada() {
  return (
    <MolduraDoSite>
      <section aria-labelledby="nao-t">
        <h1 id="nao-t">Esta página não existe, ou mudou de lugar.</h1>
        <p style={{ marginTop: 24, maxWidth: "32em" }}>O que você procura pode estar na página inicial.</p>
        <p style={{ marginTop: 24 }}>
          <Link className="acao" href="/">
            Voltar para o início
          </Link>
        </p>
      </section>
    </MolduraDoSite>
  );
}
