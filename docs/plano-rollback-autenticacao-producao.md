# Plano de rollback — publicação da autenticação em produção

## Estado de referência (não alterado nesta rodada)

- Convex de produção: `expert-peacock-641` (`https://expert-peacock-641.convex.cloud`), time `marcelo-eduardo`.
- Site de produção: `https://www.apolloshop.online`, ambiente `production` do site `3f9c2a1e-7b4d-4c8a-9e21-6d5b0f8a3c77` (worker `site-59dce9afcfbf479bbdc95c0c8d7226d9`).
- Última publicação do site em produção: operação `56bcb668-39c9-4733-8b26-b2033d799bb0`, chave `r2-media-release-20261230-02`, concluída em `2026-12-30T16:06:06.332Z`.
- Base de código anterior à autenticação: `04a410ec` (ou o commit que estiver em produção imediatamente antes do deploy de autenticação, registrado antes de publicar). A mudança de autenticação altera apenas `package.json`, locks e documentação; não há migração de esquema.
- A loja está em manutenção (`maintenance.enabled: true`). Ela deve continuar ligada durante todo o deploy e qualquer rollback.

## Antes de publicar em produção (obrigatório)

1. Registrar o estado exato antes do deploy:
   - commit da `main` publicada e hash do merge de autenticação;
   - `function-spec` e hashes de módulos ativos de `expert-peacock-641` (somente leitura);
   - resposta de `settings:getStore` confirmando manutenção ligada;
   - HTML e nomes/hashes dos arquivos do site de produção atual.
2. Fazer um backup/exportação do Convex de produção pelo painel (Backup & Restore ou exportação somente de leitura) e guardar fora do Git, sem chaves nem segredos. O backup é uma segurança; o rollback normal não restaura o banco.
3. Guardar uma cópia do build de produção anterior à autenticação (por exemplo, `dist` compilado de `04a410ec` com `VITE_CONVEX_URL=https://expert-peacock-641.convex.cloud`) e o `deploy.json` usados no site.
4. Ter o chat dono da publicação do site de produção ou a confirmação explícita do usuário para o Sites aceitar uma substituição de ambiente (`replaceChat`), se necessário. O site de produção atual foi publicado pelo chat `69b70664-c1d9-401a-9ac9-5760a78b781b`.
5. Instalar as dependências exatas do commit anterior (`npm ci` em worktree limpo) antes de qualquer deploy de rollback, para que `@convex-dev/auth@0.0.90` e `@auth/core@0.37.4` sejam empacotados, e não as versões novas.

## Gatilhos de rollback

Fazer rollback se, depois do deploy em produção, ocorrer qualquer um destes casos:

- login por código de e-mail ou por Discord falhar de forma repetida;
- owner/admin existente receber “Acesso restrito à equipe”, perder permissões ou não conseguir abrir `/painel`;
- sessões existentes deixarem de funcionar ou `/painel` redirecionar para `/auth` sem motivo;
- erros 5xx em ações de autenticação ou falha no logout;
- qualquer dúvida sobre integridade de sessão/permissões em produção.

Manter a manutenção ligada durante o diagnóstico e o rollback.

## Ordem do rollback

### 1. Conter e registrar

- Não desligar a manutenção.
- Não apagar nem restaurar tabelas de autenticação.
- Registrar hora, erro, URL, print e request ID do Convex.
- Confirmar que pedidos, pagamentos, cupons, clientes e mídia não foram alterados.

### 2. Voltar as funções do Convex `expert-peacock-641`

1. Criar um worktree limpo no commit anterior à autenticação (`04a410ec` ou o hash registrado antes do deploy).
2. Rodar `npm ci` nesse worktree para instalar as versões anteriores de `@convex-dev/auth` e `@auth/core`.
3. Conferir que a chave aponta para produção (`prod:expert-peacock-641`) e rodar o deploy com `--codegen disable` e mensagem “Rollback da autenticação para a versão anterior”.
4. Confirmar no log que o push foi aceito, que nenhum índice foi removido e que as funções foram publicadas em `expert-peacock-641`.
5. Não aplicar `convex import` nem restauração de backup por padrão. O esquema de `authTables` é o mesmo e o código anterior lê os dados atuais. Restaurar backup só se houver corrupção comprovada e com autorização separada; uma restauração antiga poderia apagar usuários, sessões, pedidos e pagamentos criados depois.

### 3. Voltar o site de produção

- Publicar somente no ambiente `production` do site `3f9c2a1e-7b4d-4c8a-9e21-6d5b0f8a3c77` o build anterior guardado, com o mesmo `VITE_CONVEX_URL=https://expert-peacock-641.convex.cloud`, usando o `deploy.json` da raiz.
- Se o Sites recusar por causa do chat dono, usar o chat dono da publicação ou pedir a confirmação explícita do usuário para substituir o ambiente de produção; nunca contornar a trava.
- Não publicar no preview nem alterar o Worker de upload, bucket R2 ou mídia.
- Conferir que a URL de produção voltou a servir o HTML/bundle anterior e que a manutenção continua visível para clientes.

### 4. Verificar a recuperação

1. Em produção, abrir `/auth` e confirmar que a tela carrega.
2. Testar login do owner/admin por código de e-mail e confirmar `/painel`, `team:me`, listagem de produtos e pedidos.
3. Testar logout e novo acesso.
4. Confirmar que as sessões antigas em `authSessions` continuam presentes e que um acesso já aberto continua funcionando.
5. Confirmar `settings:getStore` com manutenção ligada e conferir que pedidos, cupons, clientes e arquivos não mudaram.
6. Se o login ainda falhar, manter a manutenção ligada, não apagar dados e escalar com os logs/request IDs; não tentar “limpar” tabelas de autenticação.

## Dados de autenticação que não podem ser apagados no rollback

Preservar todas as tabelas de `authTables` e os vínculos administrativos:

- `users` — contas, e-mail, nome, foto, verificação e `isAnonymous`;
- `authAccounts` — vínculos de login por e-mail e Discord;
- `authSessions` — sessões ativas e antigas, incluindo as criadas durante o deploy;
- `authRefreshTokens` — tokens de renovação das sessões;
- `authVerificationCodes` e `authVerifiers` — códigos e verificadores em uso;
- `authRateLimits` — contadores de proteção;
- `adminUsers` — owner e equipe administrativa, permissões e estado ativo.

Também não apagar `orders`, `customers`, `coupons`, `payments` nem outros dados de negócio. Usuários podem ser referenciados por pedidos, entregas e histórico. O rollback deve trocar somente o código das funções e o build do site.

## Por que o rollback de código é compatível

- `@convex-dev/auth` `0.0.90` e `0.0.101` usam as mesmas tabelas padrão e o mesmo formato de token de sessão (`sub = userId|sessionId`) e de refresh token.
- Não há migração de esquema nesta publicação.
- Por isso, voltar as funções para `04a410ec` mantém os usuários, sessões, vínculos Discord/e-mail e permissões existentes. Usuários que eventualmente precisem entrar de novo podem repetir o login, mas nenhuma tabela deve ser limpa.

## Estado desta rodada

O plano está preparado, não executado. Produção, `expert-peacock-641`, o site de produção e a manutenção não foram alterados.
