# Investigação do HTTP 503 no upload de imagens de Preview

## Evidências

- URL afetada · `POST https://uploads-preview.apolloshop.online/upload`, com origem `https://apollocraft-hln93v-preview.freebuff.site` e sessão administrativa do Convex `quiet-rabbit-169`.
- A homologação de 30/12/2026 registrou dois HTTP `503` entre 02:56:19 e 02:56:59 UTC. A primeira tentativa registrou apenas o status. A segunda também registrou `Upload temporariamente indisponível.`, mensagem correspondente a `{"error":"Upload temporariamente indisponível."}` no código versionado.
- A sessão administrativa funcionou por API. O contador diário de `files:reservePublicMediaUpload` registrou duas reservas. O JPEG de teste tinha 198.222 bytes e 1500 × 1500 px, abaixo dos limites de entrada da branch. Nenhuma dessas tentativas retornou `429` ou alterou referências de produtos.
- O preflight de CORS continuou respondendo HTTP `204` em 30/12/2026 às 12:32:15 UTC, permitindo `Authorization, Content-Type` para a origem esperada. O `CF-Ray` dessa consulta foi `a72110f25ad357b2-SEA`. É o identificador do `OPTIONS`, não dos `POST` que falharam.
- Um WebP existente no domínio de leitura retornou HTTP `200`, `image/webp` e `CF-Cache-Status: HIT`. O SHA-256 do conteúdo conferiu com o nome do objeto. Com esse objeto, o teste de reaproveitamento trocou três referências e as restaurou. A leitura pública e a reversão funcionaram. A gravação de uma imagem nova segue pendente. [Log de homologação](../artifacts/homologacao-r2-quiet-rabbit.log)

- O usuário confirmou no painel da Cloudflare que o Worker é `apollocraft-media-upload-preview` e que `MEDIA_PREVIEW_DELETE=on`. A busca das últimas 24 horas exibiu zero registros. A observabilidade estava desativada, portanto a ausência de registros não informa quantos erros ocorreram.
- Em 30/12/2026 às 14:38:27 UTC, consultei por API o catálogo ativo de `quiet-rabbit-169`, com `POST /api/query` e `path: "_system/cli/modules:apiSpec"`. A consulta somente de leitura retornou HTTP `200`, `status: "success"` e 251 entradas. `files.js:reservePublicMediaUpload` aparece como mutation pública. `files.js:managePreviewMediaObject` está ausente.

## Configuração esperada

A referência no Git é `feature/v1.7.1-r2-media`, commit `ca3c9161`. O Worker de upload é separado do Worker da vitrine. O `deploy.json` da raiz descreve a vitrine. A configuração do upload está em `workers/public-media/wrangler.preview.example.jsonc` na branch, com entrada `worker.js` e data de compatibilidade `2026-12-01`. O arquivo é um exemplo. A configuração efetiva e a versão ativa precisam ser conferidas no painel da Cloudflare.

| Item | Valor esperado para Preview |
| --- | --- |
| Worker e domínio personalizado | `apollocraft-media-upload-preview` em `uploads-preview.apolloshop.online` |
| `APOLLO_MEDIA_ENV` | `preview` |
| `STORE_ORIGIN` | `https://apollocraft-hln93v-preview.freebuff.site` |
| `CONVEX_URL` | `https://quiet-rabbit-169.convex.cloud` |
| `MEDIA_ORIGIN` | `https://media-preview.apolloshop.online` |
| Binding R2 `MEDIA` | Bucket existente `apollocraft-media-preview`. O domínio público de leitura deve servir esse mesmo bucket. O exemplo de produção usa `apollocraft-media`. |
| Binding Cloudflare Images `IMAGES` | Fornece leitura de dimensões e conversão para WebP estático, até 1600 px e 768 KiB. |
| Binding Durable Object `MEDIA_CONTROL` | Classe `MediaControl`, hospedada no Worker `apollocraft-media-upload` na mesma conta. O código usa a instância `apollocraft-shared-media`. O exemplo do Worker hospedeiro declara a migração `media-control-v1`. |
| Binding `UPLOAD_RATE_LIMIT` | Namespace de Preview `26120601`, com 10 requisições por 60 segundos. |
| Flag `MEDIA_PREVIEW_DELETE` | Ausente no exemplo de Preview. O usuário confirmou o valor efetivo `on`. Esse valor aciona as travas de gravação por hash e o fluxo de exclusão permanente. |

O Worker usa o JWT administrativo da requisição para autorizar o upload no Convex. O código e o exemplo não exigem chave S3, token de API da Cloudflare ou chave de deploy do Convex como variável do Worker. `CONVEX_ADMIN_TOKEN` pertence ao script de migração local. As bindings são injetadas pelo runtime da Cloudflare.

