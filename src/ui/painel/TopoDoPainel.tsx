import { LogoComMancha } from "@/ui/comum/Logo";
import css from "./Painel.module.css";

const hora = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });

export function TopoDoPainel({ vence, sair }: { vence: number; sair: () => Promise<void> }) {
  return (
    <header className={css.topo}>
      <div className={css.topoMarca}>
        <LogoComMancha />
        <span className={css.selo}>Painel</span>
      </div>
      <nav aria-label="Painel" className={css.topoNav}>
        <a href="/" target="_blank" rel="noopener">
          Ver o site<span className="sr"> (abre em outra aba)</span>
        </a>
        <span className={css.sessao}>Sessão até {hora.format(vence)}</span>
        <form action={sair}>
          <button type="submit">Sair</button>
        </form>
      </nav>
    </header>
  );
}
