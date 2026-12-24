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

## Publicar na Cloudflare

1. No painel Cloudflare, abra **Workers & Pages** e crie um Worker conectado ao GitHub.
2. Selecione o repositório `DanielPedroDev/tech-next-pro` e o branch `migration/cloudflare-workers`.
3. Configure o comando de build como `npm run build`.
4. Configure o comando de deploy como `npx wrangler deploy`.
5. Faça o primeiro deploy no endereço `*.workers.dev` e teste todas as páginas e arquivos.
6. Só depois da validação, adicione `technextpro.com.br` como domínio personalizado ao Worker.

**Não altere o DNS nem desative a hospedagem atual antes de concluir os testes.**

## Segredos

Nunca coloque credenciais em arquivos versionados. Use os Secrets/Variables do painel Cloudflare ou `wrangler secret put NOME_DA_VARIAVEL` quando houver uma integração de backend.
