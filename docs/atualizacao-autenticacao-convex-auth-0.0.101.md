# Atualização da autenticação — @convex-dev/auth 0.0.101

## Estado

- Preparado na branch `fix/auth-convex-0.0.101`.
- **Não aplicado no Convex de produção** (`expert-peacock-641`).
- **Não publicado** no site.
- A loja continua em manutenção.
- Nenhum dado de produção foi alterado.

## Mudança preparada

- `@convex-dev/auth`: `^0.0.90` → `^0.0.101` (linha v1, tag `v1-latest`).
- `@auth/core`: `^0.41.3` como dependência direta (antes vinha como `0.37.4` via `@convex-dev/auth`).
- `package-lock.json` e `bun.lock` atualizados e coerentes com o `package.json`.

Isso remove as duas vulnerabilidades críticas apontadas pelo audit:

- `@convex-dev/auth` 0.0.90 (força bruta de código, limite de tentativas e alteração de documentos entre tabelas).
- `@auth/core` 0.37.4 (normalização de e-mail, Bearer malformado e cookies OAuth/PKCE).

Depois da mudança, o `npm audit` fica com 2 achados altos, ambos fora do fluxo de autenticação: `@vly-ai/integrations` e o `zod` 3 aninhado dele.

## Compatibilidade com sessões e permissões

Comparação entre `@convex-dev/auth@0.0.90` e `@0.0.101`:

- As tabelas padrão (`authTables`) são idênticas: `users`, `authAccounts`, `authSessions`, `authRefreshTokens`, `authVerificationCodes`, `authVerifiers` e `authRateLimits`. Não há migração de esquema.
- O formato do token de sessão (`sub = userId|sessionId`) e o formato do refresh token (id do refresh + id da sessão) não mudaram.
- `authTables`, `convexAuth`, `getAuthUserId`, `getAuthSessionId`, `createAccount`, `retrieveAccount` e `createAccountFromCredentials` continuam exportados.
- `lucia` saiu das dependências; entrou `hash-wasm`. O projeto não usa login por senha. Usa e-mail com código, Discord por `ConvexCredentials` e `Anonymous`.
- As permissões administrativas continuam em `adminUsers` (ligação por `userId` ou e-mail) e não dependem do formato interno do token.

Resultado esperado: usuários, sessões e permissões existentes continuam válidos após a troca das funções no Convex. Ainda assim, o teste abaixo deve ser feito em ambiente de preview antes de qualquer produção.

## Testes automatizados executados nesta branch

- `tsc -b`: passou.
- `npm run build`: passou.
- `npm test`: 40 arquivos, 388 testes passaram, incluindo:
  - `discordAuth.test.ts` (12 testes)
  - `teamOwnership.test.ts` (4 testes)
  - `ordersAuth.test.ts` (16 testes)
  - `profile.test.ts` (10 testes)
  - `discord-auth.test.ts` (15 testes)
  - `maintenance.test.ts` (8 testes)

## Teste manual do fluxo de login (após autorização, primeiro em preview)

Pré-condição: usar o deployment de preview `quiet-rabbit-169` com a chave de deploy de preview. Não usar `expert-peacock-641` nesta etapa. Manter a manutenção da loja ligada.

1. **Sessão existente**
   - Antes de publicar as funções novas no preview, entrar no `/painel` com uma conta admin e deixar a aba aberta.
   - Publicar as funções da branch no preview.
   - Recarregar a aba e abrir `/painel`.
   - Esperado: continuar autenticado, sem perder permissões nem precisar de novo login.
   - Se o refresh falhar, entrar novamente com o mesmo e-mail e conferir que o mesmo usuário/admin é reaproveitado (sem duplicar `users` nem `adminUsers`).

2. **Login por e-mail com código**
   - Abrir `/auth`, escolher entrar por e-mail e informar um e-mail de teste.
   - Esperado: o código chega (Resend ou fallback), é aceito em `generateVerificationToken`/verificação, cria ou reutiliza o usuário e abre a conta/painel.
   - Conferir `users.emailVerificationTime` preenchido.
   - Testar código errado e código expirado: devem ser recusados.
   - Testar pedidos repetidos: o limite de tentativas deve responder sem permitir força bruta.
   - Sair e conferir que a sessão deixou de valer.

3. **Login com Discord**
   - No painel, conferir as credenciais do Discord já salvas (o segredo não deve aparecer na resposta).
   - Abrir `/auth`, tocar em “Entrar com Discord”, autorizar no Discord e voltar em `/auth/discord`.
   - Esperado: sessão criada, redirecionamento para `/painel` ou para a conta.
   - Com um e-mail verificado já existente na loja, o Discord deve vincular à mesma conta, sem criar duplicata.
   - Com conta nova, deve criar o usuário normalmente.
   - Confirmar que um admin existente continua com o mesmo cargo e permissões.

4. **Fluxo anônimo e cliente**
   - Abrir a loja e navegar como visitante; confirmar que o login anônimo continua funcionando.
   - Fazer um pedido de teste apenas em preview; confirmar que o acompanhamento do pedido e o perfil continuam funcionando.
   - Confirmar que usuário comum recebe recusa em funções administrativas.

5. **Permissões administrativas**
   - Owner: acesso total.
   - Admin/gerente/suporte: acesso somente às permissões concedidas.
   - Admin inativo: recebe “Acesso restrito à equipe”.
   - Continuar impedindo rebaixar o último owner.
   - Conferir registro em `auditLogs` quando aplicável.

6. **Regressão de dados**
   - Conferir que pedidos, pagamentos, clientes e arquivos não foram alterados pelo teste.
   - Confirmar que a manutenção da loja continua ligada.

## Publicação futura (somente com nova autorização)

1. Ter autorização explícita para publicar no Convex de preview e testar o roteiro acima.
2. Só depois de o roteiro passar, pedir autorização separada para publicar as funções no Convex de produção (`expert-peacock-641`) e publicar o site.
3. Comandos de deploy usam as chaves de deploy já configuradas no ambiente. Nenhuma chave deve ir para o repositório.
4. Em caso de falha: reverter para as funções anteriores. Como as tabelas e os tokens não mudaram, não há migração de dados para desfazer.
