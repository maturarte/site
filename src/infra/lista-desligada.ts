import type { ListaDeContatos } from "../aplicacao/portas";

/** Sem chave do Mailchimp (desenvolvimento e prévias), nada sai do site. */
export const listaDesligada: ListaDeContatos = {
  async inscrever(pessoa) {
    console.info(`Lista de e-mails desligada neste ambiente: inscrição de origem ${pessoa.origem} não enviada.`);
    return "pendente";
  },
};
