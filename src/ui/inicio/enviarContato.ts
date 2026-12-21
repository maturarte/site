import { FORMULARIO } from "@/config/publico";

/** Nome do formulário declarado em public/__forms.html, que a Netlify lê no build. */
export const NOME_DO_FORMULARIO = "contato";

/**
 * Envia para a Netlify Forms: a equipe recebe por e-mail e, se a pessoa marcou a caixa de avisos,
 * uma função leva o contato ao Mailchimp. Em desenvolvimento e prévias, nada sai do navegador.
 */
export async function enviarContato(campos: Record<string, string>): Promise<void> {
  if (FORMULARIO === "simulado") {
    await new Promise((r) => setTimeout(r, 500));
    return;
  }
  const corpo = new URLSearchParams({ "form-name": NOME_DO_FORMULARIO, ...campos });
  const resposta = await fetch("/__forms.html", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: corpo.toString(),
  });
  if (!resposta.ok) throw new Error(`Envio recusado (${resposta.status}).`);
}
