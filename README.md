# Maturarte · site institucional

Site da Maturarte, iniciativa que apoia pessoas com mais de 50 anos a começar ou retomar a carreira nas artes visuais e na literatura.


## Stack

- Next.js 16.5 (App Router, Cache Components), React 19.3, TypeScript 6.0 estrito
- CSS Modules com os tokens da marca, sem framework de CSS
- Zod 4 para validar tudo o que entra
- Netlify: hospedagem, Netlify Forms (contato), Netlify Blobs (leituras e contadores), limite de pedidos na borda
- Mailchimp: único serviço de fora, só para quem pediu para receber e-mails (confirmação dupla)
- Vitest (unidade), Playwright e axe (ponta a ponta e acessibilidade)

ESLint fica na versão 9 porque os plugins que o `eslint-config-next` usa (react, jsx-a11y, import) ainda não aceitam a 10.

## Rodar

Node 22.12 ou mais novo (a Netlify usa o 24).

```bash
npm ci
cp .env.example .env.local   # opcional: sem nada, o site roda com textos de exemplo e envios simulados
npm run dev                   # http://localhost:3000
```

Verificações:

```bash
npm run lint
npm run typecheck
npm test                      # unidade
npm run build && npm run test:e2e   # ponta a ponta, no build de produção
```

Num ambiente com Chromium já instalado, aponte o Playwright para ele com `PW_CHROMIUM=/caminho/do/chromium`.

## Arquitetura

```
src/
  dominio/     regras da Maturarte: perfis, idade, telefone, contato, leituras. Sem framework.
  aplicacao/   casos de uso e portas: registrar contato, inscrever na newsletter, listar leituras.
  infra/       implementações das portas: Mailchimp, Netlify Blobs, memória, ambiente.
  config/      configuração pública (NEXT_PUBLIC_*).
  ui/          componentes, estilos e gravuras (geometria pura, testada).
  app/         rotas do Next: páginas, rota da newsletter, sitemap, robots.
netlify/
  functions/formulario.mts       a cada envio do formulário, leva ao Mailchimp quem marcou a caixa de avisos
  edge-functions/limite.ts       limite de pedidos por IP na rota da newsletter
public/__forms.html              declaração do formulário para a Netlify Forms
```

Regras que o lint confere: domínio e aplicação não importam Next, React, Netlify, infraestrutura nem interface; o domínio não importa os casos de uso. As camadas internas usam caminhos relativos, para que a função da Netlify empacote sem depender dos atalhos do TypeScript.

## Variáveis de ambiente

Veja [.env.example](.env.example). As privadas (`MAILCHIMP_*`) ficam só no painel da Netlify, com escopo de **produção**: prévias nunca escrevem na lista real. As públicas por contexto estão no [netlify.toml](netlify.toml).

## Ao criar as contas (checklist)

Netlify (conta no e-mail que recebe as mensagens):

1. Importar o repositório. O build já está no `netlify.toml`.
2. Forms: ligar a detecção de formulários, aviso por e-mail para a equipe, com **assunto fixo** (o formulário não tem campo de assunto de propósito).
3. Variáveis: `MAILCHIMP_API_KEY`, `MAILCHIMP_LIST_ID` e, se quiser, `MAILCHIMP_LIMITE_DIARIO`, todas com escopo de produção. `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP`, `NEXT_PUBLIC_EMAIL_CONTATO` e `NEXT_PUBLIC_SUBSTACK` quando a equipe confirmar.
4. Na primeira prévia, conferir: o limite da borda na rota da newsletter e a regra geral comentada no `netlify.toml`.

Mailchimp:

1. Audiência com confirmação dupla ligada.
2. Campos de texto `WHATS` e `CIDADE` (o nome vai no `FNAME`, que já existe). Sem eles, o site guarda só o nome.
3. Perfil, faixa de idade e origem chegam como etiquetas (`perfil-artista`, `idade-60-a-69`, `origem-contato`), criadas sozinhas.

## Ainda falta

- Painel `/painel` para cadastrar, ordenar e ocultar os textos do Substack (as telas vêm antes do código).
- Logo oficial e licença da Tan Nimbus (até lá, títulos em Gloock, que tem licença aberta).
- Número do WhatsApp, e-mail da equipe, endereço do Substack, CNPJ e revisão jurídica da política.
- Imagem de compartilhamento (Open Graph) e propriedade no Google Search Console, com o domínio.
