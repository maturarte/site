import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { SENHA_DE_TESTE } from "./ambiente";

async function semViolacoes(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

test.describe("painel dos textos", () => {
  test("pede senha, recusa a errada e não aparece para buscadores", async ({ page }) => {
    const resposta = await page.goto("/painel");
    await expect(page).toHaveURL(/\/painel\/entrar$/);
    expect(resposta!.headers()["x-robots-tag"]).toContain("noindex");
    await semViolacoes(page);
    await page.getByLabel("Senha", { exact: true }).fill("nao-e-essa");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.locator("#erro-entrada")).toContainText("Senha incorreta");
    expect(await page.context().cookies()).toEqual([]);
  });

  test("cadastra, oculta e exclui um texto, e o site acompanha", async ({ page }, info) => {
    const titulo = `Texto de teste (${info.project.name})`;
    const link = `https://maturarte.substack.com/p/teste-${info.project.name}`;

    await page.goto("/painel/entrar");
    await page.getByLabel("Senha", { exact: true }).fill(SENHA_DE_TESTE);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Textos do Substack" })).toBeVisible();
    await semViolacoes(page);
    const [sessao] = await page.context().cookies();
    expect(sessao).toMatchObject({ name: "__Host-maturarte-painel", httpOnly: true, secure: true, sameSite: "Strict" });

    await page.getByLabel("Link do Substack").fill(link);
    await page.getByLabel("Título").fill(titulo);
    await page.getByRole("button", { name: "Salvar texto" }).click();
    await expect(page.getByRole("status")).toContainText("Texto adicionado");
    const item = page.getByRole("listitem").filter({ hasText: titulo });
    await expect(item).toContainText("aparece na Início");

    await page.goto("/textos");
    await expect(page.getByText(titulo).first()).toBeVisible();

    await page.goto("/painel");
    await item.getByRole("button", { name: /^Ocultar/ }).click();
    await expect(item).toContainText("Oculto");

    await item.getByRole("button", { name: /^Excluir/ }).click();
    await page.getByRole("button", { name: "Sim, excluir" }).click();
    await expect(page.getByRole("status")).toContainText("Texto excluído");
    await expect(page.getByRole("listitem").filter({ hasText: titulo })).toHaveCount(0);

    await page.getByRole("button", { name: "Sair" }).click();
    await expect(page).toHaveURL(/\/painel\/entrar$/);
  });
});
