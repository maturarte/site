import type { Perfil } from "@/dominio/perfil";

/**
 * Geometria das gravuras. Funções puras: o mesmo número ou o mesmo nome dão sempre o mesmo desenho.
 * Coordenadas com uma casa decimal, para o SVG ficar leve.
 */
const casa = (v: number) => v.toFixed(1);
const caminho = (pontos: readonly (readonly [number, number])[], fecha: boolean) =>
  "M" + pontos.map(([x, y]) => `${casa(x)} ${casa(y)}`).join("L") + (fecha ? "Z" : "");

/** Um anel por ano: o raio cresce e a irregularidade se acumula com o tempo. */
export function anel(i: number, s = 1, n = 96): string {
  const r = 20 + i * 2.75 + Math.sin(i * 1.7 + s) * 1.1;
  const w = Math.min(1, i / 40);
  const pontos: [number, number][] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const f =
      1 +
      w *
        (0.055 * Math.sin(2 * a + s) +
          0.04 * Math.sin(3 * a + s * 2 + i * 0.018) +
          0.022 * Math.sin(5 * a - i * 0.05 + s) +
          0.012 * Math.sin(9 * a + i * 0.11));
    pontos.push([r * f * Math.cos(a), r * f * Math.sin(a)]);
  }
  return caminho(pontos, true);
}

/** Espessura do traço de cada anel, entre 0,7 e 2,2. */
export function peso(i: number): string {
  return (0.7 + 1.5 * Math.abs(Math.sin(i * 2.3))).toFixed(2);
}

export function aneis(quantos: number, s = 1): string[] {
  return Array.from({ length: quantos }, (_, i) => anel(i + 1, s));
}

export function escalarCaminho(d: string, fator: number): string {
  return d.replace(/-?[\d.]+/g, (v) => (Number(v) * fator).toFixed(1));
}

/** A gota de tinta amarela: o 22º anel, um pouco maior. */
export const CAMINHO_DA_GOTA = escalarCaminho(anel(22, 3), 1.08);

/** Gerador de números a partir de um texto (FNV-1a e um embaralhador): mesmo texto, mesma sequência. */
export function semente(texto: string): () => number {
  let x = 2166136261;
  for (const c of texto) x = Math.imul(x ^ (c.codePointAt(0) ?? 0), 16777619);
  return () => ((x = (Math.imul(x ^ (x >>> 15), 2246822519) + 0x9e3779b9) | 0) >>> 0) / 4294967296;
}

export type Selo = {
  nucleos: string[];
  linhas: { d: string; largura: string }[];
};

/** Só as letras, sem acento, em minúsculas. */
export function letrasDo(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/[^a-zA-Z]/g, "")
    .toLowerCase();
}

/**
 * O selo: o perfil dá a estrutura, as letras do nome dão a irregularidade e o número de linhas.
 * artista: um centro que cresce para o lado que quer. parceiro: dois centros que viram um (ovais de Cassini).
 * instituicao: anéis que abrem passagem. outro: uma linha só, que continua.
 */
export function desenharSelo(perfil: Perfil | "", nome: string): Selo {
  const letras = letrasDo(nome);
  const s = semente(letras || "m");
  const ondas = [2, 3, 4, 5, 7].map((k) => [k, (0.018 + s() * 0.055) / (k > 4 ? 2 : 1), s() * 6.28] as const);
  const gira = s() * 6.28;
  const q = Math.min(40, 9 + letras.length * 2);
  const R = 178;

  const torce = (x: number, y: number): [number, number] => {
    const a = Math.atan2(y, x);
    const d = Math.hypot(x, y);
    const w = Math.min(1, d / 120);
    let m = 1;
    for (const [k, v, o] of ondas) m += w * v * Math.sin(k * a + o + d * 0.006);
    return [x * m, y * m];
  };
  const giro = perfil === "parceiro" ? -0.95 + (s() - 0.5) * 0.5 : 0;
  const vira = ([x, y]: readonly [number, number]): [number, number] => [
    x * Math.cos(giro) - y * Math.sin(giro),
    x * Math.sin(giro) + y * Math.cos(giro),
  ];
  const linha = (pontos: (readonly [number, number])[], fecha = false) =>
    caminho(
      pontos.map((p) => torce(...vira(p))),
      fecha,
    );
  const volta = (g: (a: number) => readonly [number, number], n = 120) => Array.from({ length: n }, (_, i) => g((i / n) * Math.PI * 2));
  const L: string[] = [];

  if (perfil === "parceiro") {
    const c = 74;
    for (let i = 1; i <= q; i++) {
      const b = 0.62 + (i / q) * 1.68;
      if (b < 0.985) {
        for (const lado of [-1, 1]) {
          L.push(
            linha(
              volta((a) => {
                let baixo = 0;
                let alto = 1;
                for (let k = 0; k < 22; k++) {
                  const m = (baixo + alto) / 2;
                  if (m * Math.hypot(2 + m * Math.cos(a), m * Math.sin(a)) < b * b) baixo = m;
                  else alto = m;
                }
                return [lado * c * (1 + baixo * Math.cos(a)), c * baixo * Math.sin(a)];
              }),
              true,
            ),
          );
        }
      } else if (b > 1.015) {
        L.push(
          linha(
            volta((a) => {
              const d = c * Math.sqrt(Math.max(0, Math.cos(2 * a) + Math.sqrt(Math.max(0, b ** 4 - Math.sin(2 * a) ** 2))));
              return [d * Math.cos(a), d * Math.sin(a)];
            }),
            true,
          ),
        );
      }
    }
  } else if (perfil === "instituicao") {
    for (let i = 1; i <= q; i++) {
      const d = 20 + (i / q) * (R - 20);
      const v = Math.asin(Math.min(0.9, 24 / d));
      L.push(
        linha(
          Array.from({ length: 110 }, (_, k) => {
            const a = Math.PI / 2 + v + (k / 109) * (Math.PI * 2 - 2 * v);
            return [d * Math.cos(a), d * Math.sin(a)] as const;
          }),
        ),
      );
    }
  } else if (perfil === "outro") {
    const voltas = Math.round(q * 0.72);
    const N = voltas * 90;
    L.push(
      linha(
        Array.from({ length: N + 1 }, (_, k) => {
          const a = (k / 90) * Math.PI * 2 + gira;
          const d = 20 + (k / N) * (R - 20);
          return [d * Math.cos(a), d * Math.sin(a)] as const;
        }),
      ),
    );
  } else {
    for (let i = 1; i <= q; i++) {
      const d = 20 + (i / q) * (R - 20);
      const e = (1 - i / q) * 34;
      L.push(linha(volta((a) => [d * Math.cos(a) + e * Math.cos(gira), d * Math.sin(a) + e * Math.sin(gira)]), true));
    }
  }

  const centros: [number, number][] =
    perfil === "parceiro" ? [vira([-74, 0])] : [!perfil || perfil === "artista" ? [34 * Math.cos(gira), 34 * Math.sin(gira)] : [0, 0]];
  const nucleos = centros.map(([x, y]) => {
    const p = torce(x, y);
    return caminho(
      volta((a) => {
        const z = 13 + Math.sin(3 * a + gira) * 1.6;
        return [p[0] + z * Math.cos(a), p[1] + z * Math.sin(a)];
      }, 40),
      true,
    );
  });

  return {
    nucleos,
    linhas: L.map((d, i) => ({ d, largura: (1.1 + 1.7 * Math.abs(Math.sin(i * 2.3 + gira))).toFixed(2) })),
  };
}
