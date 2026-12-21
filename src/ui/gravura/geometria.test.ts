import { describe, expect, it } from "vitest";
import { anel, aneis, CAMINHO_DA_GOTA, desenharSelo, escalarCaminho, letrasDo, peso, semente } from "./geometria";

describe("anéis", () => {
  it("são fechados e crescem com o ano", () => {
    const raio = (d: string) => Math.max(...(d.match(/-?[\d.]+/g) ?? []).map((v) => Math.abs(Number(v))));
    expect(anel(1)).toMatch(/^M.*Z$/);
    expect(raio(anel(60))).toBeGreaterThan(raio(anel(10)));
    expect(aneis(63)).toHaveLength(63);
  });

  it("o traço fica entre 0,7 e 2,2", () => {
    for (let i = 0; i < 100; i++) {
      expect(Number(peso(i))).toBeGreaterThanOrEqual(0.7);
      expect(Number(peso(i))).toBeLessThanOrEqual(2.2);
    }
  });

  it("a gota é o 22º anel ampliado", () => {
    expect(CAMINHO_DA_GOTA).toBe(escalarCaminho(anel(22, 3), 1.08));
  });
});

describe("selo", () => {
  it("mesmo nome, mesmo selo; nome diferente, selo diferente", () => {
    expect(desenharSelo("artista", "Maria")).toEqual(desenharSelo("artista", "Maria"));
    expect(desenharSelo("artista", "Maria")).not.toEqual(desenharSelo("artista", "Mário"));
  });

  it("ignora acentos e o que não é letra", () => {
    expect(letrasDo("José da Silva, 2ª")).toBe("josedasilva");
    expect(desenharSelo("outro", "José")).toEqual(desenharSelo("outro", "jose!"));
  });

  it("cada perfil tem a sua estrutura", () => {
    expect(desenharSelo("parceiro", "Ana").nucleos).toHaveLength(1);
    expect(desenharSelo("outro", "Ana").linhas).toHaveLength(1);
    expect(desenharSelo("instituicao", "Ana").linhas.every((l) => !l.d.endsWith("Z"))).toBe(true);
    expect(desenharSelo("artista", "Ana").linhas).toHaveLength(9 + 3 * 2);
    expect(desenharSelo("", "").linhas).toHaveLength(9);
  });

  it("nome comprido não passa de 40 linhas", () => {
    expect(desenharSelo("artista", "a".repeat(80)).linhas).toHaveLength(40);
  });

  it("a semente é determinística e fica entre 0 e 1", () => {
    const a = semente("maturarte");
    const b = semente("maturarte");
    for (let i = 0; i < 50; i++) {
      const v = a();
      expect(v).toBe(b());
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});
