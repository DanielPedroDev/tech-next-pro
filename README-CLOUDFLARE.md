# Tech Next Pro — Cloudflare Workers

Este branch prepara o site institucional para hospedagem na **Cloudflare Workers com Static Assets**.

## Estrutura

- `views/*.ejs`: páginas de origem mantidas para edição.
- `scripts/build-static.mjs`: transforma as páginas EJS em HTML estático e copia os arquivos de `public/`.
- `src/index.js`: roteia os endereços sem extensão para os arquivos HTML correspondentes.
- `wrangler.jsonc`: configuração do Worker e do diretório de arquivos estáticos.

O site atual usa as páginas EJS apenas para inserir o ano no rodapé. O build resolve essa expressão antes da publicação. As rotas de páginas são estáticas; não há banco de dados ou processamento de formulário implementado nas rotas atuais.

## Testar localmente

```bash
npm install
npm run build
npm run dev
```

## Criar uma prévia na Cloudflare sem afetar o site atual

1. No painel Cloudflare, abra **Workers & Pages** e selecione **Create application**.
2. Escolha a integração com GitHub e autorize o acesso ao repositório `DanielPedroDev/tech-next-pro`.
3. Selecione o branch de produção `main` e mantenha os previews de branches habilitados.
4. Configure o comando de build como `npm run build`.
5. Para prévias, use `npx wrangler preview` (padrão do Workers Builds).
6. O nome do Worker deve ser `tech-next-pro`, igual ao campo `name` do `wrangler.jsonc`.
7. Aguarde a prévia da branch `migration/cloudflare-workers` e teste todas as páginas no endereço temporário.

Assim, a branch de migração gera uma prévia isolada. A branch `main) continua sendo a referência de produção e o domínio atual não é alterado.

## Migrar o domínio depois da aprovação

Somente depois de validar a prévia e aprovar a migração, conecte `technextpro.com.br` como domínio personalizado ao Worker e revise os registros DNS. Não desative a hospedagem atual antes de confirmar o funcionamento do novo endereço.

## Segredos

Nunca coloque credenciais em arquivos versionados. Use os Secrets/Variables do painel Cloudflare ou `wrangler secret put NOME_DA_VARIAVEL` quando houver uma integração de backend.
