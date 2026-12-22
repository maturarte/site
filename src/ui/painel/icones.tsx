/** Ícones de traço do painel, 24 × 24, na cor do texto. */
const Traco = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d={d} />
  </svg>
);

export const IconeSubir = () => <Traco d="M12 19V5M5 12l7-7 7 7" />;
export const IconeDescer = () => <Traco d="M12 5v14M5 12l7 7 7-7" />;
export const IconeOlho = () => <Traco d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />;
export const IconeOlhoFechado = () => <Traco d="M3 3l18 18M10.6 5.1A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2" />;
export const IconeLapis = () => <Traco d="M4 20h4L19 9l-4-4L4 16v4z" />;
export const IconeLixeira = () => <Traco d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />;
