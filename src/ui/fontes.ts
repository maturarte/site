import localFont from "next/font/local";

/**
 * Fontes servidas pelo próprio site (nada é pedido ao Google na visita).
 * Gloock fica nos títulos até a licença da Tan Nimbus, a fonte da marca, ser confirmada.
 * Arquivos copiados de @fontsource/gloock 5.3.1 e @fontsource-variable/montserrat 5.3.1 (licença OFL, nesta pasta).
 */
export const titulo = localFont({
  src: "./fontes/gloock-latin-400-normal.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--f-titulo",
  fallback: ["Georgia", "serif"],
});

export const texto = localFont({
  src: [
    { path: "./fontes/montserrat-latin-wght-normal.woff2", weight: "100 900", style: "normal" },
    { path: "./fontes/montserrat-latin-wght-italic.woff2", weight: "100 900", style: "italic" },
  ],
  display: "swap",
  variable: "--f-texto",
  fallback: ["system-ui", "sans-serif"],
});
