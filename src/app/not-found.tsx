import Link from "next/link";

export default function NaoEncontrada() {
  return (
    <section aria-labelledby="nao-t">
      <h1 id="nao-t">Esta página não existe, ou mudou de lugar.</h1>
      <p style={{ marginTop: 24, maxWidth: "32em" }}>O que você procura pode estar na página inicial.</p>
      <p style={{ marginTop: 24 }}>
        <Link className="acao" href="/">
          Voltar para o início
        </Link>
      </p>
    </section>
  );
}