Comandos de referência para consultar a configuração e a sequência de execução no Git.

```sh
git show feature/v1.7.1-r2-media:workers/public-media/wrangler.preview.example.jsonc
git show feature/v1.7.1-r2-media:workers/public-media/wrangler.example.jsonc
git show feature/v1.7.1-r2-media:workers/public-media/worker.js
git show feature/v1.7.1-r2-media:workers/public-media/control.js
git show feature/v1.7.1-r2-media:workers/public-media/object-lock.js
```

## Conclusão

**A incompatibilidade está confirmada.** Com `MEDIA_PREVIEW_DELETE=on` e o destino `quiet-rabbit-169`, o Worker da branch requer a mutation pública `files:managePreviewMediaObject`, ausente do catálogo ativo desse deployment. `workers/public-media/worker.js:146–159` chama a mutation com `action: "beginUpload"` antes de `env.MEDIA.put` e com `action: "finishUpload"` depois da gravação. `object-lock.js:11–20` envia a chamada para `POST /api/mutation` e lança `Object verification failed` se a resposta HTTP falhar ou se o envelope do Convex não tiver `status: "success"`.

Se a versão ativa corresponde a esse fluxo, todo upload que alcança `beginUpload` falha **antes de escrever no R2**. O `catch` externo em `worker.js:162–163` produz exatamente o HTTP `503` com `Upload temporariamente indisponível.` registrado na segunda tentativa. As reservas do Convex comprovam que os pedidos chegaram à autorização. Ainda falta saber se cada pedido histórico chegou à trava. Uma exceção na chamada ao Durable Object, que ocorre antes dela, também gera a mesma resposta. O GET de um objeto existente comprova a leitura pública. A gravação ainda precisa de teste.

## Correções possíveis, somente em Preview

| Opção | Mudança mínima e efeito |
| --- | --- |
| Desligar a flag no Worker de Preview | Alterar somente `MEDIA_PREVIEW_DELETE` de `on` para `off` em `apollocraft-media-upload-preview`. O upload deixa de chamar `beginUpload` e `finishUpload`, e a exclusão permanente pelo Worker passa a retornar `403`. A autorização do Convex, as cotas, a conversão WebP, a deduplicação por hash com `If-None-Match: *` e o cache continuam. A gravação deixa de consultar travas por hash, incluindo registros de hashes retirados. Antes de optar por essa mudança, confirmar se há retiradas ou gravações em andamento e se há hashes retirados que precisam continuar bloqueados. |
| Manter a flag e disponibilizar a trava no Convex de Preview | Publicar no `quiet-rabbit-169` a mutation pública `files:managePreviewMediaObject`, com a autorização administrativa, validação de hash e lease, transações reais de `beginUpload` e `finishUpload`, e a tabela `mediaDeletionLocks` com índice `by_key`. Preservar os registros de trava existentes. A implementação integral da branch também depende do índice de referências e das proteções nos caminhos que escrevem referências, pois o mesmo endpoint atende à retirada. Para habilitar apenas upload, manter as ações de retirada bloqueadas explicitamente. Para disponibilizar também a exclusão permanente, homologar separadamente todas as dependências e aguardar o índice de referências ficar pronto. A flag continua acionando a serialização do upload por hash. |

As duas opções removem a incompatibilidade identificada no upload. O sucesso ainda depende das demais bindings e serviços. A primeira é a menor mudança de configuração caso Preview possa operar com exclusão permanente desativada. A segunda preserva a trava por hash.

## Evidência ainda necessária

- Para atribuir cada `503` histórico à trava, falta confirmar a versão do Worker que atendia durante as tentativas e observar o resultado do subpedido `beginUpload`. Como não há logs históricos capturados, essa atribuição pode exigir uma reprodução controlada em homologação com autorização separada para observação.
- Antes de validar a correção, conferir em **Workers & Pages → Bindings** se `MEDIA` aponta para `apollocraft-media-preview`, se o domínio de leitura serve esse bucket e se `MEDIA_CONTROL` referencia a classe ativa no Worker hospedeiro da mesma conta. Essas verificações continuam relevantes caso o upload falhe depois de resolver a incompatibilidade.
- Considerar a correção validada após um upload administrativo novo retornar HTTP `200` em Preview, seguido de leitura HTTP `200` do WebP recém-gravado e conferência de hash e cache.

A investigação fez somente leituras. Nenhuma configuração foi alterada e nenhuma função foi publicada. A publicação em produção permanece bloqueada até o upload novo funcionar integralmente em homologação.
