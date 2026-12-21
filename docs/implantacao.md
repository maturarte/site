# Implantação

O site é publicado na Netlify a partir do branch `main`. Cada merge gera um deploy de produção, e cada pull request gera uma prévia.

## Netlify

1. Em **Add new project**, escolha **Import a Git repository** e selecione este repositório.
2. Mantenha as configurações de build: elas vêm do [`netlify.toml`](../netlify.toml) (`npm run build`, Node 24).
3. Em **Forms**, ative **Enable form detection** e faça um novo deploy para o formulário ser detectado.
4. Em **Forms > Submission notifications**, adicione o aviso por e-mail para a equipe, com assunto fixo (o formulário não tem campo de assunto).
5. Cadastre as variáveis de ambiente da tabela abaixo.

### Limite geral (opcional)

O `netlify.toml` traz, comentada, uma regra de limite de 300 pedidos por minuto por IP para o site todo. Para ativá-la, descomente o bloco e valide em uma prévia que as rotas do Next continuam respondendo normalmente.

## Variáveis de ambiente

As variáveis `NEXT_PUBLIC_*` entram no código durante o build: depois de mudar uma delas, faça um novo deploy.

| Variável | Onde | Descrição |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Netlify | Endereço canônico do site, usado no sitemap e no Open Graph. Padrão: `https://maturarte.art.br` |
| `NEXT_PUBLIC_WHATSAPP` | Netlify | Número com 55 e DDD, só dígitos. Vazio, os botões de WhatsApp levam ao formulário |
| `NEXT_PUBLIC_SUBSTACK` | Netlify | Endereço do Substack da Maturarte |
| `NEXT_PUBLIC_EMAIL_CONTATO` | Netlify | E-mail público da equipe, exibido no rodapé e na política de privacidade |
| `NEXT_PUBLIC_FORMULARIO` | `netlify.toml` | `netlify` em produção e `simulado` nas prévias |
| `MAILCHIMP_API_KEY` | Netlify, escopo de produção | Chave da API do Mailchimp (secreta) |
| `MAILCHIMP_LIST_ID` | Netlify, escopo de produção | ID da audiência |
| `MAILCHIMP_LIMITE_DIARIO` | Netlify, escopo de produção | Opcional. Máximo de inscrições novas por dia (padrão 40) |

Para desenvolvimento local, copie [`.env.example`](../.env.example) para `.env.local`.

## Mailchimp

1. Crie a audiência com **confirmação dupla** ativada.
2. Crie os campos de texto `WHATS` e `CIDADE`. O nome usa o campo `FNAME`, que já existe.
3. Gere a chave da API e copie o ID da audiência direto para as variáveis da Netlify.

Perfil, faixa de idade e origem chegam como etiquetas (`perfil-artista`, `idade-60-a-69`, `origem-contato`), criadas automaticamente.

## Domínio

1. Em **Domain management**, adicione o domínio ao projeto.
2. No registro do domínio, aponte os servidores DNS (ou os registros indicados) para a Netlify.
3. Confirme o certificado HTTPS emitido pela Netlify e ajuste `NEXT_PUBLIC_SITE_URL`, se necessário.
4. Cadastre o domínio no Google Search Console e envie o `sitemap.xml`.
