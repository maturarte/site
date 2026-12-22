# Maturarte · site institucional

Site institucional da Maturarte, iniciativa que apoia pessoas com mais de 50 anos a começar ou retomar a carreira nas artes visuais e na literatura.

## Stack

| Área | Tecnologia |
| --- | --- |
| Framework | Next.js 16.5 (App Router, Cache Components) e React 19.3 |
| Linguagem | TypeScript 6.0 em modo estrito |
| Estilos | CSS Modules com os tokens da marca, sem framework de CSS |
| Validação | Zod 4, em todas as entradas |
| Hospedagem | Netlify: Forms, Functions, Edge Functions e Blobs |
| E-mail | Mailchimp, com inscrição direta de quem autoriza |
| Testes | Vitest (unidade), Playwright e axe (ponta a ponta e acessibilidade) |

## Requisitos

Node.js 22.12 ou superior (produção em Node 24) e npm.

## Como rodar

```bash
npm ci
cp .env.example .env.local   # opcional
npm run dev                  # http://localhost:3000
```

Sem variáveis configuradas, o site roda com textos de exemplo e envios simulados.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm run lint` | ESLint, incluindo as regras de dependência entre camadas |
| `npm run typecheck` | Gera os tipos das rotas e confere o TypeScript |
| `npm test` | Testes de unidade |
| `npm run test:e2e` | Testes de ponta a ponta e de acessibilidade (rode `npm run build` antes) |
| `npm run verificar` | Lint, tipos e testes de unidade em sequência |

Em ambientes com Chromium já instalado, aponte o Playwright para ele com `PW_CHROMIUM=/caminho/do/chromium`.

## Estrutura

```
src/
  dominio/        regras de negócio puras: perfis, faixas de idade, telefone, contato, newsletter, leituras, painel, imagens
  aplicacao/      casos de uso e as portas (interfaces) de que eles dependem
  infra/          implementações das portas: Mailchimp, Netlify Blobs, memória, ambiente, senha, sessão, Substack
  config/         configuração pública (variáveis NEXT_PUBLIC_*)
  ui/
    comum/        moldura do site: cabeçalho, rodapé, newsletter, política de privacidade, botão de WhatsApp
    inicio/       seções da página inicial e formulário de contato
    leituras/     cards e índice dos textos do Substack
    painel/       telas do painel dos textos
    gravura/      geometria das ilustrações (funções puras, testadas)
    fontes/       fontes locais e respectivas licenças
  app/            rotas do Next: (site) com as páginas públicas, painel, capas enviadas, API, sitemap e robots
netlify/
  edge-functions/ limite de pedidos por IP na API e na entrada do painel
public/           arquivos estáticos e declaração do formulário para o Netlify Forms
testes/e2e/       testes de ponta a ponta
docs/             arquitetura e implantação
```

## Documentação

- [Arquitetura](docs/arquitetura.md): camadas, fluxos de dados, segurança, cache e testes.
- [Implantação](docs/implantacao.md): Netlify, painel dos textos, Mailchimp, variáveis de ambiente e domínio.

## Qualidade

O GitHub Actions roda, a cada push e pull request: lint, tipos, testes de unidade, auditoria de dependências, build e testes de ponta a ponta com verificação WCAG 2.2 AA. O Dependabot propõe atualizações semanais de npm e mensais das actions.

O ESLint fica na versão 9 enquanto os plugins usados pelo `eslint-config-next` (react, jsx-a11y e import) não aceitam a 10.
