import { FORMULARIO } from "@/config/publico";

/** Nome do formulário declarado em public/__forms.html, que a Netlify lê no build. */
export const NOME_DO_FORMULARIO = "contato";

/** Para a lista de e-mails vai só o necessário: a mensagem, a empresa e o cargo ficam na Netlify. */
const CAMPOS_DA_LISTA = ["perfil", "nome", "email", "fone", "cidade", "idade", "avisos", "politica"] as const;

/**
 * Envia para a Netlify Forms, que guarda a mensagem e avisa a equipe por e-mail.
 * Se a pessoa marcou a caixa de avisos, depois pede a inscrição na lista (POST /api/contato).
 * Uma falha nessa segunda etapa não desfaz o envio: a mensagem já chegou à equipe.
 * Em desenvolvimento e prévias, nada sai do navegador.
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

  if (campos.avisos !== "Sim") return;
  try {
    await fetch("/api/contato", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(CAMPOS_DA_LISTA.map((c) => [c, campos[c] ?? ""]))),
    });
  } catch {
    // Sem rede neste instante: a mensagem já foi entregue; a inscrição pode ser feita pela newsletter.
  }
}
