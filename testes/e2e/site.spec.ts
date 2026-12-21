import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const PADROES = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

function vigiarErros(page: Page) {
  const erros: string[] = [];
  page.on("console", (m) => m.type() === "error" && erros.push(m.text()));
  page.on("pageerror", (e) => erros.push(String(e)));
  return erros;
}

async function semViolacoes(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(PADROES).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

test.describe("páginas", () => {
  test("a Início abre sem erros, com cabeçalhos de segurança", async ({ page }) => {
    const erros = vigiarErros(page);
    const resposta = await page.goto("/");
    const cabecalhos = resposta!.headers();
    expect(cabecalhos["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(cabecalhos["strict-transport-security"]).toContain("max-age=63072000");
    expect(cabecalhos["x-content-type-options"]).toBe("nosniff");
    expect(cabecalhos["x-powered-by"]).toBeUndefined();
    await expect(page).toHaveTitle(/Maturarte/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("A arte não tem prazo de validade.");
    await expect(page.locator("#aneis path")).toHaveCount(63);
    expect(erros).toEqual([]);
  });

  for (const caminho of ["/", "/textos", "/privacidade"]) {
    test(`acessibilidade em ${caminho}`, async ({ page }) => {
      await page.goto(caminho);
      await page.waitForLoadState("networkidle");
      await semViolacoes(page);
    });
  }

  test("todos os textos abrem no Substack, em outra aba", async ({ page }) => {
    await page.goto("/textos");
    const links = page.locator("#textos ol a");
    await expect(links).toHaveCount(8);
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
    }
    await expect(page.locator('#menu a[href="/#leituras"]')).toHaveAttribute("aria-current", "page");
  });

  test("página que não existe", async ({ page }) => {
    const r = await page.goto("/nao-existe");
    expect(r!.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("não existe");
  });

  test("robots e sitemap", async ({ request }) => {
    expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /api/");
    expect(await (await request.get("/sitemap.xml")).text()).toContain("/textos");
  });
});

test.describe("formulário de contato", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/#contato");
    // os anéis só aparecem depois que a página ganha vida no navegador
    await expect(page.locator("#aneis path")).toHaveCount(63);
  });

  test("aponta o que falta e leva o foco ao primeiro campo", async ({ page }) => {
    await page.getByRole("button", { name: "Selar e enviar" }).click();
    await expect(page.locator("#carta").getByRole("alert")).toHaveText(/Antes de enviar, confira: a frase que combina com você, nome, e-mail, WhatsApp, política de privacidade\./);
    await expect(page.locator('input[name="perfil"]').first()).toBeFocused();
    await expect(page.locator("#e-email")).toHaveText("Confira o e-mail. Exemplo: nome@email.com");
  });

  test("perfil, nome e selo; envio mostra o selo carimbado", async ({ page }) => {
    await page.getByText("Eu apoio quem cria.").click();
    await expect(page.getByLabel("Empresa ou instituição opcional")).toBeVisible();
    await expect(page.getByText("Já desenvolveu algum projeto")).toHaveCount(0);
    await page.getByLabel("Como você assina? seu nome").fill("Joana Prado");
    await expect(page.getByText("Dois centros que, juntos, viram um. As letras do seu nome fazem o resto.")).toBeVisible();
    await page.locator("#c-email").fill("joana@empresa.com.br");
    await page.getByLabel("Seu WhatsApp, com DDD").fill("11912345678");
    await page.getByLabel("Seu WhatsApp, com DDD").blur();
    await expect(page.getByLabel("Seu WhatsApp, com DDD")).toHaveValue("(11) 91234-5678");
    await page.locator('input[name="politica"]').check();
    await page.getByRole("button", { name: "Selar e enviar" }).click();
    await expect(page.getByRole("heading", { name: "Recebemos, Joana. Que bom ter você aqui." })).toBeVisible();
    await expect(page.locator("#feito")).toBeFocused();
    await page.getByRole("button", { name: "Escrever outra mensagem" }).click();
    await expect(page.getByLabel("Como você assina? seu nome")).toHaveValue("");
  });

  test("a idade do começo marca a faixa só se a pessoa mexer", async ({ page }) => {
    await expect(page.locator('input[name="idade"]:checked')).toHaveCount(0);
    await page.locator("#anos").fill("72");
    await expect(page.locator('input[name="idade"][value="70 ou mais"]')).toBeChecked();
    await expect(page.getByText("Marcamos pela idade que você escolheu no começo da página.")).toBeVisible();
  });

  test("a carta para parceiros já escolhe a frase do parceiro", async ({ page }) => {
    await page.getByRole("link", { name: "Quero ser parceiro" }).click();
    await expect(page.locator('input[name="perfil"][value="parceiro"]')).toBeChecked();
    await expect(page.getByText("O que vocês querem tornar possível?")).toBeVisible();
  });

  test("a frase da conversa vira a mensagem do formulário", async ({ page }) => {
    await page.getByLabel("Seu momento").selectOption("quero voltar");
    await page.getByLabel("Sua arte").selectOption("desenho");
    await page.getByRole("link", { name: "Prefiro o formulário" }).click();
    await expect(page.locator("#c-msg")).toHaveValue("Eu quero voltar ao desenho.");
    await expect(page.locator('input[name="perfil"][value="artista"]')).toBeChecked();
  });
});

test.describe("newsletter", () => {
  test("pede o que falta e confirma o pedido", async ({ page }) => {
    await page.goto("/#newsletter");
    const form = page.locator("#news");
    await form.getByRole("button", { name: "Quero receber" }).click();
    await expect(form.getByRole("status")).toHaveText(/Antes de enviar: escreva o seu nome; confira o e-mail/);
    await form.getByLabel("Nome", { exact: true }).fill("Ana");
    await form.getByLabel("E-mail", { exact: true }).fill("ana@email.com");
    await form.locator('input[name="aceite"]').check();
    await form.getByRole("button", { name: "Quero receber" }).click();
    await expect(form.getByRole("status")).toHaveText("Pronto, você está na lista. As novidades da Maturarte chegam no seu e-mail.");
  });

  test("a rota recusa pedidos de fora e formatos errados", async ({ request, baseURL }) => {
    const corpo = { nome: "Ana", email: "ana@email.com", aceite: true };
    expect((await request.post("/api/newsletter", { data: corpo })).status()).toBe(403);
    expect((await request.post("/api/newsletter", { data: corpo, headers: { Origin: "https://golpe.example" } })).status()).toBe(403);
    expect((await request.post("/api/newsletter", { form: corpo, headers: { Origin: baseURL! } })).status()).toBe(415);
    expect((await request.post("/api/newsletter", { data: { ...corpo, aceite: false }, headers: { Origin: baseURL! } })).status()).toBe(400);
    expect((await request.post("/api/newsletter", { data: { ...corpo, site: "http://spam" }, headers: { Origin: baseURL! } })).status()).toBe(200);
    expect((await request.post("/api/newsletter", { data: { nome: "x".repeat(3000) }, headers: { Origin: baseURL! } })).status()).toBe(413);
  });
});

test.describe("contato para a lista de e-mails", () => {
  const corpo = { perfil: "Artista ou escritor(a)", nome: "Ana", email: "ana@email.com", fone: "(11) 91234-5678", cidade: "—", idade: "—", avisos: "Sim", politica: "Sim" };

  test("a rota recusa pedidos de fora e formatos errados", async ({ request, baseURL }) => {
    expect((await request.post("/api/contato", { data: corpo })).status()).toBe(403);
    expect((await request.post("/api/contato", { data: corpo, headers: { Origin: "https://golpe.example" } })).status()).toBe(403);
    expect((await request.post("/api/contato", { form: corpo, headers: { Origin: baseURL! } })).status()).toBe(415);
    expect((await request.post("/api/contato", { data: { ...corpo, email: "x" }, headers: { Origin: baseURL! } })).status()).toBe(400);
    expect((await request.post("/api/contato", { data: { ...corpo, "bot-field": "spam" }, headers: { Origin: baseURL! } })).status()).toBe(200);
    expect((await request.post("/api/contato", { data: { nome: "x".repeat(3000) }, headers: { Origin: baseURL! } })).status()).toBe(413);
  });

  test("aceita o envio do formulário com a caixa marcada", async ({ request, baseURL }) => {
    expect((await request.post("/api/contato", { data: corpo, headers: { Origin: baseURL! } })).status()).toBe(200);
  });
});

test.describe("rodapé", () => {
  test("mostra só os canais configurados, com nome e endereço", async ({ page }) => {
    await page.goto("/");
    const rodape = page.locator("footer");
    await expect(rodape.getByRole("link", { name: /Instagram/ })).toHaveAttribute("href", "https://www.instagram.com/ato_arte_matura/");
    await expect(rodape).not.toContainText("a confirmar");
    await expect(rodape).not.toContainText("CNPJ a informar");
  });
});

test.describe("navegação", () => {
  test("a política abre ao lado e fecha", async ({ page }) => {
    await page.goto("/");
    await page.locator("footer").getByRole("link", { name: "Política de privacidade" }).click();
    const janela = page.getByRole("dialog", { name: "Política de privacidade" });
    await expect(janela).toBeVisible();
    await expect(janela).toContainText("Mailchimp");
    await janela.getByRole("button", { name: "Entendi" }).click();
    await expect(janela).toBeHidden();
  });

  test("menu do celular abre, marca onde a pessoa está e fecha com Esc", async ({ page, isMobile }) => {
    test.skip(!isMobile, "só no celular");
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await page.locator("#parceiros").evaluate((el) => el.scrollIntoView());
    // clique pela posição, como um dedo: o clique do Playwright rolaria a página antes
    const caixa = (await page.getByRole("button", { name: "Menu" }).boundingBox())!;
    await page.mouse.click(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
    await expect(page.getByRole("button", { name: "Fechar" })).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("navigation", { name: "Principal" }).locator('[aria-current="location"]')).toContainText("Para parceiros");
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
  });
});
