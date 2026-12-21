import { LinkParaContato } from "./LinkParaContato";
import css from "./Carta.module.css";

export function Carta() {
  return (
    <section id="parceiros" className="noite" aria-labelledby="parceiros-t">
      <div className={css.carta}>
        <h2 id="parceiros-t">Uma carta para quem patrocina cultura</h2>
        <div className={css.corpo}>
          <p>Quando se fala em longevidade, a conversa quase sempre começa pela saúde e termina na renda. Propomos outra entrada: a economia criativa.</p>
          <p>Há gente com cinquenta, sessenta, oitenta anos com um livro na gaveta ou uma tela pela metade. Falta projeto, caminho e quem apoie.</p>
          <p>
            Estruturamos projetos para a Rouanet, o ProAC e a Aldir Blanc, com contrapartidas claras. Nossos primeiros projetos começam em 2027. Quem
            chega agora ajuda a desenhá-los.
          </p>
          <p>Equipe Maturarte</p>
          <div>
            <LinkParaContato className="acao" perfil="parceiro">
              Quero ser parceiro
            </LinkParaContato>
          </div>
        </div>
      </div>
    </section>
  );
}
