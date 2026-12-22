# Arquitetura

## Camadas

O código segue uma arquitetura em camadas, com as dependências apontando para dentro: as regras de negócio não conhecem framework, hospedagem nem serviços externos.

| Camada | Pasta | Responsabilidade |
| --- | --- | --- |
| Domínio | `src/dominio` | Regras e validação (Zod): perfis, faixas de idade, telefone, e-mail, contato, newsletter, frase do WhatsApp, leituras |
| Aplicação | `src/aplicacao` | Casos de uso (`registrarContato`, `inscreverNaNewsletter`, `listarLeituras`) e as portas que eles usam (`portas.ts`) |
| Infraestrutura | `src/infra` | Adaptadores das portas: Mailchimp, Netlify Blobs, memória, relógio e leitura do ambiente; a composição fica em `montar.ts` |
| Interface | `src/ui` | Componentes React e estilos |
| Rotas | `src/app` | Páginas, API, sitemap e robots do Next; ligam a interface aos casos de uso |

Regras conferidas pelo ESLint:

- `dominio` e `aplicacao` não importam Next, React, Netlify, `infra`, `ui` nem `app`.
- `dominio` não importa `aplicacao`.
- As camadas internas usam caminhos relativos, sem depender dos atalhos do TypeScript.

## Fluxos

### Formulário de contato

1. O navegador valida os campos com as mesmas regras do domínio e envia para o Netlify Forms (`public/__forms.html` declara o formulário). As respostas vão por extenso ("Sim", "Não", "Artista ou escritor(a)") e o que ficou em branco vai como travessão, para o aviso por e-mail ser lido sem tradução.
2. A Netlify filtra spam (campo isca `bot-field` e filtro automático) e guarda o envio.
3. O aviso por e-mail para a equipe é configurado no painel da Netlify, com assunto fixo. Os rótulos do aviso são os textos que envolvem cada campo em `public/__forms.html`.
4. Se a pessoa marcou a caixa de avisos, o navegador envia em seguida `POST /api/contato`, só com os dados que a lista usa (sem a mensagem). Uma falha nessa etapa não desfaz o envio para a equipe.
5. A rota tem as mesmas proteções da newsletter. `registrarContato` valida de novo, aplica o limite diário e inscreve a pessoa no Mailchimp. Perfil, faixa de idade e origem viram etiquetas.

### Newsletter

1. O formulário envia JSON para `POST /api/newsletter`.
2. Na borda, `netlify/edge-functions/limite.ts` limita a 10 pedidos por minuto por IP (vale também para `/api/contato`).
3. A rota confere a origem do pedido, o tipo de conteúdo, o tamanho máximo (2 KB) e um campo isca (`src/app/api/pedido.ts`, comum às duas rotas).
4. `inscreverNaNewsletter` valida, aplica o limite diário e inscreve a pessoa.
5. A resposta é a mesma para e-mail novo ou já inscrito, para não revelar quem está na lista.

### Leituras do Substack

1. As leituras ficam no Netlify Blobs, numa loja por contexto de deploy (`leituras-production`, `leituras-deploy-preview` e assim por diante), para que prévias não alterem a produção.
2. A leitura usa consistência forte: o resultado fica dias em cache, então precisa sair sempre da versão mais nova.
3. `listarLeituras` devolve só as visíveis, na ordem definida.
4. `src/app/dados.ts` guarda o resultado em cache (`'use cache'` com `cacheLife('days')`) sob a marca `leituras`. Cada alteração do painel renova essa marca (`updateTag`), sem novo deploy.
5. Fora de produção, sem dados cadastrados, o site mostra leituras de exemplo (`src/infra/exemplos.ts`).

Links e capas só são aceitos em `https` e de endereços do Substack. Sem `NEXT_PUBLIC_SUBSTACK`, vale qualquer `*.substack.com`; com ela, só aquele endereço. As capas são exibidas em preto e branco.

### Painel dos textos

O painel (`/painel`) cadastra, edita, ordena, oculta e exclui as leituras. As rotas ficam fora do grupo `(site)`, sem cabeçalho e rodapé do site, com `noindex` e `Cache-Control: no-store`.

