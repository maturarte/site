import type { FormSubmittedEvent } from "@netlify/functions";
import { registrarContato } from "../../src/aplicacao/registrar-contato";
import { dependenciasDaLista } from "../../src/infra/montar";

/**
 * Roda a cada envio do formulário de contato já verificado pela Netlify (o filtro de spam vem antes).
 * A equipe já recebeu a mensagem por e-mail; aqui só vai para o Mailchimp quem marcou a caixa de avisos.
 * Nada de dados pessoais no registro.
 */
const formulario = {
  async formSubmitted(evento: FormSubmittedEvent) {
    if (evento.data["form-name"] !== "contato") return;
    try {
      const resultado = await registrarContato(dependenciasDaLista(), evento.data);
      console.info(`Contato recebido: ${resultado.situacao}.`);
    } catch (erro) {
      console.error("Contato não chegou à lista de e-mails.", erro instanceof Error ? erro.message : "erro desconhecido");
    }
  },
};

export default formulario;
