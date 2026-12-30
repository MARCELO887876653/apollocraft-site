# Revisão pré-publicação do R2 em produção

## Destino e escopo

A leitura do Convex confirmou o deployment `expert-peacock-641` no time `marcelo-eduardo`. O painel oficial usa `https://www.apolloshop.online`. O Sites registra `pix-fix-20261224-01` como a publicação de produção ativa desde 24/12/2026 às 22:51:56 UTC. A publicação foi feita em outro chat do mesmo projeto (registro `cbae6da2-a568-4024-8471-649c2a29271c`).

Sobre a base exata da produção, aplicar somente estas alterações.

- No painel, texto do seletor de arquivo, uso do endpoint R2 oficial e consulta do seletor de categorias com `products.manage`.
- No Convex, consulta do seletor, reserva de cota e função de trava de upload compatível com o Worker atual. Acrescentar o índice da tabela de travas, preservando os registros existentes.
- Para a migração, inventário com quantidade de referências e bytes, auditoria dos campos de imagem e aplicação e reversão em lotes. A tabela dos lotes registra o resultado de cada aplicação. A reversão preserva edições concorrentes, recusando mudanças que já não correspondam ao estado gravado pela migração.
- Reutilizar o Worker e o bucket de produção existentes. Os endpoints do release são `https://uploads.apolloshop.online/upload` e `https://media.apolloshop.online`. Nenhuma mudança nos módulos de pedidos, pagamentos, cupons, clientes, autenticação ou vitrine faz parte deste pacote.

## Worker de produção conferido na Cloudflare

| Item | Configuração ativa |
| --- | --- |
| Worker | `apollocraft-media-upload` |
| Origem e ambiente | `https://www.apolloshop.online`, `production` |
| Convex | `https://expert-peacock-641.convex.cloud` |
| R2 | `MEDIA` aponta para `apollocraft-media`, classe Standard |
| Leitura pública | `https://media.apolloshop.online` |
| Transformação | Binding `IMAGES` |
| Cota compartilhada | Binding `MEDIA_CONTROL`, classe `MediaControl` no Worker `apollocraft-media-control` |
| Limite de borda | Binding `UPLOAD_RATE_LIMIT`, 10 por 60 segundos |
| Trava | `MEDIA_PRODUCTION_DELETE=on` |

O preflight retornou HTTP `204` para a origem oficial. O código ativo chama `files:managePreviewMediaObject`, ausente do catálogo do Convex de produção. A tabela `mediaDeletionLocks` já contém dois registros retirados e o índice `by_key` está ausente. Desligar a flag faria o Worker deixar de consultar essas travas. A correção preparada mantém a flag e permite somente o início e o fim da trava de upload. O pedido de retirada segue bloqueado.

## Bloqueio da publicação

A comparação anterior da base `d762c34c` retornou diferenças fora do escopo. O GitHub público trouxe `seasonal.ts` no commit `59c8bab`, integrado junto com `89d2615`. Uma nova comparação somente de leitura entre o bundle de `89d2615` e os hashes ativos do Convex encontrou diferenças em `orders.js`, `payments.js`, `paymentsData.js`, `customers.js` e `auth.js`. O bundle público ainda não contém o módulo ativo `convex.config.js`. [Comparação dos hashes de 89d2615](../artifacts/r2-hashes-89d26151.json)

O trecho compartilhado de “Corrigir campo de cupom no celular” descreve o checkout e o pedido de publicação do cupom. No histórico do Sites, esse chat está associado ao release `cupom-checkout-fix-20261224-01` (24/12/2026 às 17:34:01 UTC). O release posterior `pix-fix-20261224-01` está ligado ao chat `cbae6da2-a568-4024-8471-649c2a29271c`. O trecho fornecido não inclui o commit ou a exportação de PIX. A comparação do código local antes e depois do merge confirmou que o merge preservou os arquivos de PIX.

Falta a fonte ou a exportação exata da base publicada, com o lockfile e a configuração de build. Com essa base, a conferência dos hashes precisa mostrar somente o pacote de mídia e painel antes de uma nova publicação. A solicitação desta rodada foi integrar o código e testar, sem publicar.

A publicação de produção, o upload de teste e a migração real não foram executados. O dry run mencionado acima foi a simulação de **deploy do Convex**. O inventário da migração permanece para depois da validação de upload em produção, na ordem solicitada. Nenhum pedido, cupom, cliente ou arquivo do Convex Storage foi alterado.

## Exportação da versão ativa por API

Em 30/12/2026 às 15:45:16 UTC, `/api/get_config` devolveu a configuração de runtime e 105 módulos JavaScript compilados. Recalculei o SHA-256 de cada módulo com o respectivo mapa de código e confirmei os 105 valores contra `/api/get_config_hashes`. A especificação da API registrou 248 entradas com os validadores de argumentos e retornos. [Verificação da exportação](../artifacts/convex-prod-ativo/verificacao.json)

O único mapa com conteúdo de fonte embutido foi o de `convex.config.js`. Os módulos de pedidos, pagamentos e autenticação vieram compilados, sem o TypeScript original nos mapas. A exportação também não incluiu `package.json`, lockfile, configuração do compilador, tipos gerados do projeto ou suíte de testes. É uma referência exata para conferir o que roda hoje, mas a fonte de build continua necessária para montar e validar o pacote de R2. Nenhum candidato foi preparado a partir do JavaScript compilado.
