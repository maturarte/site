import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SITE_URL } from "@/config/publico";
import { BotaoWhatsApp } from "@/ui/comum/BotaoWhatsApp";
import { Cabecalho } from "@/ui/comum/Cabecalho";
import { Newsletter } from "@/ui/comum/Newsletter";
import { Politica } from "@/ui/comum/Politica";
import { PoliticaTexto } from "@/ui/comum/PoliticaTexto";
import { ProvedorDaPonte } from "@/ui/comum/Ponte";
import { texto, textoItalico, titulo } from "@/ui/fontes";
import "@/ui/globais.css";

const DESCRICAO = "A Maturarte apoia pessoas com mais de 50 anos a começar ou retomar a carreira nas artes visuais e na literatura.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Maturarte · A arte não tem prazo de validade", template: "%s · Maturarte" },
  description: DESCRICAO,
  applicationName: "Maturarte",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Maturarte",
    title: "A arte não tem prazo de validade",
    description: DESCRICAO,
    url: "/",
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function Raiz({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${titulo.variable} ${texto.variable} ${textoItalico.variable}`}>
      <body>
        <ProvedorDaPonte>
          <a className="pular" href="#conteudo" data-fora-do-menu>
            Pular para o conteúdo
          </a>
          <Cabecalho />
          <main id="conteudo">
            {children}
            <Newsletter />
          </main>
          <BotaoWhatsApp />
          <Politica>
            <PoliticaTexto />
          </Politica>
        </ProvedorDaPonte>
      </body>
    </html>
  );
}
