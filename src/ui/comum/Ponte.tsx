"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { mensagemDaFrase, montarFrase } from "@/dominio/frase";
import type { Perfil } from "@/dominio/perfil";

/** Pedido de outra seção para o formulário: "Quero ser parceiro", "Prefiro o formulário". */
export type Preparo = { perfil: Perfil; somenteSeVazio?: boolean; mensagem?: string };

type Ouvinte<T> = (valor: T) => void;

/**
 * As seções da Início conversam por aqui, sem estado global: a idade escolhida no topo marca a faixa
 * no formulário, a frase da conversa vira mensagem, e os botões das outras seções preparam o contato.
 */
function criarPonte() {
  const ouvintesDaIdade = new Set<Ouvinte<number>>();
  const ouvintesDoContato = new Set<Ouvinte<Preparo>>();
  let idade: number | null = null;
  let mensagem = mensagemDaFrase(montarFrase("quero começar", "pintura"));

  const ouvir = <T,>(conjunto: Set<Ouvinte<T>>, ouvinte: Ouvinte<T>) => {
    conjunto.add(ouvinte);
    return () => {
      conjunto.delete(ouvinte);
    };
  };

  return {
    mexerNaIdade(anos: number) {
      idade = anos;
      ouvintesDaIdade.forEach((o) => o(anos));
    },
    /** null enquanto a pessoa não mexe no controle de idade. */
    idadeEscolhida: () => idade,
    ouvirIdade: (o: Ouvinte<number>) => ouvir(ouvintesDaIdade, o),
    prepararContato(preparo: Preparo) {
      ouvintesDoContato.forEach((o) => o(preparo));
    },
    ouvirContato: (o: Ouvinte<Preparo>) => ouvir(ouvintesDoContato, o),
    definirMensagem(texto: string) {
      mensagem = texto;
    },
    /** A mensagem que a pessoa montou na conversa, levada pelo WhatsApp quando a seção não tem uma própria. */
    mensagemMontada: () => mensagem,
  };
}

export type Ponte = ReturnType<typeof criarPonte>;

const Contexto = createContext<Ponte | null>(null);

export function ProvedorDaPonte({ children }: { children: ReactNode }) {
  const [ponte] = useState(criarPonte);
  return <Contexto.Provider value={ponte}>{children}</Contexto.Provider>;
}

export function usePonte(): Ponte {
  const ponte = useContext(Contexto);
  if (!ponte) throw new Error("usePonte precisa do ProvedorDaPonte.");
  return ponte;
}
