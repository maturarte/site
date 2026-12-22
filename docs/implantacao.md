# Implantação

O site é publicado na Netlify a partir do branch `main`. Cada merge gera um deploy de produção, e cada pull request gera uma prévia.

## Netlify

No plano Free, a Netlify só faz deploy contínuo de repositórios de organização que sejam públicos. Este repositório é público por isso; nenhum segredo fica nele.

1. Em **Add new project**, escolha **Import a Git repository** e selecione este repositório.
2. Mantenha as configurações de build: elas vêm do [`netlify.toml`](../netlify.toml) (`npm run build`, Node 24).
3. Em **Forms**, ative **Enable form detection** e faça um novo deploy para o formulário ser detectado.
4. Em **Forms > Submission notifications**, adicione o aviso por e-mail para a equipe, com assunto fixo (o formulário não tem campo de assunto).
5. Cadastre as variáveis de ambiente da tabela abaixo.

### Créditos

O plano Free tem 300 créditos por mês. Cada deploy de produção custa 15; prévias, deploys com falha e envios de formulário não custam nada. Tráfego e requisições também consomem créditos. Se acabarem, a Netlify suspende o site até o próximo ciclo, então agrupe mudanças antes do merge e revise pelas prévias.

### Limite geral (opcional)

O plano Free aceita duas regras de limite, e as duas estão em uso: os envios da API (`netlify/edge-functions/limite.ts`) e as tentativas de senha do painel (`netlify/edge-functions/limite-painel.ts`). O `netlify.toml` traz, comentada, uma regra de 300 pedidos por minuto por IP para o site todo, que só cabe num plano pago. Para ativá-la, descomente o bloco e valide em uma prévia que as rotas do Next continuam respondendo normalmente.

## Variáveis de ambiente

As variáveis `NEXT_PUBLIC_*` entram no código durante o build. Variáveis do servidor também só valem a partir do deploy seguinte. Depois de mudar qualquer uma, faça um novo deploy.

| Variável | Onde | Descrição |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Netlify | Endereço canônico do site, usado no sitemap e no Open Graph. Padrão: `https://www.maturarte.art.br` |
| `NEXT_PUBLIC_WHATSAPP` | Netlify | Número com 55 e DDD, só dígitos. Vazio, os botões de WhatsApp levam ao formulário |
| `NEXT_PUBLIC_SUBSTACK` | Netlify | Endereço do Substack da Maturarte |
| `NEXT_PUBLIC_EMAIL_CONTATO` | Netlify | E-mail público da equipe, exibido no rodapé, no contato e na política de privacidade |
| `NEXT_PUBLIC_CNPJ` | Netlify | CNPJ da Maturarte, com ou sem pontuação. Vazio ou inválido, o CNPJ não aparece no rodapé nem na política |
| `NEXT_PUBLIC_FORMULARIO` | `netlify.toml` | `netlify` em produção e `simulado` nas prévias. Não cadastre no painel |
| `MAILCHIMP_API_KEY` | Netlify, só produção | Chave da API do Mailchimp. Marque **Contains secret values** e preencha apenas o campo **Live app (Production)**, para que prévias e branches nunca escrevam na lista real |
| `MAILCHIMP_LIST_ID` | Netlify, escopo de produção | ID do público (a API ainda chama o público de "list") |
| `MAILCHIMP_LIMITE_DIARIO` | Netlify, escopo de produção | Opcional. Máximo de inscrições novas por dia (padrão 40) |
| `ADMIN_PASSWORD_HASH` | Netlify, todos os contextos | Hash Argon2id da senha do painel. Marque **Contains secret values**. Veja [Painel dos textos](#painel-dos-textos) |
| `SESSION_SECRET` | Netlify, todos os contextos | Segredo do cookie de sessão do painel, com 32 caracteres ou mais. Marque **Contains secret values** |

Para desenvolvimento local, copie [`.env.example`](../.env.example) para `.env.local`.

## Painel dos textos

A senha do painel nunca fica guardada em texto: a Netlify guarda só o hash dela e um segredo de sessão.

1. Abra `/painel/entrar` em um deploy sem as variáveis (uma prévia serve). A página pede a senha nova duas vezes, com 12 caracteres ou mais, e devolve os dois valores.
2. Em **Project configuration > Environment variables** (na interface nova, **Manage > Keys and secrets**), crie `ADMIN_PASSWORD_HASH` e `SESSION_SECRET` com esses valores, marque **Contains secret values** e deixe o mesmo valor em todos os contextos, para que produção e prévias usem a mesma senha.
3. Faça um novo deploy. Prévias de branch não gastam créditos.
4. Entre em `/painel/entrar` com a senha escolhida.

Para trocar a senha, apague as duas variáveis, faça um deploy de prévia e repita os passos. Na produção, a senha nova vale a partir do deploy de produção seguinte, e a troca encerra todas as sessões abertas. Para desenvolvimento local, o hash vai no `.env.local` com cada `$` escrito como `\$`.

Cada contexto de deploy tem a própria lista de textos no Blobs. O que se cadastra numa prévia não aparece na produção.

## Mailchimp

O plano Free tem um usuário, um público, 250 contatos e 500 envios por mês. Nomes da interface em português:

1. **Chave da API:** em `https://<região>.admin.mailchimp.com/account/api/` (a região aparece no endereço do painel, por exemplo `us19`), crie uma chave. Ela aparece uma única vez e termina com a mesma região.
2. **ID do público:** **Público**, menu de três pontos, **Configurações de público**.
3. **Campos:** **Público**, menu de três pontos, **Campos de público e etiquetas de mesclagem**. Crie dois campos do tipo **Texto**, sem marcar como obrigatórios: "WhatsApp" com a etiqueta `WHATS` e "Cidade" com a etiqueta `CIDADE`. O nome usa o campo `FNAME`, que já existe.

A inscrição é direta e não depende da configuração do público: o site envia cada pessoa como `subscribed`, e ela aparece em **Público, Todos os contatos** na hora. Quem tinha saído da lista e pede de novo volta como `pending` e confirma pelo e-mail do Mailchimp. Perfil, faixa de idade e origem chegam como etiquetas (`perfil-artista`, `idade-60-a-69`, `origem-contato`), criadas automaticamente.

## Domínio

O domínio `maturarte.art.br` usa o DNS do Registro.br. Com DNS externo, a Netlify recomenda um subdomínio como endereço principal, por isso o site responde em `www.maturarte.art.br`, e o endereço sem `www` redireciona para ele.

1. Na Netlify, em **Domain management**, adicione `maturarte.art.br`. A Netlify inclui as versões com e sem `www`. Marque `www.maturarte.art.br` como **primary domain**.
2. No Registro.br, em **Configurar endereçamento**, **Modo avançado**, crie:

   | Tipo | Nome | Valor |
   | --- | --- | --- |
   | A | (vazio) | `75.2.60.5` |
   | CNAME | `www` | endereço `*.netlify.app` do projeto |

3. Aguarde a verificação (de minutos até 24 horas). O certificado HTTPS é emitido em seguida.
4. Cadastre o domínio no Google Search Console e envie o `sitemap.xml`.
