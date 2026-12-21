import type { Relogio } from "../aplicacao/portas";

const DIA_EM_SAO_PAULO = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Sao_Paulo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const relogioDeSaoPaulo: Relogio = {
  hoje: () => DIA_EM_SAO_PAULO.format(new Date()),
};
