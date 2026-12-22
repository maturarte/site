import type { Metadata } from "next";
import type { ReactNode } from "react";
import css from "@/ui/painel/Painel.module.css";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s · Painel da Maturarte" },
  robots: { index: false, follow: false },
};

/** Área da equipe: fora do Google, sem cabeçalho nem rodapé do site. */
export default function LayoutDoPainel({ children }: { children: ReactNode }) {
  return <div className={css.painel}>{children}</div>;
}
