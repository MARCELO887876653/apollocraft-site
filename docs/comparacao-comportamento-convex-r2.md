# Comparação do Convex local com a versão ativa

## Método e escopo

Compilei a árvore de trabalho atual com o empacotador do Convex 1.51.0, incluindo as definições de componente, schema, funções Node e funções isolate. A compilação ocorreu localmente, sem push. A base inclui o merge `70719443`, a edição de cupom `b30c9361` e as mudanças locais que estavam abertas. O checkout do cupom fica no frontend, fora do bundle Convex.

Conferi novamente os 105 hashes ativos de `expert-peacock-641`. Todos ainda correspondiam à exportação anterior. Comparei cada entrada pelo caminho do módulo. Para chunks com nomes diferentes, usei o ambiente e as origens dos mapas de código quando o pareamento era único. Comparei o texto JavaScript por hash e, depois, a sintaxe sem comentários, espaços nem nomes gerados de chunks já pareados. Referências renomeadas e diferenças restantes nos módulos protegidos foram examinadas no JavaScript compilado. Igualdade sintática de um módulo isolado não comprova a equivalência do seu grafo completo de dependências.

| Resultado | Módulos |
| --- | ---: |
| JavaScript idêntico byte a byte | 46 |
| Sintaxe idêntica após normalizar os imports gerados | 43 |
| Com diferença sintática | 16 |
| Só no bundle local | 1 (`mediaMigration.js`) |

Todos os 105 módulos ativos tiveram correspondente. A classificação sintática inclui mudanças de aliases, schema embutido e mudanças de comportamento. [Comparação por módulo](../artifacts/convex-comparacao-modulos-r2.json)

## Diferenças de comportamento confirmadas

| Função ou configuração | Ativo em produção | Bundle local |
| --- | --- | --- |
| `payments:reconcilePending` | Consulta os pedidos pendentes dos últimos três dias, até 20 por execução. Tenta sincronizar cada pagamento no gateway. | Com `PAYMENTS_RECONCILE_DISABLED=1`, retorna `{ checked: 0, synced: 0, disabled: true }` antes da consulta e da chamada ao gateway. Sem a flag, mantém o fluxo acima. |
| Cron `reconciliar pagamentos pendentes` de `crons.ts` | Registra `payments:reconcilePending` a cada 15 minutos sem testar a flag. | Se `PAYMENTS_RECONCILE_DISABLED=1` estiver definida quando os crons forem avaliados, deixa de registrar a rotina. |

A leitura da configuração de produção confirmou que a flag está ausente atualmente. Com esse valor, o fluxo de reconciliação é o mesmo. O bundle local introduz uma condição que pode mudar a operação e o agendamento. Por isso, ele não atende ao critério de manter pagamentos intactos no pacote de mídia.

## Pedidos, clientes e autenticação

- `orders.js` incorpora partes do schema no JavaScript. A revisão dos handlers mostrou renomes de variáveis e referências do empacotador, além das mudanças de schema embutidas. Não identifiquei mudança no cálculo dos pedidos, nos critérios de acesso, no cancelamento ou na atualização de entregas nos handlers comparados.
- Os módulos `paymentsData.js`, `customers.js` e as entradas de autenticação mantêm o código correspondente ao normalizar os imports dos chunks. Em `http.js`, o alias do roteador mudou de posição na lista de exports do chunk. Ambos resolvem para a mesma implementação.
- `lib/admin.ts:logAudit` agora devolve o ID do registro que inseriu, para a migração registrar e reverter o lote. Os handlers existentes de pedidos, clientes e autenticação que chamam esse helper continuam descartando o retorno. Não identifiquei mudança nesses handlers por causa desse retorno.
- O bundle local inclui alterações de vitrine e catálogo além de mídia. Entre elas, `products:listActivePaginated`, leituras indexadas de seções e projeções de cartões em `storefront.js`. O schema também inclui índices da vitrine, além das tabelas do R2. Publicar a árvore de trabalho inteira incluiria essas mudanças.

## Resultado

`tsc -b` e a suíte completa passaram, com 385 testes. Não preparei nem publiquei um candidato após confirmar a diferença de pagamentos. Não executei upload em produção e não alterei arquivos originais.

Para seguir com uma versão só de mídia, a decisão é preservar em produção o agendamento e o handler ativos, mantendo a flag de desativação restrita ao Preview, ou autorizar que o controle de reconciliação entre no escopo de produção. A comparação acima não dependeu de arquivos de outro chat. Um candidato isolado deve passar pela mesma conferência de módulos antes de qualquer publicação.