1. **Entrada** (`/painel/entrar`): uma senha única, conferida contra o hash Argon2id de `ADMIN_PASSWORD_HASH` (`@node-rs/argon2`). Sem as variáveis, a página mostra como gerá-las a partir da senha escolhida.
2. **Sessão:** cookie `__Host-maturarte-painel` (`HttpOnly`, `Secure`, `SameSite=Strict`), selado com AES-256-GCM a partir de `SESSION_SECRET`, válido por 8 horas. O conteúdo inclui uma marca do hash da senha: trocar a senha encerra todas as sessões.
3. **Tentativas:** 5 senhas erradas em 15 minutos por visitante (IP com hash) pausam a entrada, registradas no Blobs (`painel`). A borda soma uma segunda regra, de 10 envios por minuto por IP (`netlify/edge-functions/limite-painel.ts`).
4. **Ações** (`src/app/painel/acoes.ts`): cada Server Action confere a sessão antes de agir, valida a entrada no domínio (`src/dominio/painel.ts`) e registra uma linha de auditoria no log. A gravação é condicional (ETag do Blobs), com novas tentativas se a lista mudar no meio.
5. **Buscar dados:** a partir do link, o servidor lê a página do Substack (sem seguir redirecionamentos, até 512 KB e com prazo) e preenche título, data e capa pelas meta tags `og:`.
6. **Capas enviadas:** JPG, PNG ou WebP de até 2 MB, com o tipo conferido pelos primeiros bytes do arquivo. Ficam no Blobs (`capas`) e são servidas em `/capas/<id>` com cache imutável, `nosniff` e CSP `sandbox`. Trocar ou excluir o texto apaga a capa antiga.

## Segurança

- **Cabeçalhos** (`next.config.ts`): Content-Security-Policy restrita ao próprio site e às imagens do Substack, HSTS de dois anos com subdomínios, `X-Content-Type-Options`, `Referrer-Policy`, `Cross-Origin-Opener-Policy`, `X-Frame-Options: DENY` e `Permissions-Policy`. A API responde sem cache e com `noindex`.
- **Entradas:** toda entrada passa por esquemas Zod, no navegador e no servidor.
- **Segredos:** chaves do Mailchimp só nas variáveis da Netlify, com escopo de produção. Prévias simulam o envio e nunca escrevem na lista real.
- **Ambiente:** `src/infra/ambiente.ts` valida as variáveis. Uma variável malformada desliga a integração, e o log registra só o nome do campo, nunca o valor.
- **Lista de e-mails:** inscrição direta, sem e-mail de confirmação, só para quem marca a caixa de autorização. Quem tinha saído da lista e pede de novo recebe a confirmação do Mailchimp, como a plataforma exige.
- **Limites:** por IP na borda (rotas da API) e por dia na lista (contador no Netlify Blobs com escrita condicional), para proteger a cota do Mailchimp. Se o Blobs não responder em 3 segundos, a inscrição segue sem o contador, e o log registra o motivo e quantos pedidos ao Blobs ficaram sem resposta.
- **Blobs e o fetch do Next:** os pedidos ao Blobs usam o fetch original do Next, marcado como interno e com prazo (`fetchForaDoCacheDoNext`, em `src/infra/blobs.ts`). O fetch do Next duplica o corpo das respostas de GET, e o descarte de um 404 pelo cliente do Blobs ficaria esperando a cópia para sempre.
- **Dependências:** versões fixas (`save-exact`), auditoria no CI e actions fixadas por SHA.

## Acessibilidade e desempenho

- Verificação WCAG 2.2 AA com axe nos testes de ponta a ponta, no computador e no celular.
- Navegação por teclado, link para pular ao conteúdo, foco visível e respeito a `prefers-reduced-motion`.
- Páginas estáticas, fontes locais com pré-carregamento e animações em SVG e CSS, sem bibliotecas de animação.

## Testes

| Tipo | Onde | Cobre |
| --- | --- | --- |
| Unidade | `src/**/*.test.ts` | Regras do domínio, casos de uso, painel (senha, sessão, leitura do Substack), adaptadores (Mailchimp e Blobs) e geometria das ilustrações |
| Ponta a ponta | `testes/e2e` | Página inicial, formulários, menu do celular, índice de textos, painel e acessibilidade, em 1440×900 e Pixel 7 |

Os testes de ponta a ponta sobem o servidor com uma senha e um segredo só de teste (`testes/e2e/ambiente.ts`).
