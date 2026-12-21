"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { EMAIL_DE_CONTATO, FORMULARIO, INSTAGRAM, WHATSAPP } from "@/config/publico";
import { LIMITES, VAZIO_NO_ENVIO } from "@/dominio/contato";
import { emailValido } from "@/dominio/email";
import { FAIXAS, faixaDaIdade, type Faixa } from "@/dominio/idade";
import { ERROS, type CampoObrigatorio } from "@/dominio/mensagens";
import { ehPerfil, falaDeProjeto, falaPorOrganizacao, PERFIL_POR_EXTENSO, PERFIS, type Perfil } from "@/dominio/perfil";
import { formatarTelefone, telefoneValido } from "@/dominio/telefone";
import { linkDoWhatsApp } from "@/dominio/whatsapp";
import { usePonte } from "@/ui/comum/Ponte";
import { enviarContato } from "./enviarContato";
import { Selo } from "@/ui/gravura/Selo";
import css from "./Formulario.module.css";

const FRASES: Record<Perfil, { frase: string; quem: string; pergunta: string; selo: string }> = {
  artista: { frase: "Eu crio.", quem: "Sou artista ou escritor(a)", pergunta: "O que você quer tirar da gaveta?", selo: "Um centro que cresce para o lado que quer." },
  parceiro: { frase: "Eu apoio quem cria.", quem: "Sou patrocinador ou parceiro", pergunta: "O que vocês querem tornar possível?", selo: "Dois centros que, juntos, viram um." },
  instituicao: { frase: "Eu abro espaço.", quem: "Sou de uma instituição cultural", pergunta: "Que espaço vocês querem abrir?", selo: "Anéis que abrem passagem." },
  outro: { frase: "Eu pergunto.", quem: "Tenho uma dúvida ou outro assunto", pergunta: "O que você quer perguntar ou contar?", selo: "Uma linha só, que continua." },
};

const NOME_NO_AVISO: Record<CampoObrigatorio, string> = {
  perfil: "a frase que combina com você",
  nome: "nome",
  email: "e-mail",
  fone: "WhatsApp",
  politica: "política de privacidade",
};

type Valores = {
  perfil: Perfil | "";
  nome: string;
  email: string;
  fone: string;
  empresa: string;
  cargo: string;
  cidade: string;
  idade: Faixa | "";
  ja: "sim" | "nao" | "";
  quer: "sim" | "nao" | "";
  mensagem: string;
  avisos: boolean;
  politica: boolean;
};

const VAZIO: Valores = { perfil: "", nome: "", email: "", fone: "", empresa: "", cargo: "", cidade: "", idade: "", ja: "", quer: "", mensagem: "", avisos: false, politica: false };

const REGRAS: Record<CampoObrigatorio, (v: Valores) => boolean> = {
  perfil: (v) => ehPerfil(v.perfil),
  nome: (v) => v.nome.trim() !== "",
  email: (v) => emailValido(v.email),
  fone: (v) => telefoneValido(v.fone),
  politica: (v) => v.politica,
};
const OBRIGATORIOS = Object.keys(REGRAS) as CampoObrigatorio[];

const DICA_DA_IDADE = "Marcamos pela idade que você escolheu no começo da página. Se quiser, mude.";

function restam(texto: string): string {
  const n = LIMITES.mensagem - texto.length;
  if (n === LIMITES.mensagem) return "Até 1.500 caracteres";
  return n === 1 ? "Resta 1 caractere" : `Restam ${n.toLocaleString("pt-BR")} caracteres`;
}

/**
 * O que vai para a Netlify Forms, na ordem de public/__forms.html. A equipe lê isto no aviso por e-mail:
 * respostas por extenso, e travessão no que ficou em branco ou não vale para o perfil.
 */
