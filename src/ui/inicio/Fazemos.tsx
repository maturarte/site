import { Prova } from "./Prova";
import css from "./Fazemos.module.css";

const PERA = "M232 96C206 100 196 140 190 178C180 226 132 244 132 308C132 366 180 392 236 390C294 388 336 362 334 306C332 248 286 228 274 180C266 140 258 94 232 96Z";
const SOMBRA =
  "M318 262C324 296 314 328 288 360M307 265C313 299 303 329 277 358M296 268C302 302 292 330 266 356M285 271C291 305 281 331 255 354M274 274C280 308 270 332 244 352M263 277C269 311 259 333 233 350M252 280C258 314 248 334 222 348M241 283C247 317 237 335 211 346M230 286C236 320 226 336 200 344";
const DEITADA = "translate(650 48) rotate(74) scale(.86)";

function Peras() {
  return (
    <svg viewBox="0 0 700 430" role="img" aria-label="Duas peras maduras desenhadas a traço">
      <path pathLength={1} strokeWidth={3} d="M20 394C180 386 420 402 684 390" />
      <path pathLength={1} className={css.cheio} strokeWidth={6} d={PERA} />
      <path pathLength={1} strokeWidth={8} d="M234 98C232 76 240 56 258 44" />
      <path pathLength={1} strokeWidth={4} d="M246 66C270 28 322 32 344 52C318 80 272 88 246 66ZM246 66C280 60 312 54 344 52" />
      <path pathLength={1} strokeWidth={2.5} d={SOMBRA} />
      <path pathLength={1} className={css.cheio} strokeWidth={7} d={PERA} transform={DEITADA} />
      <path pathLength={1} strokeWidth={9} d="M234 98C232 80 226 66 214 54" transform={DEITADA} />
      <path pathLength={1} strokeWidth={3} d={SOMBRA} transform={DEITADA} />
    </svg>
  );
}

export function Fazemos() {
  return (
    <section id="fazemos" aria-labelledby="fazemos-t">
      <h2 id="fazemos-t">O que a gente faz, fazendo</h2>

      <div className={css.oficio}>
        <div className={css.texto}>
          <h3>Literatura</h3>
          <p>Do manuscrito à publicação. A gente acompanha quem quer ver o próprio livro no mundo.</p>
        </div>
        <Prova como="p">
          Um dia eu <del>escrevia.</del> <ins>escrevo.</ins> <br />
          Já era <del>tarde.</del> <ins>hora.</ins>
        </Prova>
      </div>

      <div className={css.oficio}>
        <div className={css.texto}>
          <h3>Artes visuais</h3>
          <p>Pintura, desenho, colagem, gravura e fotografia, com caminhos até a exposição.</p>
        </div>
        <Prova>
          <Peras />
        </Prova>
      </div>

      <div className={css.oficio}>
        <div className={css.texto}>
          <h3>Projetos e formação</h3>
          <p>
            A gente escreve o seu projeto para leis de incentivo, ou te ensina a escrever. Começa por traduzir a língua do edital. A&nbsp;gente também dá workshops,
            palestras e cursos, online e presenciais.
          </p>
        </div>
        <Prova>
          <dl>
            <div className={css.cab}>
              <dt>O edital diz,</dt> <dd>a gente traduz</dd>
            </div>
            <div>
              <dt>“Proponente”</dt>
              <dd>
                Quem apresenta o projeto. <ins>Pode ser você.</ins>
              </dd>
            </div>
            <div>
              <dt>“Contrapartida social”</dt>
              <dd>
                O que o projeto <ins>devolve para as pessoas.</ins>
              </dd>
            </div>
            <div>
              <dt>“Plano de distribuição”</dt>
              <dd>
                Quem vai receber a obra, <ins>e&nbsp;como.</ins>
              </dd>
            </div>
          </dl>
        </Prova>
      </div>
    </section>
  );
}
