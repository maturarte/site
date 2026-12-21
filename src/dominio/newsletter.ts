import { z } from "zod";
import { emailValido, EMAIL_MAXIMO } from "./email";
import { LIMITES } from "./contato";

export const esquemaInscricao = z.object({
  nome: z.string().trim().min(1).max(LIMITES.nome),
  email: z.string().trim().max(EMAIL_MAXIMO).refine(emailValido),
  aceite: z.literal(true),
});

export type Inscricao = z.output<typeof esquemaInscricao>;