function paraEnviar(v: Valores): Record<string, string> {
  const perfil = v.perfil as Perfil;
  const ou = (texto: string) => texto.trim() || VAZIO_NO_ENVIO;
  const simOuNao = (r: Valores["ja"]) => (r === "sim" ? "Sim" : r === "nao" ? "Não" : VAZIO_NO_ENVIO);
  const organizacao = falaPorOrganizacao(perfil);
  const projeto = falaDeProjeto(perfil);
  return {
    perfil: PERFIL_POR_EXTENSO[perfil],
    nome: v.nome.trim(),
    email: v.email.trim(),
    fone: formatarTelefone(v.fone) ?? v.fone.trim(),
    cidade: ou(v.cidade),
    idade: v.idade || VAZIO_NO_ENVIO,
    empresa: organizacao ? ou(v.empresa) : VAZIO_NO_ENVIO,
    cargo: organizacao ? ou(v.cargo) : VAZIO_NO_ENVIO,
    ja: projeto ? simOuNao(v.ja) : VAZIO_NO_ENVIO,
    quer: projeto ? simOuNao(v.quer) : VAZIO_NO_ENVIO,
    mensagem: ou(v.mensagem),
    avisos: v.avisos ? "Sim" : "Não",
    politica: "Sim",
  };
}

