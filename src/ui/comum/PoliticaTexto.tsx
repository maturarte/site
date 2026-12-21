import { CNPJ, EMAIL_DE_CONTATO } from "@/config/publico";
import css from "./Politica.module.css";

/**
 * Política de privacidade em linguagem simples, usada na janela lateral e na página /privacidade.
 * O e-mail de contato vem de NEXT_PUBLIC_EMAIL_CONTATO.
 */
export function PoliticaTexto({ Titulo = "h2", id = "pol-t" }: { Titulo?: "h1" | "h2"; id?: string }) {
  const Sub = Titulo === "h1" ? "h2" : "h3";
  return (
    <>
      <Titulo id={id} className={css.titulo}>
        Política de privacidade
      </Titulo>
      <ol className={css.promessas}>
        <li>
          <span>
            <b>Só pedimos o que precisamos</b> para responder você.
          </span>
        </li>
        <li>
          <span>
            <b>Não vendemos nem emprestamos</b> os seus dados.
          </span>
        </li>
        <li>
          <span>
            <b>Você pode ver, corrigir ou apagar</b> tudo, quando quiser.
          </span>
        </li>
      </ol>
      <Sub>Quem cuida dos seus dados</Sub>
      <p>
        Maturarte{CNPJ ? `, CNPJ ${CNPJ}` : ""}. Contato para assuntos de privacidade: {EMAIL_DE_CONTATO ?? "e-mail a confirmar"}. Pessoa encarregada: a definir.
      </p>
      <Sub>O que a gente guarda</Sub>
      <p>
        No formulário de contato: a frase que você escolheu, nome, e-mail e WhatsApp. Se você quiser contar: empresa, cargo, cidade, faixa de idade,
        respostas sobre projetos e a sua mensagem.
      </p>
      <p>Na newsletter: nome e e-mail.</p>
      <p>O site não usa cookies de publicidade nem de rastreamento.</p>
      <Sub>Para que usamos</Sub>
      <p>
        Para responder o seu contato. Se você marcar a caixa, para mandar avisos de editais e novidades. E para saber, em números gerais e sem
        identificar ninguém, de que idades e cidades vêm as pessoas que procuram a Maturarte.
      </p>
      <Sub>Por que podemos usar</Sub>
      <p>
        Porque você autorizou, ao marcar a caixa antes de enviar. Você pode retirar essa autorização quando quiser, e isso vale dali em diante.
      </p>
      <Sub>Quem mais tem acesso</Sub>
      <p>Só os serviços que fazem o site funcionar:</p>
      <ul className={css.servicos}>
        <li>
          <b>Netlify</b> (Estados Unidos): hospeda o site e recebe as mensagens do formulário, que chegam à equipe por e-mail.
        </li>
        <li>
          <b>Akismet</b> (Estados Unidos), usado pela Netlify: confere se a mensagem é de um robô.
        </li>
        <li>
          <b>Mailchimp</b> (Estados Unidos): guarda a lista de quem pediu para receber e-mails. Só entra nela quem marcou a caixa de autorização,
          e dá para sair a qualquer momento.
        </li>
      </ul>
      <p>Esses serviços guardam dados fora do Brasil, com as garantias que a lei pede.</p>
      <Sub>Por quanto tempo</Sub>
      <p>Mensagens de contato: pelo prazo que a equipe definir. Newsletter: até você cancelar, por um link no fim de cada e-mail.</p>
      <Sub>Os seus direitos</Sub>
      <p>
        A Lei Geral de Proteção de Dados (Lei 13.709/2018) garante que você pode confirmar se temos dados seus, ver, corrigir, apagar, levar para
        outro serviço e saber com quem compartilhamos. É só pedir pelo e-mail de contato.
      </p>
      <Sub>Mudanças</Sub>
      <p>Se esta política mudar, a nova versão aparece aqui, com a data. Última atualização: a definir.</p>
    </>
  );
}
