import { EMAIL_DE_CONTATO, INSTAGRAM, SITE_URL } from "@/config/publico";
import { Abertura } from "@/ui/inicio/Abertura";
import { Carta } from "@/ui/inicio/Carta";
import { Conversa } from "@/ui/inicio/Conversa";
import { Fazemos } from "@/ui/inicio/Fazemos";
import { Formulario } from "@/ui/inicio/Formulario";
import { Gente } from "@/ui/inicio/Gente";
import { Gota } from "@/ui/inicio/Gota";
import { Manifesto } from "@/ui/inicio/Manifesto";
import { Vozes } from "@/ui/inicio/Vozes";
import { Leituras } from "@/ui/leituras/Leituras";
import { leiturasDoSite } from "@/app/dados";

/** Dados estruturados da organização, para buscadores. Texto fixo, sem nada vindo de fora. */
const ORGANIZACAO = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Maturarte",
  url: SITE_URL,
  description: "Apoio a pessoas com mais de 50 anos que querem começar ou retomar a carreira nas artes visuais e na literatura.",
  sameAs: [INSTAGRAM.url],
  ...(EMAIL_DE_CONTATO ? { email: EMAIL_DE_CONTATO } : {}),
};

export default async function Inicio() {
  const leituras = await leiturasDoSite();
  return (
    <>
      <script
        type="application/ld+json"
        // JSON-LD precisa ir como texto bruto; o conteúdo é fixo e o "<" é escapado.
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZACAO).replace(/</g, "\\u003c") }}
      />
      <Gota />
      <Abertura />
      <Manifesto />
      <Fazemos />
      <Conversa />
      <Carta />
      <Vozes />
      <Gente />
      <Formulario />
      <Leituras leituras={leituras.slice(0, 3)} />
    </>
  );
}
