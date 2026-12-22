import type { ReactNode } from "react";
import { BotaoWhatsApp } from "./BotaoWhatsApp";
import { Cabecalho } from "./Cabecalho";
import { Newsletter } from "./Newsletter";
import { Politica } from "./Politica";
import { PoliticaTexto } from "./PoliticaTexto";
import { ProvedorDaPonte } from "./Ponte";

/** Cabeçalho, newsletter, rodapé, WhatsApp e política: tudo o que envolve as páginas públicas (o painel fica de fora). */
export function MolduraDoSite({ children }: { children: ReactNode }) {
  return (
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
  );
}
