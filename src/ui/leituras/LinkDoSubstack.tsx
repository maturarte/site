import type { ReactNode } from "react";

/** Os textos abrem no Substack, em outra aba, sem levar dados da visita. */
export function LinkDoSubstack({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  return (
    <a className={className} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr">, abre em outra aba</span>
    </a>
  );
}
