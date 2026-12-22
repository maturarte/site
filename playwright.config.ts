import { defineConfig, devices } from "@playwright/test";
import { AMBIENTE_DE_TESTE } from "./testes/e2e/ambiente";

const PORTA = 3100;
// Em ambientes que já têm um Chromium instalado, aponte para ele (ex.: PW_CHROMIUM=/opt/pw-browsers/chromium).
const chromium = process.env.PW_CHROMIUM;

export default defineConfig({
  testDir: "testes/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORTA}`,
    trace: "off",
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    launchOptions: chromium ? { executablePath: chromium } : {},
  },
  projects: [
    { name: "computador", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "celular", use: { ...devices["Pixel 7"] } },
  ],
  // Testa o build de produção (rode "npm run build" antes).
  webServer: {
    command: `npx next start -p ${PORTA}`,
    url: `http://localhost:${PORTA}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    env: { ...(process.env as Record<string, string>), ...AMBIENTE_DE_TESTE },
  },
});
