"use client";

import type { ReactNode } from "react";
import type { Perfil } from "@/dominio/perfil";
import { usePonte } from "@/ui/comum/Ponte";

/** Leva ao formulário já com a frase do perfil escolhida. */
export function LinkParaContato({ perfil, className, children }: { perfil: Perfil; className?: string; children: ReactNode }) {
  const ponte = usePonte();
  return (
    <a className={className} href="#contato" onClick={() => ponte.prepararContato({ perfil })}>
      {children}
    </a>
  );
}
