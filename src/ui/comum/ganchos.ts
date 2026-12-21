"use client";

import { useSyncExternalStore } from "react";

const nada = () => () => {};

/** Verdadeiro depois que a página chegou ao navegador. Desenhos pesados só entram aí. */
export function useNoNavegador(): boolean {
  return useSyncExternalStore(
    nada,
    () => true,
    () => false,
  );
}

const CONSULTA_CALMA = "(prefers-reduced-motion: reduce)";

function ouvirCalma(avisar: () => void) {
  const m = matchMedia(CONSULTA_CALMA);
  m.addEventListener("change", avisar);
  return () => m.removeEventListener("change", avisar);
}

/** A pessoa pediu menos movimento no sistema. */
export function useMovimentoReduzido(): boolean {
  return useSyncExternalStore(
    ouvirCalma,
    () => matchMedia(CONSULTA_CALMA).matches,
    () => false,
  );
}

export function movimentoReduzido(): boolean {
  return typeof matchMedia === "function" && matchMedia(CONSULTA_CALMA).matches;
}