export function Formulario() {
  const ponte = usePonte();
  const [v, setV] = useState<Valores>(VAZIO);
  const [erros, setErros] = useState<Partial<Record<CampoObrigatorio, string>>>({});
  const [falta, setFalta] = useState("");
  const [tracar, setTracar] = useState({ ligado: false, vez: 0 });
  const [estado, setEstado] = useState<"escrevendo" | "enviando" | "feito">("escrevendo");
  const [enviado, setEnviado] = useState({ perfil: "" as Perfil | "", nome: "" });
  const [dicaDaIdade, setDicaDaIdade] = useState("");
  const idadeManual = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const feito = useRef<HTMLDivElement>(null);
  const focar = useRef<"feito" | "perfil" | null>(null);

  const conferir = (campo: CampoObrigatorio, valores: Valores) => {
    const ok = REGRAS[campo](valores);
    setErros((e) => ({ ...e, [campo]: ok ? undefined : ERROS[campo] }));
    return ok;
  };

  /** Um erro já mostrado some assim que o campo fica certo. */
  const mudar = <C extends keyof Valores>(campo: C, valor: Valores[C]) => {
    const novo = { ...v, [campo]: valor };
    setFalta("");
    setV(novo);
    if (campo in REGRAS && erros[campo as CampoObrigatorio]) conferir(campo as CampoObrigatorio, novo);
  };

  const escolherPerfil = (perfil: Perfil) => {
    mudar("perfil", perfil);
    setErros((e) => ({ ...e, perfil: undefined }));
    setTracar((t) => ({ ligado: true, vez: t.vez + 1 }));
  };

  const idadeDoTopo = (base: Valores): Valores => {
    const anos = ponte.idadeEscolhida();
    if (anos === null || idadeManual.current) return base;
    setDicaDaIdade(DICA_DA_IDADE);
    return { ...base, idade: faixaDaIdade(anos) };
  };

  const recomecar = () => {
    idadeManual.current = false;
    setDicaDaIdade("");
    setErros({});
    setFalta("");
    setTracar((t) => ({ ligado: false, vez: t.vez + 1 }));
    setEstado("escrevendo");
    return idadeDoTopo(VAZIO);
  };

  // Outras seções preparam o formulário ("Quero ser parceiro", "Prefiro o formulário").
  useEffect(
    () =>
      ponte.ouvirContato((preparo) => {
        const base = estado === "feito" ? recomecar() : v;
        const perfil = preparo.somenteSeVazio && base.perfil ? base.perfil : preparo.perfil;
        const mensagem = preparo.mensagem && !base.mensagem.trim() ? preparo.mensagem : base.mensagem;
        setV({ ...base, perfil, mensagem });
        setErros((e) => ({ ...e, perfil: undefined }));
        if (perfil !== base.perfil) setTracar((t) => ({ ligado: true, vez: t.vez + 1 }));
      }),
  );

  // Se a pessoa mexeu na idade do começo da página, a faixa já vem marcada; se não, fica em branco.
  useEffect(
    () =>
      ponte.ouvirIdade((anos) => {
        if (idadeManual.current) return;
        setV((atual) => ({ ...atual, idade: faixaDaIdade(anos) }));
        setDicaDaIdade(DICA_DA_IDADE);
      }),
    [ponte],
  );

  useEffect(() => {
    if (focar.current === "feito" && estado === "feito") feito.current?.focus();
    if (focar.current === "perfil" && estado === "escrevendo") form.current?.querySelector<HTMLInputElement>('input[name="perfil"]')?.focus();
    focar.current = null;
  }, [estado]);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (estado === "enviando") return;
    const ruins = OBRIGATORIOS.filter((c) => !REGRAS[c](v));
    setErros(Object.fromEntries(ruins.map((c) => [c, ERROS[c]])));
    if (ruins.length) {
      setFalta(`Antes de enviar, confira: ${ruins.map((c) => NOME_NO_AVISO[c]).join(", ")}.`);
      const primeiro = ruins[0] === "perfil" ? 'input[name="perfil"]' : `#c-${ruins[0]}`;
      form.current?.querySelector<HTMLElement>(primeiro)?.focus();
      return;
    }
    const isca = new FormData(e.currentTarget).get("bot-field");
    setEstado("enviando");
    try {
      // Robô que preenche a isca vê a mesma tela de sucesso, e nada é enviado.
      if (!isca) await enviarContato(paraEnviar(v));
      setEnviado({ perfil: v.perfil, nome: v.nome.trim() });
      focar.current = "feito";
      setEstado("feito");
    } catch {
      setFalta("Não conseguimos enviar agora. Confira a conexão e tente de novo, ou fale com a gente pelo WhatsApp.");
      setEstado("escrevendo");
    }
  }

  const texto = (campo: "nome" | "email" | "fone" | "empresa" | "cargo" | "cidade" | "mensagem") => ({
    name: campo,
    value: v[campo],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      mudar(campo, e.currentTarget.value);
      if (campo === "nome") setTracar((t) => ({ ...t, ligado: false }));
    },
  });

  const aoSair = (campo: "nome" | "email" | "fone") => () => {
    let valores = v;
    if (campo === "fone") {
      const formatado = formatarTelefone(v.fone);
      if (formatado && formatado !== v.fone) {
        valores = { ...v, fone: formatado };
        setV(valores);
      }
    }
    if (valores[campo].trim() || erros[campo]) conferir(campo, valores);
  };

  const invalido = (campo: CampoObrigatorio) => (erros[campo] ? true : undefined);
  const perfil = v.perfil;
  const primeiroNome = enviado.nome.split(/\s+/)[0];

  return (
    <section id="contato" aria-labelledby="contato-t">
      <div className={css.folha}>
        <h2 id="contato-t">Não existe pergunta boba nem idade errada</h2>

        <form ref={form} id="carta" className={css.carta} noValidate onSubmit={enviar} hidden={estado === "feito"} aria-labelledby="contato-t">
          <div className={css.lado}>
            <div>
              <Selo key={tracar.vez} perfil={perfil} nome={v.nome} tracar={tracar.ligado} />
              <p className={`dica ${css.legenda}`}>
                {perfil
                  ? FRASES[perfil].selo + (v.nome.trim() ? " As letras do seu nome fazem o resto." : " Agora escreva o seu nome e veja o que muda.")
                  : "Este é o começo do seu selo. Ele muda com a frase que você escolher e com o seu nome."}
              </p>
            </div>
            <div className={css.outros}>
              <p>Se preferir, fale por outro caminho:</p>
              <ul>
                <li>
                  {WHATSAPP ? (
                    <a href={linkDoWhatsApp(WHATSAPP, "Olá! Prefiro conversar por aqui.")} target="_blank" rel="noopener noreferrer">
                      WhatsApp {formatarTelefone(WHATSAPP)}
                    </a>
                  ) : (
                    <>
                      WhatsApp <span className="dica">número a confirmar</span>
                    </>
                  )}
                </li>
                <li>
                  {EMAIL_DE_CONTATO ? (
                    <a href={`mailto:${EMAIL_DE_CONTATO}`}>{EMAIL_DE_CONTATO}</a>
                  ) : (
                    <>
                      E-mail <span className="dica">endereço a confirmar</span>
                    </>
                  )}
                </li>
                <li>
                  <a href={INSTAGRAM.url} rel="noopener noreferrer">
                    Instagram {INSTAGRAM.nome}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className={css.campos}>
            <fieldset className={css.perfis} aria-describedby="e-perfil" data-com-erro={erros.perfil ? "" : undefined}>
              <legend>Para começar, escolha a frase que combina com você</legend>
              <span className="erro" id="e-perfil">
                {erros.perfil}
              </span>
              <div className={css.verbos}>
                {PERFIS.map((p) => (
                  <label key={p} className={css.verbo}>
                    <input type="radio" name="perfil" value={p} required checked={perfil === p} onChange={() => escolherPerfil(p)} />
                    <b>{FRASES[p].frase}</b>
                    <small>{FRASES[p].quem}</small>
                  </label>
                ))}
              </div>
            </fieldset>

            <div>
              <label className={css.rotulo} htmlFor="c-nome">
                Como você assina? <span className="dica">seu nome</span>
              </label>
              <input id="c-nome" {...texto("nome")} autoComplete="name" maxLength={LIMITES.nome} aria-describedby="e-nome" aria-invalid={invalido("nome")} onBlur={aoSair("nome")} />
              <span className="erro" id="e-nome">
                {erros.nome}
              </span>
            </div>

            <div className={css.meia}>
              <label className={css.rotulo} htmlFor="c-email">
                Seu e-mail
              </label>
              <input id="c-email" {...texto("email")} type="email" autoComplete="email" maxLength={254} aria-describedby="e-email" aria-invalid={invalido("email")} onBlur={aoSair("email")} />
              <span className="erro" id="e-email">
                {erros.email}
              </span>
            </div>

            <div className={css.meia}>
              <label className={css.rotulo} htmlFor="c-fone">
                Seu WhatsApp, com DDD
              </label>
              <input id="c-fone" {...texto("fone")} type="tel" inputMode="tel" autoComplete="tel-national" maxLength={40} aria-describedby="e-fone" aria-invalid={invalido("fone")} onBlur={aoSair("fone")} />
              <span className="erro" id="e-fone">
                {erros.fone}
              </span>
            </div>

            {perfil && falaPorOrganizacao(perfil) && (
              <>
                <div className={css.meia}>
                  <label className={css.rotulo} htmlFor="c-emp">
                    Empresa ou instituição <span className="dica">opcional</span>
                  </label>
                  <input id="c-emp" {...texto("empresa")} autoComplete="organization" maxLength={LIMITES.empresa} />
                </div>
                <div className={css.meia}>
                  <label className={css.rotulo} htmlFor="c-cargo">
                    Cargo <span className="dica">opcional</span>
                  </label>
                  <input id="c-cargo" {...texto("cargo")} autoComplete="organization-title" maxLength={LIMITES.cargo} />
                </div>
              </>
            )}

            <div>
              <label className={css.rotulo} htmlFor="c-cid">
                Cidade e UF <span className="dica">opcional</span>
              </label>
              <input id="c-cid" {...texto("cidade")} autoComplete="address-level2" maxLength={LIMITES.cidade} />
            </div>

            <fieldset>
              <legend>
                Sua idade <span className="dica">opcional</span>
              </legend>
              <div className={css.opcoes}>
                {FAIXAS.map((f) => (
                  <label key={f}>
                    <input
                      type="radio"
                      name="idade"
                      value={f}
                      checked={v.idade === f}
                      onChange={() => {
                        idadeManual.current = true;
                        setDicaDaIdade("");
                        mudar("idade", f);
                      }}
                    />
                    {f}
                  </label>
                ))}
              </div>
              <p className={`dica ${css.dicaDaIdade}`} aria-live="polite">
                {dicaDaIdade}
              </p>
            </fieldset>

            {perfil && falaDeProjeto(perfil) && (
              <>
                <fieldset>
                  <legend>
                    Já desenvolveu algum projeto artístico ou literário? <span className="dica">opcional</span>
                  </legend>
                  <div className={css.opcoes}>
                    {(["sim", "nao"] as const).map((r) => (
                      <label key={r}>
                        <input type="radio" name="ja" value={r} checked={v.ja === r} onChange={() => mudar("ja", r)} />
                        {r === "sim" ? "Sim" : "Não"}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend>
                    Tem interesse em desenvolver um projeto? <span className="dica">opcional</span>
                  </legend>
                  <div className={css.opcoes}>
                    {(["sim", "nao"] as const).map((r) => (
                      <label key={r}>
                        <input type="radio" name="quer" value={r} checked={v.quer === r} onChange={() => mudar("quer", r)} />
                        {r === "sim" ? "Sim" : "Não"}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </>
            )}

            <div>
              <label className={css.rotulo} htmlFor="c-msg">
                <span>{perfil ? FRASES[perfil].pergunta : "O que você quer contar para a gente?"}</span> <span className="dica">opcional</span>
              </label>
              <textarea id="c-msg" {...texto("mensagem")} maxLength={LIMITES.mensagem} aria-describedby="resta" />
              <span className="dica" id="resta">
                {restam(v.mensagem)}
              </span>
            </div>

            <label className={css.caixa}>
              <input type="checkbox" name="avisos" checked={v.avisos} onChange={(e) => mudar("avisos", e.currentTarget.checked)} />
              <span>Quero receber avisos de editais e novidades</span>
            </label>

            <div>
              <label className={css.caixa}>
                <input
                  id="c-politica"
                  type="checkbox"
                  name="politica"
                  checked={v.politica}
                  aria-describedby="e-politica"
                  aria-invalid={invalido("politica")}
                  onChange={(e) => {
                    const novo = { ...v, politica: e.currentTarget.checked };
                    setV(novo);
                    setFalta("");
                    conferir("politica", novo);
                  }}
                />
                <span>
                  Li e aceito a{" "}
                  <a className="lk" href="/privacidade" data-politica>
                    política de privacidade
                  </a>
                </span>
              </label>
              <span className="erro" id="e-politica">
                {erros.politica}
              </span>
            </div>

            <div className={css.isca} aria-hidden="true">
              <label htmlFor="c-isca">Não preencha</label>
              <input id="c-isca" name="bot-field" tabIndex={-1} autoComplete="off" />
            </div>

            <button className={`acao ${css.enviar}`} disabled={estado === "enviando"}>
              {estado === "enviando" ? "Selando…" : "Selar e enviar"}
            </button>
            <p className={css.falta} role="alert">
              {falta}
            </p>
          </div>
        </form>

        <div ref={feito} id="feito" className={css.feito} tabIndex={-1} hidden={estado !== "feito"}>
          {estado === "feito" && <Selo perfil={enviado.perfil} nome={enviado.nome} className={css.carimbado} />}
          <div>
            <h3>Recebemos, {primeiroNome}. Que bom ter você aqui.</h3>
            <p>Uma pessoa da equipe vai ler a sua mensagem e responder pelo WhatsApp ou por e-mail.</p>
            <p>Este selo nasceu da frase que você escolheu e das letras do seu nome.</p>
            {FORMULARIO === "simulado" && <p className="dica">Ambiente de teste: nada foi enviado.</p>}
            <button
              type="button"
              className="acao"
              onClick={() => {
                setV(recomecar());
                focar.current = "perfil";
              }}
            >
              Escrever outra mensagem
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
