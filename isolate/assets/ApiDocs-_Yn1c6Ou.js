import{c as i,j as e,Z as t,B as m,l as u,h as v,S as x,N as j,a2 as N,a3 as b,T as h}from"./index-B8w4tvzA.js";import{B as E}from"./badge-p6eUIwq7.js";import{K as p}from"./key-round-Cd6KOWEr.js";const f=[["path",{d:"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z",key:"lc1i9w"}],["path",{d:"m7 16.5-4.74-2.85",key:"1o9zyk"}],["path",{d:"m7 16.5 5-3",key:"va8pkn"}],["path",{d:"M7 16.5v5.17",key:"jnp8gn"}],["path",{d:"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z",key:"8zsnat"}],["path",{d:"m17 16.5-5-3",key:"8arw3v"}],["path",{d:"m17 16.5 4.74-2.85",key:"8rfmw"}],["path",{d:"M17 16.5v5.17",key:"k6z78m"}],["path",{d:"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z",key:"1xygjf"}],["path",{d:"M12 8 7.26 5.15",key:"1vbdud"}],["path",{d:"m12 8 4.74-2.85",key:"3rx089"}],["path",{d:"M12 13.5V8",key:"1io7kd"}]],k=i("boxes",f);const A=[["path",{d:"M12 15V3",key:"m9g1x1"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["path",{d:"m7 10 5 5 5-5",key:"brsn70"}]],_=i("download",A);const I=[["path",{d:"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5",key:"mvr1a0"}],["path",{d:"M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27",key:"auskq0"}]],O=i("heart-pulse",I);const R=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}],["path",{d:"M12 7v5l4 2",key:"1fdv2h"}]],T=i("history",R);const y=[["path",{d:"M13 5h8",key:"a7qcls"}],["path",{d:"M13 12h8",key:"h98zly"}],["path",{d:"M13 19h8",key:"c3s6r1"}],["path",{d:"m3 17 2 2 4-4",key:"1jhpwq"}],["path",{d:"m3 7 2 2 4-4",key:"1obspn"}]],c=i("list-checks",y);const D=[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"M12 8v4",key:"1got3b"}],["path",{d:"M12 16h.01",key:"1drbdi"}]],P=i("shield-alert",D),C=`# ApolloCraft Shop — API de Entregas v1

Documentação oficial do sistema de entrega automática da ApolloCraft.
Base URL: \`https://capable-akita-865.convex.site/api/v1\`
Última atualização: novembro/2026 (entrega por shulker).

> Nenhuma chave real aparece nesta documentação. Use \`sk_live_SUA_CHAVE_AQUI\` apenas como exemplo.

---

## 1. O que mudou no sistema de entrega

- Kits com várias shulkers agora declaram \`parts\` na \`delivery_recipe\`.
- O site cria **um comando por unidade comprada × shulker**: 2 kits de 3 shulkers = 6 comandos.
- Cada comando traz \`part_index\`, \`part_total\`, \`part_id\`, \`part_label\` e \`payload.kit_part\`.
- Cada shulker é **confirmada individualmente** com o \`claim_token\` do seu comando.
- O pedido só é marcado como **entregue** quando todas as partes de todas as unidades estão \`DONE\`.
- Inventário cheio e jogador offline **não consomem tentativa**.
- Pedidos antigos sem \`parts\` continuam funcionando como entrega única (compatibilidade).
- A entrega duplicada é impedida por chave idempotente, claim atômico e confirmação por comando.

---

## 2. Fluxo

1. Cliente compra e o pagamento é aprovado.
2. O site enfileira as entregas: item × ação × unidade × shulker.
3. O addon faz \`POST /app/queued_commands/claim\`.
4. Para cada comando, o addon entrega **somente a parte indicada** (\`part_index\`/\`payload.kit_part\`).
5. O addon confirma cada comando com \`PATCH /app/command/{id}\` + \`claim_token\`.
6. Quando todas as partes de todas as unidades estão \`DONE\`, o pedido vira \`delivered\`.

---

## 3. Autenticação

Envie a chave em **um** dos cabeçalhos:

\`\`\`
Authorization: Bearer sk_live_SUA_CHAVE_AQUI
X-Api-Key: sk_live_SUA_CHAVE_AQUI
\`\`\`

- Chave pela query string é recusada.
- Dois cabeçalhos com valores diferentes → \`AMBIGUOUS_AUTH\`.
- A chave é vinculada a \`server_id\` + \`addon_id\`; ela não acessa outro servidor/addon.

### Scopes

| Scope | Uso |
|---|---|
| \`deliveries:read\` | listar fila (\`GET /app/queued_commands\`) |
| \`deliveries:claim\` | reservar entregas (claim) |
| \`deliveries:update\` | confirmar entregas |
| \`users:queue\` | fila pronta de um jogador |
| \`users:schedules\` | agendamentos futuros |
| \`server:heartbeat\` | heartbeat |
| \`products:read/create/update/delete/publish\` | catálogo |
| \`categories:read/create/update/delete\` | categorias |
| \`delivery-recipes:read/write\` | receita de entrega |

---

## 4. Endpoints

| Método | Caminho | Scope |
|---|---|---|
| GET | \`/app/me\` | — |
| GET | \`/app/queued_commands\` | \`deliveries:read\` |
| POST | \`/app/queued_commands/claim\` | \`deliveries:claim\` |
| GET | \`/app/user_queue/{user-id}\` | \`users:queue\` |
| GET | \`/app/user_schedules/{user-id}\` | \`users:schedules\` |
| PATCH | \`/app/command/{command-id}\` | \`deliveries:update\` |
| POST | \`/app/heartbeat\` | \`server:heartbeat\` |
| GET | \`/categories\` | \`categories:read\` |
| POST | \`/categories\` | \`categories:create\` |
| POST | \`/categories/upsert\` | \`categories:create\` |
| GET | \`/categories/{id}\` | \`categories:read\` |
| PATCH | \`/categories/{id}\` | \`categories:update\` |
| DELETE | \`/categories/{id}\` | \`categories:delete\` |
| GET | \`/products\` | \`products:read\` |
| POST | \`/products\` | \`products:create\` |
| POST | \`/products/upsert\` | \`products:create\` |
| GET | \`/products/{id}\` | \`products:read\` |
| PATCH | \`/products/{id}\` | \`products:update\` |
| DELETE | \`/products/{id}\` | \`products:delete\` |
| POST | \`/products/{id}/publish\` | \`products:publish\` |
| POST | \`/products/{id}/unpublish\` | \`products:publish\` |
| GET | \`/products/{id}/delivery-recipe\` | \`delivery-recipes:read\` |
| PUT | \`/products/{id}/delivery-recipe\` | \`delivery-recipes:write\` |
| GET | \`/sync/changes?cursor=\` | \`products:read\` |
| POST | \`/files/upload-url\` | \`products:create\` ou \`products:update\` |
| POST | \`/files/finalize\` | \`products:create\` ou \`products:update\` |

---

## 5. \`delivery_recipe\` e \`parts\`

### 5.1 Estrutura da receita

\`\`\`json
{
  "version": 1,
  "offline_execute": false,
  "actions": [
    {
      "id": "give-kit",
      "type": "GIVE_KIT",
      "mode": "LOCAL_REFERENCE",
      "reference_id": "kit:kit_god",
      "reference_revision": 1,
      "server_id": "survival-01",
      "addon_id": "apollo-store",
      "offline_execute": false,
      "payload": {},
      "contents_preview": [
        { "type_id": "minecraft:netherite_helmet", "name": "Capacete", "amount": 1 }
      ],
      "parts": [
        { "id": "armaduras", "label": "Armaduras 1/3" },
        { "id": "armas", "label": "Armas 2/3" },
        { "id": "blocos", "label": "Blocos 3/3" }
      ]
    }
  ]
}
\`\`\`

### 5.2 Campos de \`parts\`

| Campo | Tipo | Descrição |
|---|---|---|
| \`parts\` | array | Uma entrada por shulker física. Máximo 12. |
| \`parts[].id\` | string | Identificador estável da parte (ex.: \`armaduras\`). |
| \`parts[].label\` | string | Nome exibido no painel/cliente (ex.: \`Armaduras\`). |
| \`parts[].reference_id\` | string? | Referência local específica daquela shulker. Se omitida, herda a da ação. |
| \`parts[].reference_revision\` | integer? | Revisão específica da parte. Se omitida, herda a da ação. |
| \`parts[].contents_preview\` | array? | Prévia visual (nunca usada para reconstruir a entrega). |

Regras:

- \`parts\` é **opcional**. Sem \`parts\`, a ação continua sendo uma entrega única.
- Uma entrada em \`parts\` = uma shulker física.
- \`quantity_mode\` continua valendo para a ação, mas com \`parts\` a quantidade multiplica **unidades × partes**.
- \`MULTIPLY\` multiplica valores numéricos do payload e gera 1 comando por parte.
- \`REPEAT\`, vazio ou ação sem quantidade gera **1 comando por unidade × parte**.
- \`IGNORE\` gera **1 comando por parte** (não duplica por quantidade).

### 5.3 Campos no comando entregue

| Campo | Tipo | Descrição |
|---|---|---|
| \`unit_index\` | integer\\|null | Unidade comprada (0 = primeira). |
| \`part_index\` | integer\\|null | Índice da shulker (0 = primeira). |
| \`part_total\` | integer\\|null | Quantidade total de shulkers da ação. |
| \`part_id\` | string\\|null | Id da parte declarada no produto. |
| \`part_label\` | string\\|null | Nome da parte. |
| \`payload.kit_part.index\` | integer | Mesmo valor de \`part_index\`. |
| \`payload.kit_part.total\` | integer | Mesmo valor de \`part_total\`. |
| \`payload.kit_part.id\` | string | Mesmo valor de \`part_id\`. |
| \`payload.kit_part.label\` | string | Mesmo valor de \`part_label\`. |
| \`payload.kit_part.contents\` | array | \`contents_preview\` daquela parte (visual). |
| \`step_index\` | integer | Com várias partes, é o índice da shulker. Sem \`parts\`, é o índice da ação. |

\`payload.kit_part\` é redundante de propósito: facilita addons que só leem o payload.
O addon deve priorizar \`part_index\`/\`part_total\`; ambos vêm sempre juntos.

### 5.4 Ler e atualizar a receita

\`\`\`json
GET /api/v1/products/j57abc123/delivery-recipe

{
  "product_id": "j57abc123",
  "delivery_recipe": {
    "version": 1,
    "offline_execute": false,
    "actions": [
      {
        "id": "give-kit",
        "type": "GIVE_KIT",
        "mode": "LOCAL_REFERENCE",
        "reference_id": "kit:kit_god",
        "reference_revision": 1,
        "parts": [
          { "id": "armaduras", "label": "Armaduras 1/3" },
          { "id": "armas", "label": "Armas 2/3" },
          { "id": "blocos", "label": "Blocos 3/3" }
        ]
      }
    ]
  }
}
\`\`\`

\`\`\`json
PUT /api/v1/products/j57abc123/delivery-recipe

{
  "delivery_recipe": {
    "version": 1,
    "expected_revision": 2,
    "actions": [
      {
        "id": "give-kit",
        "type": "GIVE_KIT",
        "mode": "LOCAL_REFERENCE",
        "reference_id": "kit:kit_guerreiro",
        "reference_revision": 1,
        "parts": [
          { "id": "armaduras", "label": "Armaduras 1/3" },
          { "id": "armas", "label": "Armas 2/3" },
          { "id": "blocos", "label": "Blocos 3/3" }
        ]
      }
    ]
  }
}

→ 200 { "product_id": "j57abc123", "revision": 3, "delivery_recipe": { ... } }
→ 409 SYNC_CONFLICT se expected_revision estiver desatualizada
\`\`\`

O mesmo conteúdo pode ir em \`delivery_recipe\` no \`POST /products/upsert\` ou no
\`PATCH /products/{id}\`.

---

## 6. Múltiplas shulkers e múltiplas unidades

Exemplo: pedido com **2× KIT GOD (3 shulkers)** gera 6 comandos:

| Unidade | Shulker | Chave idempotente |
|---|---|---|
| 1 | 1 | \`<orderId>:0:0\` |
| 1 | 2 | \`<orderId>:0:0:p2\` |
| 1 | 3 | \`<orderId>:0:0:p3\` |
| 2 | 1 | \`<orderId>:0:0:u2\` |
| 2 | 2 | \`<orderId>:0:0:u2:p2\` |
| 2 | 3 | \`<orderId>:0:0:u2:p3\` |

Garantias:

- Cada chave é única; recriar a entrega não duplica comando.
- Cada comando é reivindicado por um único worker (claim atômico).
- \`DONE\` não volta para a fila.
- Reenviar um comando \`DONE\` só acontece por ação explícita do painel.

---

## 7. Fila: \`GET /app/queued_commands\`

Retorna somente \`PENDING\` com \`execute_at <= agora\`, do servidor da chave ou \`GLOBAL\`.

Parâmetros: \`?addon_id=apollo-store&limit=50\` (até 200, padrão 50).

\`\`\`json
[
  {
    "id": "del_m3f8a1b2c9d4",
    "server_id": "survival-01",
    "addon_id": "apollo-store",
    "action": "GIVE_KIT",
    "action_id": "give-kit",
    "step_index": 1,
    "delivery_group_id": "grp_7c1e...",
    "mode": "LOCAL_REFERENCE",
    "reference_id": "kit:kit_god",
    "reference_revision": 1,
    "unit_index": 0,
    "part_index": 1,
    "part_total": 3,
    "part_id": "armas",
    "part_label": "Armas 2/3",
    "command": null,
    "payload": {
      "kit_part": {
        "index": 1,
        "total": 3,
        "id": "armas",
        "label": "Armas 2/3",
        "contents": [{ "type_id": "minecraft:netherite_sword", "name": "Espada", "amount": 1 }]
      }
    },
    "offline_execute": false,
    "execute_at": "2026-11-25T18:00:00.000Z",
    "status": "PENDING",
    "attempts": 0,
    "max_attempts": 5,
    "error_code": null,
    "retryable": null,
    "next_attempt_at": null,
    "requires_manual_intervention": false,
    "resent": null,
    "console_log": "[apollocraft] pedido #GXFZV8NH | GIVE_KIT KIT GOD -> AdrianoMaester | survival-01/apollo-store | shulker 2/3 (Armas) | entrega del_m3f8a1b2c9d4 | tentativa 0/5",
    "order": {
      "id": "#GXFZV8NH",
      "client_identifier": "AdrianoMaester",
      "variables": [
        { "name": "nickname", "value": "AdrianoMaester" },
        { "name": "quantidade", "value": "2" },
        { "name": "parte", "value": "2/3" },
        { "name": "parte_id", "value": "armas" },
        { "name": "parte_nome", "value": "Armas 2/3" },
        { "name": "pedido", "value": "#GXFZV8NH" }
      ]
    }
  }
]
\`\`\`

---

## 8. Claim: \`POST /app/queued_commands/claim\`

Reserva atômica por **5 minutos** (\`lease\`). Enquanto está reservado, o comando fica \`PROCESSING\` e não aparece para outro worker.

\`\`\`json
{ "limit": 10, "addon_id": "apollo-store" }
\`\`\`

Resposta (a lista vem em \`data\`):

\`\`\`json
{
  "count": 1,
  "data": [
    {
      "id": "del_m3f8a1b2c9d4",
      "server_id": "survival-01",
      "addon_id": "apollo-store",
      "action": "GIVE_KIT",
      "action_id": "give-kit",
      "step_index": 1,
      "delivery_group_id": "grp_7c1e...",
      "mode": "LOCAL_REFERENCE",
      "reference_id": "kit:kit_god",
      "reference_revision": 1,
      "unit_index": 0,
      "part_index": 1,
      "part_total": 3,
      "part_id": "armas",
      "part_label": "Armas 2/3",
      "payload": {
        "kit_part": { "index": 1, "total": 3, "id": "armas", "label": "Armas 2/3", "contents": [] }
      },
      "status": "PROCESSING",
      "attempts": 1,
      "max_attempts": 5,
      "claim_token": "clm_9f2c...",
      "claimed_at": "2026-11-25T18:00:05.000Z",
      "claimed_by": "api_key_id",
      "claim_expires_at": "2026-11-25T18:05:05.000Z",
      "resent": null,
      "console_log": "[apollocraft] pedido #GXFZV8NH | GIVE_KIT KIT GOD -> AdrianoMaester | survival-01/apollo-store | shulker 2/3 (Armas) | entrega del_m3f8a1b2c9d4 | tentativa 1/5",
      "order": {
        "id": "#GXFZV8NH",
        "client_identifier": "AdrianoMaester",
        "variables": [
          { "name": "nickname", "value": "AdrianoMaester" },
          { "name": "quantidade", "value": "2" },
          { "name": "parte", "value": "2/3" },
          { "name": "parte_id", "value": "armas" },
          { "name": "parte_nome", "value": "Armas 2/3" },
          { "name": "pedido", "value": "#GXFZV8NH" }
        ]
      }
    }
  ]
}
\`\`\`

Se o addon cair sem confirmar, o lease expira e o comando volta para \`PENDING\`.

---

## 9. Confirmar cada shulker: \`PATCH /app/command/{id}\`

Status aceitos: \`DONE\`, \`FAILED\`, \`PENDING\`, \`CANCELED\`.

Quando o comando foi obtido por claim, envie o \`claim_token\`. Token ausente/antigo:
\`CLAIM_INVALID\`. Token expirado: \`CLAIM_EXPIRED\`.

### 9.1 Sucesso

\`\`\`json
{
  "status": "DONE",
  "claim_token": "clm_9f2c...",
  "response": "Shulker 2/3 (Armas) entregue no Minecraft."
}
\`\`\`

### 9.2 Jogador offline (não consome tentativa)

\`\`\`json
{ "status": "PENDING", "claim_token": "clm_9f2c...", "error_code": "PLAYER_OFFLINE" }
\`\`\`

A entrega volta para a fila **em 2 minutos**.

### 9.3 Inventário cheio (não consome tentativa)

\`\`\`json
{ "status": "PENDING", "claim_token": "clm_9f2c...", "error_code": "INVENTORY_FULL" }
\`\`\`

A entrega volta para a fila **em 60 segundos**. Não use \`FAILED\` para inventário cheio:
seria uma falha definitiva indevida.

### 9.4 Falha temporária (retry com backoff)

\`\`\`json
{
  "status": "FAILED",
  "claim_token": "clm_9f2c...",
  "error_code": "TEMPORARY_STORAGE_ERROR",
  "retryable": true,
  "response": "Chunk não carregou"
}
\`\`\`

Backoff: 60s → 5min → 15min → 1h → 2h. Máximo de 5 tentativas.

### 9.5 Falha definitiva

\`\`\`json
{
  "status": "FAILED",
  "claim_token": "clm_9f2c...",
  "error_code": "REFERENCE_REVISION_NOT_FOUND",
  "retryable": false,
  "response": "A revisão 1 do kit:kit_god não existe neste addon"
}
\`\`\`

Códigos definitivos: \`HANDLER_NOT_FOUND\`, \`REFERENCE_NOT_FOUND\`,
\`REFERENCE_REVISION_NOT_FOUND\`, \`INVALID_PAYLOAD\`, \`MAX_ATTEMPTS_REACHED\`.

### 9.6 Cancelamento

\`\`\`json
{ "status": "CANCELED", "claim_token": "clm_9f2c...", "reason": "Pedido reembolsado" }
\`\`\`

---

## 10. Duplicidade: como o sistema protege

1. **Idempotência por parte**: \`unidade × ação × shulker\` tem chave única.
2. **Claim atômico**: dois workers não pegam o mesmo comando.
3. **Lease**: se o addon cair, o comando volta após 5 minutos.
4. **Confirmação por comando**: confirmar a shulker 2 não conclui a 3.
5. **DONE é final**: não reaparece na fila.
6. **Reenvio só manual**: o painel cria uma nova tentativa e registra autor/data.
7. **Confirmação repetida de DONE** é idempotente (não duplica entrega).

O addon também deve persistir os IDs já executados (Dynamic Properties), porque um
reinício de servidor não pode perder a idempotência local.

---

## 11. Offline, inventário cheio e falhas de conexão

| Situação | O que o addon deve fazer | O que o site faz |
|---|---|---|
| Jogador offline e \`offline_execute=false\` | \`PENDING\` + \`PLAYER_OFFLINE\` | volta em 2 min, sem consumir tentativa |
| Inventário cheio | \`PENDING\` + \`INVENTORY_FULL\` | volta em 60 s, sem consumir tentativa |
| Timeout/erro de rede ao confirmar | repetir a mesma confirmação com o mesmo \`claim_token\` | \`DONE\` repetido é idempotente |
| Timeout/erro de rede no claim | repetir o claim | lease protege contra duplicidade |
| Addon reiniciou no meio | reclamar após o lease | comando volta a \`PENDING\` |
| Chunk/mundo indisponível | \`FAILED\` + \`TEMPORARY_STORAGE_ERROR\` + \`retryable: true\` | backoff automático |
| Kit/revisão não existe | \`FAILED\` + código próprio + \`retryable: false\` | falha definitiva, alerta no painel |
| Rate limit 429 | respeitar \`Retry-After\` | headers \`X-RateLimit-*\` |

O addon deve usar timeout nas requisições e **nunca** confirmar \`DONE\` antes de o
\`give\`/spawn da shulker ter sido executado com sucesso.

---

## 12. Status da entrega e do pedido

Comando: \`PENDING → PROCESSING → DONE | FAILED | CANCELED\`.

Pedido:

- \`pending\`: existe parte pendente/processando ou kit sem composição de shulkers.
- \`processing\`: todas as partes ativas estão em processamento.
- \`delivered\`: todas as partes de todas as unidades confirmadas (\`DONE\`).
- \`failed\`: falha definitiva sem partes ativas.

Kits antigos publicados **sem** \`parts\` não são fechados automaticamente: o site não
sabe quantas shulkers faltam. Eles aparecem na auditoria do painel.

---

## 13. Compatibilidade com pedidos antigos

- Receitas sem \`parts\` continuam válidas e geram **1 comando por unidade**.
- Compras antigas usam o snapshot da receita da época; mudar o produto não altera o pedido.
- Pedidos antigos com um único comando \`DONE\` de kit sem \`parts\` ficam sinalizados,
  não são marcados como entregues automaticamente.
- Pedidos de item único (sem \`GIVE_KIT\`) fecham normalmente quando todos os comandos ficam \`DONE\`.

---

## 14. Pedidos pendentes e recuperação segura

Na auditoria de novembro/2026 havia **34 pedidos de kit sem composição de shulkers**
(incluindo \`#GXFZV8NH\`, 2× KIT GUERREIRO, e \`#97NP4ZFD\`, 1× KIT GOD). Eles receberam a
primeira shulker (armaduras) e ficaram pendentes.

**Não reenvie esses pedidos antes de atualizar e validar o addon.** Reenviar com o addon
antigo pode entregar a shulker 1 de novo (duplicação) sem entregar as demais.

Procedimento seguro:

1. **Atualize o addon** conforme a seção 16 e valide o suporte a \`part_index\` em ambiente de teste.
2. **Publique os kits com \`parts\`** (KIT GOD e KIT GUERREIRO têm 3 shulkers cada):
   use \`PUT /products/{id}/delivery-recipe\` ou \`PATCH /products/{id}\` com a receita completa.
3. **Valide com um pedido de teste** (2× kit de 3 shulkers → 6 comandos, 6 confirmações).
4. No painel, abra o pedido → **“Entregar shulkers faltantes”**. A operação:
   - cria somente comandos de partes ausentes;
   - usa a mesma chave idempotente (não duplica);
   - nunca recria uma parte já \`DONE\`;
   - registra admin, data e auditoria.
5. Confirme que cada shulker foi entregue; o pedido fecha automaticamente quando todas estiverem \`DONE\`.
6. Se a entrega for feita em jogo pela equipe, use **entrega manual** com observação — sem reenviar a fila.

Recuperação de KIT GUERREIRO 2× (partes 2 e 3 de cada unidade = 4 comandos) e
KIT GOD 1× (partes 2 e 3 = 2 comandos), total **6 comandos**.

---

## 15. Exemplos completos — KIT GOD e KIT GUERREIRO

### 15.1 KIT GOD (3 shulkers)

\`POST /api/v1/products/upsert\`

\`\`\`json
{
  "external_id": "apollo:kit:kit_god",
  "name": "KIT GOD",
  "price": 24.99,
  "category_id": "apollo:kits",
  "server_id": "survival-01",
  "addon_id": "apollo-store",
  "delivery_recipe": {
    "version": 1,
    "offline_execute": false,
    "actions": [
      {
        "id": "give-kit",
        "type": "GIVE_KIT",
        "mode": "LOCAL_REFERENCE",
        "reference_id": "kit:kit_god",
        "reference_revision": 1,
        "server_id": "survival-01",
        "addon_id": "apollo-store",
        "offline_execute": false,
        "parts": [
          { "id": "armaduras", "label": "Armaduras 1/3" },
          { "id": "armas", "label": "Armas 2/3" },
          { "id": "blocos", "label": "Blocos 3/3" }
        ]
      }
    ]
  }
}
\`\`\`

### 15.2 KIT GUERREIRO (3 shulkers)

\`\`\`json
{
  "external_id": "apollo:kit:kit_guerreiro",
  "name": "KIT GUERREIRO",
  "price": 24.99,
  "category_id": "apollo:kits",
  "server_id": "survival-01",
  "addon_id": "apollo-store",
  "delivery_recipe": {
    "version": 1,
    "offline_execute": false,
    "actions": [
      {
        "id": "give-kit",
        "type": "GIVE_KIT",
        "mode": "LOCAL_REFERENCE",
        "reference_id": "kit:kit_guerreiro",
        "reference_revision": 1,
        "server_id": "survival-01",
        "addon_id": "apollo-store",
        "offline_execute": false,
        "parts": [
          { "id": "armaduras", "label": "Armaduras 1/3" },
          { "id": "armas", "label": "Armas 2/3" },
          { "id": "blocos", "label": "Blocos 3/3" }
        ]
      }
    ]
  }
}
\`\`\`

### 15.3 Compra de 2× KIT GUERREIRO — confirmações

\`\`\`http
PATCH /api/v1/app/command/del_u1_p1
{ "status": "DONE", "claim_token": "clm_a", "response": "Unidade 1 · shulker 1/3" }

PATCH /api/v1/app/command/del_u1_p2
{ "status": "PENDING", "claim_token": "clm_b", "error_code": "INVENTORY_FULL" }

PATCH /api/v1/app/command/del_u1_p3
{ "status": "DONE", "claim_token": "clm_c", "response": "Unidade 1 · shulker 3/3" }

// unidade 2
PATCH /api/v1/app/command/del_u2_p1
{ "status": "DONE", "claim_token": "clm_d", "response": "Unidade 2 · shulker 1/3" }

PATCH /api/v1/app/command/del_u2_p2
{ "status": "DONE", "claim_token": "clm_e", "response": "Unidade 2 · shulker 2/3" }

PATCH /api/v1/app/command/del_u2_p3
{ "status": "DONE", "claim_token": "clm_f", "response": "Unidade 2 · shulker 3/3" }
\`\`\`

O pedido continua \`pending\` até todas as 6 shulkers (2 unidades × 3) estarem \`DONE\`.
A shulker \`u1_p2\`, que voltou como \`INVENTORY_FULL\`, é reclamada e entregue depois —
quando ela fecha, o pedido passa a \`delivered\`.

---

## 16. Alterações necessárias no addon v2.1.8

O addon atual entrega **uma shulker por comando**. Para compatibilidade com a API
atualizada:

1. **Publicar a composição**: ao criar/atualizar um kit, envie \`parts\` na receita
   (uma por shulker). Para KIT GOD e KIT GUERREIRO, 3 partes cada.
2. **Ler os novos campos no claim**: \`unit_index\`, \`part_index\`, \`part_total\`,
   \`part_id\`, \`part_label\` e \`payload.kit_part\`.
3. **Entregar somente a parte**: use \`part_index\` para escolher a shulker local.
   Nunca entregue o kit inteiro em um comando com \`part_total > 1\`.
4. **Confirmar cada comando separadamente** com o \`claim_token\` correspondente.
   Não confirme a shulker 2 usando o token da 1.
5. **Inventário cheio**: devolver \`PENDING\` + \`INVENTORY_FULL\` (não \`FAILED\`).
6. **Offline**: devolver \`PENDING\` + \`PLAYER_OFFLINE\` quando \`offline_execute=false\`.
7. **Falha de rede**: repetir a requisição com o mesmo token; não marcar \`FAILED\` por timeout local.
8. **Persistir IDs executados** em Dynamic Properties para sobreviver a reinício.
9. **Heartbeat**: anunciar \`capabilities: { "local_reference": true, "claim": true, "kit_parts": true }\`.
10. **Versão**: subir para \`2.2.0\` e informar em \`addon_version\` no heartbeat.
11. **Teste obrigatório** antes de reenviar pedidos reais:
    - compra de teste 2× kit de 3 shulkers → 6 comandos;
    - confirmar 5 → pedido \`pending\`;
    - confirmar a 6ª → pedido \`delivered\`;
    - repetir confirmação → resposta idempotente, sem duplicar;
    - inventário cheio → \`PENDING\` e nova tentativa sem consumir tentativa.

---

## 17. Erros

Formato:

\`\`\`json
{ "errors": [{ "message": "Limite de requisições excedido.", "code": "RATE_LIMIT_REACHED" }] }
\`\`\`

| Código | Significado |
|---|---|
| \`PLAYER_OFFLINE\` | jogador fora; volta à fila em 2 min |
| \`INVENTORY_FULL\` | inventário cheio; volta à fila em 60 s |
| \`HANDLER_NOT_FOUND\` | addon não conhece a ação |
| \`REFERENCE_NOT_FOUND\` | kit/item local removido |
| \`REFERENCE_REVISION_NOT_FOUND\` | revisão do kit não existe |
| \`INVALID_PAYLOAD\` | payload inválido |
| \`TEMPORARY_STORAGE_ERROR\` | falha temporária com retry |
| \`CLAIM_INVALID\` | token ausente/errado |
| \`CLAIM_EXPIRED\` | lease expirou |
| \`MAX_ATTEMPTS_REACHED\` | tentativas esgotadas |
| \`SYNC_CONFLICT\` | revisão desatualizada |
| \`IDEMPOTENCY_KEY_REUSED\` | mesma key com corpo diferente |
| \`FORBIDDEN_SCOPE\` | chave sem o scope |
| \`FORBIDDEN_OBJECT\` | recurso de outro servidor/addon |

---

## 18. Limites

- GET: 120 req/min por chave; POST/PATCH/DELETE: 30 req/min.
- Máximo 25 ações por receita; 12 partes por ação; 64 itens por \`contents_preview\`.
- \`payload\` ≤ 20.000 caracteres; \`reference_id\`/\`external_id\` ≤ 160.
- Claim: até 100 comandos por chamada (padrão 20).
- Fila: até 200 por chamada (padrão 50).

---

## 19. OpenAPI e download

- OpenAPI 3.1: \`https://capable-akita-865.convex.site/openapi-v1.json\`
- Documentação web: \`/docs/api\`
- Este arquivo: \`/docs/api\` → botão **Baixar documentação (.md)**
`;function a({children:s,title:d}){return e.jsxs("div",{className:"overflow-hidden rounded-xl border border-border/70 bg-[#0d1420]",children:[d&&e.jsx("div",{className:"border-b border-border/60 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground",children:d}),e.jsx("pre",{className:"overflow-x-auto p-3 text-[12px] leading-relaxed text-sky-100/90",children:s})]})}function n({id:s,icon:d,title:o,children:l}){return e.jsxs("section",{id:s,className:"scroll-mt-24",children:[e.jsxs("h2",{className:"mb-3 flex items-center gap-2 text-xl font-extrabold tracking-tight",children:[e.jsx(d,{className:"size-5 text-sky-400"})," ",o]}),e.jsx("div",{className:"space-y-3 text-sm text-muted-foreground",children:l})]})}function r({method:s,path:d,scope:o}){const l=s==="GET"?"bg-emerald-500/15 text-emerald-400":s==="POST"?"bg-sky-500/15 text-sky-400":"bg-amber-500/15 text-amber-400";return e.jsxs("div",{className:"flex flex-wrap items-center gap-2 rounded-lg border bg-card px-3 py-2",children:[e.jsx("span",{className:`rounded px-2 py-0.5 font-mono text-xs font-bold ${l}`,children:s}),e.jsx("code",{className:"font-mono text-xs text-foreground",children:d}),e.jsx("span",{className:"ml-auto font-mono text-[11px] text-muted-foreground",children:o})]})}const L=[{id:"visao",label:"Visão geral"},{id:"config",label:"Configuração do addon"},{id:"auth",label:"Autenticação e scopes"},{id:"endpoints",label:"Endpoints"},{id:"fila",label:"Fila (queued_commands)"},{id:"claim",label:"Claim seguro"},{id:"jogador",label:"Fila por jogador / agendamentos"},{id:"confirmar",label:"Confirmar entrega"},{id:"kits",label:"Kits e shulkers (parts)"},{id:"duplicadas",label:"Duplicidade e falhas"},{id:"compat",label:"Pedidos antigos / recuperação"},{id:"addon218",label:"Addon v2.1.8 → 2.2.0"},{id:"heartbeat",label:"Heartbeat"},{id:"erros",label:"Status e códigos de erro"},{id:"limites",label:"Rate limit e payloads"},{id:"exemplo",label:"Exemplo de addon (registerHandler)"},{id:"bedrock",label:"Bedrock Dedicated Server"},{id:"localref",label:"LOCAL_REFERENCE (kits/itens)"},{id:"upsert",label:"Upsert, revisão e sync"},{id:"openapi",label:"OpenAPI e Markdown"},{id:"loja",label:"Gerenciar a loja"}];function g(){const s=new Blob([C],{type:"text/markdown;charset=utf-8"}),d=URL.createObjectURL(s),o=document.createElement("a");o.href=d,o.download="apollo-api-v1.md",document.body.appendChild(o),o.click(),o.remove(),URL.revokeObjectURL(d)}function q(){return e.jsxs("div",{className:"min-h-screen bg-background text-foreground",children:[e.jsx("header",{className:"sticky top-0 z-20 border-b bg-background/85 backdrop-blur-xl",children:e.jsxs("div",{className:"mx-auto flex h-16 max-w-6xl items-center gap-3 px-4",children:[e.jsx("span",{className:"flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 shadow-lg shadow-sky-500/25",children:e.jsx(t,{className:"size-4.5 text-sky-950"})}),e.jsxs("div",{children:[e.jsx("p",{className:"text-sm font-extrabold leading-tight",children:"API de Entregas · ApolloCraft Shop"}),e.jsx("p",{className:"text-[11px] text-muted-foreground",children:"v1 · fila de comandos para addons"})]}),e.jsxs("div",{className:"ml-auto flex items-center gap-2",children:[e.jsxs(m,{variant:"outline",size:"sm",onClick:g,children:[e.jsx(_,{className:"mr-2 size-3.5"})," Baixar .md"]}),e.jsx(m,{asChild:!0,variant:"outline",size:"sm",children:e.jsxs(u,{to:"/",children:[e.jsx(v,{className:"mr-2 size-3.5"})," Voltar à loja"]})})]})]})}),e.jsxs("div",{className:"mx-auto flex max-w-6xl gap-8 px-4 py-8",children:[e.jsxs("aside",{className:"sticky top-24 hidden h-fit w-52 shrink-0 lg:block",children:[e.jsx("p",{className:"mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground",children:"Índice"}),e.jsx("nav",{className:"space-y-1",children:L.map(s=>e.jsx("a",{href:`#${s.id}`,className:"block rounded-lg px-2 py-1 text-sm text-muted-foreground hover:bg-accent hover:text-foreground",children:s.label},s.id))})]}),e.jsxs("main",{className:"min-w-0 flex-1 space-y-10",children:[e.jsxs("div",{children:[e.jsx(E,{className:"bg-sky-500/15 text-sky-400 hover:bg-sky-500/15",children:"API v1"}),e.jsx("h1",{className:"mt-3 text-3xl font-black tracking-tight",children:"Entrega automática para addons"}),e.jsxs("p",{className:"mt-2 max-w-2xl text-sm text-muted-foreground",children:["Quando um pagamento é aprovado, o site enfileira as entregas por ",e.jsx("strong",{children:"unidade × ação × shulker"}),". Seu addon reserva (claim), entrega somente a parte indicada e confirma cada shulker individualmente. A API roda nas HTTP actions do Convex que servem esta loja — um endereço próprio, sem depender de proxy no front-end. O documento completo também está disponível em ",e.jsx("strong",{children:"Baixar .md"}),"."]})]}),e.jsx(n,{id:"visao",icon:c,title:"Visão geral do fluxo",children:e.jsxs("ol",{className:"list-decimal space-y-1 pl-5",children:[e.jsx("li",{children:"Cliente compra → pagamento aprovado (confirmado no backend)."}),e.jsxs("li",{children:["O site enfileira ",e.jsx("strong",{children:"um comando por unidade × ação × shulker"}),", com",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"idempotency_key"})," única por parte."]}),e.jsxs("li",{children:["O addon reserva (claim) as entregas disponíveis; cada comando fica",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"PROCESSING"})," por 5 min."]}),e.jsxs("li",{children:["O addon executa ",e.jsx("strong",{children:"somente a shulker indicada"})," por",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"part_index"}),"/",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"payload.kit_part"}),"."]}),e.jsxs("li",{children:["O addon confirma aquele comando com ",e.jsx("code",{className:"rounded bg-muted px-1",children:"PATCH /api/v1/app/command/{id}"})," + ",e.jsx("code",{className:"rounded bg-muted px-1",children:"claim_token"}),"."]}),e.jsxs("li",{children:["Quando todas as partes de todas as unidades estão ",e.jsx("strong",{children:"DONE"}),", o pedido vira",e.jsx("strong",{children:"delivered"})," e os comandos nunca voltam à fila."]})]})}),e.jsxs(n,{id:"config",icon:p,title:"Configuração do addon",children:[e.jsxs("p",{children:["Seu addon precisa apenas de 4 informações. O"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"API_BASE_URL"})," é o endereço das HTTP actions do Convex (o backend de produção da loja):"]}),e.jsx(a,{title:"ambiente (.env do addon)",children:`API_BASE_URL=https://capable-akita-865.convex.site/api/v1
API_KEY=sk_live_SUA_CHAVE_AQUI
SERVER_ID=survival-01
ADDON_ID=economy`}),e.jsxs("p",{children:["Crie a chave no painel em ",e.jsx("strong",{children:"Integrações → API de entregas automáticas"}),". Ela é exibida ",e.jsx("strong",{children:"uma única vez"}),"; guarde-a em local seguro. O servidor armazena apenas o hash."]}),e.jsxs("p",{className:"rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-amber-200/90",children:[e.jsx("strong",{children:"HTTP 500 em todas as chamadas (inclusive no teste de autenticação)?"})," Então a requisição não chegou nesta API — o problema é o ",e.jsx("code",{className:"rounded bg-muted px-1",children:"API_BASE_URL"}),", não a chave. Trocar a chave não resolve. Como distinguir pelo corpo da resposta:"]}),e.jsxs("ul",{className:"list-disc space-y-1 pl-5",children:[e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"500"})," com"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:'{ "code": "[Request ID: …] Server Error" }'})," — erro cru do Convex antes de executar o código da loja: o endereço aponta para outro deployment (tipicamente um criado pelo ",e.jsx("code",{className:"rounded bg-muted px-1",children:"convex dev"}),", que expira) ou para um backend fora do ar."]}),e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"401"})," com"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:'{ "errors": [{ "code": "MISSING_API_KEY" }] }'})," — endereço"," ",e.jsx("strong",{children:"certo"})," e API no ar (é a resposta esperada numa chamada sem chave)."]}),e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"403 FORBIDDEN_SCOPE"})," — endereço certo, faltou permissão na chave."]}),e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"404"})," — o endereço existe, mas não tem a API v1 (confira ",e.jsx("code",{className:"rounded bg-muted px-1",children:"/api/v1"})," no fim)."]}),e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"500 INTERNAL_ERROR"})," em JSON no padrão da loja — aí sim é defeito interno: veja os logs do deployment e informe o ",e.jsx("em",{children:"Request ID"}),"."]})]}),e.jsxs("p",{children:["Para conferir em um clique, o painel faz a chamada pelo servidor:"," ",e.jsx("strong",{children:"Integrações → API de entregas automáticas → Verificar o endereço configurado no addon"}),". Ela não envia chave nenhuma e diz se o endereço responde como esta API."]})]}),e.jsxs(n,{id:"auth",icon:x,title:"Autenticação e scopes",children:[e.jsxs("p",{children:["Envie a chave no header. ",e.jsx("strong",{children:"A chave nunca vai pela URL (query string é recusada)."})]}),e.jsx(a,{children:`Authorization: Bearer sk_live_SUA_CHAVE_AQUI
# alternativa oficial para BDS (SecretString):
X-Api-Key: sk_live_SUA_CHAVE_AQUI`}),e.jsxs("p",{children:["Se os dois cabeçalhos forem enviados com valores diferentes, a requisição é recusada com",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"AMBIGUOUS_AUTH"}),". O scope sozinho não basta: uma chave ligada a um servidor/addon só acessa os recursos daquele servidor/addon."]}),e.jsxs("ul",{className:"list-disc space-y-1 pl-5",children:[e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"deliveries:read"})," — ler entregas"]}),e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"deliveries:claim"})," — reservar entregas (claim atômico)"]}),e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"deliveries:update"})," — confirmar/atualizar entregas"]}),e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"users:queue"})," — ler entregas de jogadores"]}),e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"users:schedules"})," — ler agendamentos"]}),e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"server:heartbeat"})," — enviar heartbeat"]}),e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"categories:read"})," / ",e.jsx("code",{className:"rounded bg-muted px-1",children:"categories:create"})," / ",e.jsx("code",{className:"rounded bg-muted px-1",children:"categories:update"})," / ",e.jsx("code",{className:"rounded bg-muted px-1",children:"categories:delete"})," — gerenciar categorias"]}),e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"products:read"})," / ",e.jsx("code",{className:"rounded bg-muted px-1",children:"products:create"})," / ",e.jsx("code",{className:"rounded bg-muted px-1",children:"products:update"})," / ",e.jsx("code",{className:"rounded bg-muted px-1",children:"products:delete"})," — gerenciar produtos"]}),e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"products:publish"})," — publicar/despublicar"]}),e.jsxs("li",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"delivery-recipes:read"})," / ",e.jsx("code",{className:"rounded bg-muted px-1",children:"delivery-recipes:write"})," — receita de entrega do produto"]})]})]}),e.jsx(n,{id:"endpoints",icon:t,title:"Endpoints",children:e.jsxs("div",{className:"space-y-2",children:[e.jsx(r,{method:"GET",path:"/api/v1/app/queued_commands",scope:"deliveries:read"}),e.jsx(r,{method:"POST",path:"/api/v1/app/queued_commands/claim",scope:"deliveries:claim"}),e.jsx(r,{method:"GET",path:"/api/v1/app/user_queue/{user-id}",scope:"users:queue"}),e.jsx(r,{method:"GET",path:"/api/v1/app/user_schedules/{user-id}",scope:"users:schedules"}),e.jsx(r,{method:"PATCH",path:"/api/v1/app/command/{command-id}",scope:"deliveries:update"}),e.jsx(r,{method:"POST",path:"/api/v1/app/heartbeat",scope:"server:heartbeat"}),e.jsx(r,{method:"GET",path:"/api/v1/app/me",scope:"—"}),e.jsx(r,{method:"GET",path:"/api/v1/categories",scope:"categories:read"}),e.jsx(r,{method:"POST",path:"/api/v1/categories",scope:"categories:create"}),e.jsx(r,{method:"POST",path:"/api/v1/categories/upsert",scope:"categories:create"}),e.jsx(r,{method:"GET",path:"/api/v1/categories/{id}",scope:"categories:read"}),e.jsx(r,{method:"PATCH",path:"/api/v1/categories/{id}",scope:"categories:update"}),e.jsx(r,{method:"DELETE",path:"/api/v1/categories/{id}",scope:"categories:delete"}),e.jsx(r,{method:"GET",path:"/api/v1/products",scope:"products:read"}),e.jsx(r,{method:"POST",path:"/api/v1/products",scope:"products:create"}),e.jsx(r,{method:"POST",path:"/api/v1/products/upsert",scope:"products:create"}),e.jsx(r,{method:"GET",path:"/api/v1/products/{id}",scope:"products:read"}),e.jsx(r,{method:"PATCH",path:"/api/v1/products/{id}",scope:"products:update"}),e.jsx(r,{method:"DELETE",path:"/api/v1/products/{id}",scope:"products:delete"}),e.jsx(r,{method:"POST",path:"/api/v1/products/{id}/publish",scope:"products:publish"}),e.jsx(r,{method:"POST",path:"/api/v1/products/{id}/unpublish",scope:"products:publish"}),e.jsx(r,{method:"GET",path:"/api/v1/products/{id}/delivery-recipe",scope:"delivery-recipes:read"}),e.jsx(r,{method:"PUT",path:"/api/v1/products/{id}/delivery-recipe",scope:"delivery-recipes:write"}),e.jsx(r,{method:"GET",path:"/api/v1/sync/changes?cursor=",scope:"products:read"}),e.jsx(r,{method:"POST",path:"/api/v1/files/upload-url",scope:"products:create (ou update)"}),e.jsx(r,{method:"POST",path:"/api/v1/files/finalize",scope:"products:create (ou update)"})]})}),e.jsxs(n,{id:"fila",icon:c,title:"Fila: GET /queued_commands",children:[e.jsxs("p",{children:["Retorna apenas entregas ",e.jsx("strong",{children:"PENDING"}),", com ",e.jsx("code",{className:"rounded bg-muted px-1",children:"execute_at"})," no passado e pertencentes ao servidor da chave (ou ",e.jsx("code",{className:"rounded bg-muted px-1",children:"GLOBAL"}),"). Nenhum dado pessoal (CPF, endereço, pagamento) é enviado. Com"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"parts"}),", a fila devolve",e.jsx("strong",{children:"uma linha por shulker"}),", já com"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"unit_index"})," e os campos de parte."]}),e.jsxs("p",{children:["Filtros opcionais: ",e.jsx("code",{className:"rounded bg-muted px-1",children:"?addon_id=apollo-store"})," e ",e.jsx("code",{className:"rounded bg-muted px-1",children:"?limit=50"})," (até 200)."]}),e.jsx(a,{title:"Exemplo de resposta (2ª shulker de um kit)",children:`[
  {
    "id": "del_m3f8a1b2c9d4",
    "server_id": "survival-01",
    "addon_id": "apollo-store",
    "action": "GIVE_KIT",
    "action_id": "give-kit",
    "step_index": 1,
    "delivery_group_id": "grp_7c1e...",
    "mode": "LOCAL_REFERENCE",
    "reference_id": "kit:kit_god",
    "reference_revision": 1,
    "unit_index": 0,
    "part_index": 1,
    "part_total": 3,
    "part_id": "armas",
    "part_label": "Armas 2/3",
    "command": null,
    "payload": {
      "kit_part": {
        "index": 1,
        "total": 3,
        "id": "armas",
        "label": "Armas 2/3",
        "contents": [{ "type_id": "minecraft:netherite_sword", "name": "Espada", "amount": 1 }]
      }
    },
    "offline_execute": false,
    "execute_at": "2026-11-25T18:00:00.000Z",
    "status": "PENDING",
    "attempts": 0,
    "max_attempts": 5,
    "error_code": null,
    "retryable": null,
    "next_attempt_at": null,
    "requires_manual_intervention": false,
    "resent": null,
    "console_log": "[apollocraft] pedido #GXFZV8NH | GIVE_KIT KIT GOD -> AdrianoMaester | survival-01/apollo-store | shulker 2/3 (Armas) | entrega del_m3f8a1b2c9d4 | tentativa 0/5",
    "order": {
      "id": "#GXFZV8NH",
      "client_identifier": "AdrianoMaester",
      "variables": [
        { "name": "nickname", "value": "AdrianoMaester" },
        { "name": "quantidade", "value": "2" },
        { "name": "parte", "value": "2/3" },
        { "name": "parte_id", "value": "armas" },
        { "name": "parte_nome", "value": "Armas 2/3" },
        { "name": "pedido", "value": "#GXFZV8NH" }
      ]
    }
  }
]`}),e.jsxs("p",{children:["Sem ",e.jsx("code",{className:"rounded bg-muted px-1",children:"parts"}),", os campos de parte vêm"," ",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"null"})," e a semântica é a antiga (uma entrega por unidade)."]})]}),e.jsxs(n,{id:"claim",icon:x,title:"Claim seguro: POST /queued_commands/claim",children:[e.jsxs("p",{children:["Para evitar que dois processos entreguem a mesma compra, use o claim. O backend reserva atomicamente as entregas (status ",e.jsx("strong",{children:"PROCESSING"}),") por um período (lease). Se o addon cair sem confirmar, o lease expira e a entrega volta para ",e.jsx("strong",{children:"PENDING"}),"."]}),e.jsx(a,{title:"Requisição",children:`POST /api/v1/app/queued_commands/claim
Authorization: Bearer sk_live_...
Content-Type: application/json

{ "limit": 20, "addon_id": "apollo-store" }`}),e.jsx(a,{title:"Resposta completa (shulker 2/3 do KIT GOD)",children:`{
  "count": 1,
  "data": [
    {
      "id": "del_m3f8a1b2c9d4",
      "server_id": "survival-01",
      "addon_id": "apollo-store",
      "action": "GIVE_KIT",
      "action_id": "give-kit",
      "step_index": 1,
      "delivery_group_id": "grp_7c1e...",
      "mode": "LOCAL_REFERENCE",
      "reference_id": "kit:kit_god",
      "reference_revision": 1,
      "unit_index": 0,
      "part_index": 1,
      "part_total": 3,
      "part_id": "armas",
      "part_label": "Armas 2/3",
      "payload": {
        "kit_part": { "index": 1, "total": 3, "id": "armas", "label": "Armas 2/3", "contents": [] }
      },
      "status": "PROCESSING",
      "attempts": 1,
      "max_attempts": 5,
      "claim_token": "clm_9f2c...",
      "claimed_at": "2026-11-25T18:00:05.000Z",
      "claimed_by": "api_key_id",
      "claim_expires_at": "2026-11-25T18:05:05.000Z",
      "resent": null,
      "console_log": "[apollocraft] pedido #GXFZV8NH | GIVE_KIT KIT GOD -> AdrianoMaester | survival-01/apollo-store | shulker 2/3 (Armas) | entrega del_m3f8a1b2c9d4 | tentativa 1/5",
      "order": {
        "id": "#GXFZV8NH",
        "client_identifier": "AdrianoMaester",
        "variables": [
          { "name": "nickname", "value": "AdrianoMaester" },
          { "name": "quantidade", "value": "2" },
          { "name": "parte", "value": "2/3" },
          { "name": "parte_id", "value": "armas" },
          { "name": "parte_nome", "value": "Armas 2/3" },
          { "name": "pedido", "value": "#GXFZV8NH" }
        ]
      }
    }
  ]
}`}),e.jsxs("p",{children:[e.jsx("strong",{children:"Entregue apenas esta parte."})," Um comando com",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"part_total > 1"})," representa UMA shulker, não o kit inteiro. A próxima shulker vem em outro comando/claim, com outro",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"claim_token"}),"."]}),e.jsxs("p",{children:[e.jsx("strong",{children:"O claim é atômico."})," Uma entrega PENDING passa para PROCESSING uma única vez, mesmo com dois workers chamando ao mesmo tempo (transação do banco). Guarde o",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"claim_token"})," e envie-o ao confirmar. Se o lease expirar sem confirmação, a entrega volta para PENDING automaticamente."]}),e.jsxs("p",{children:[e.jsx("strong",{children:"Reenvio pelo painel:"})," quando o operador usa “Reenviar (dar de novo)”, a entrega volta para a fila com as tentativas zeradas e o próximo claim traz o bloco",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"resent"})," (quantas vezes, quem e quando) junto com",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"console_log"})," — uma linha pronta para imprimir no console do servidor (",e.jsx("code",{className:"rounded bg-muted px-1",children:"console.log(console_log)"})," ou"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"tellraw"}),"), provando no console que a entrega foi enviada de novo e por quem. O histórico completo (criação, cada reenvio, cada claim, respostas e falhas) fica no painel em Pedidos → entrega → “Ver log completo”."]})]}),e.jsxs(n,{id:"jogador",icon:j,title:"Fila por jogador e agendamentos",children:[e.jsx("p",{children:"Quando o jogador entra no servidor, consulte a fila dele e entregue imediatamente:"}),e.jsx(a,{children:`GET /api/v1/app/user_queue/Steve123      # entregas prontas para agora
GET /api/v1/app/user_schedules/Steve123  # entregas futuras (ex.: REMOVE_RANK em 30 dias)`}),e.jsxs("p",{children:["O ",e.jsx("code",{className:"rounded bg-muted px-1",children:"user-id"})," pode ser nickname, XUID, gamertag ou o",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"client_identifier"})," usado na compra. O addon pode responder ",e.jsx("code",{className:"rounded bg-muted px-1",children:"PENDING"})," com",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:'error_code: "PLAYER_OFFLINE"'})," quando o jogador estiver offline e",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"offline_execute"})," for false."]})]}),e.jsxs(n,{id:"confirmar",icon:N,title:"Confirmar entrega: PATCH /command/{id}",children:[e.jsxs("p",{children:["Status aceitos: ",e.jsx("strong",{children:"DONE"}),", ",e.jsx("strong",{children:"FAILED"}),", ",e.jsx("strong",{children:"PENDING"}),", ",e.jsx("strong",{children:"CANCELED"}),"."]}),e.jsxs("p",{children:["Quando a entrega foi obtida por ",e.jsx("strong",{children:"claim"}),", envie o",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"claim_token"}),". Sem ele (ou com token antigo/expirado) a confirmação é recusada com ",e.jsx("code",{className:"rounded bg-muted px-1",children:"CLAIM_INVALID"})," /"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"CLAIM_EXPIRED"}),"."]}),e.jsx(a,{title:"Sucesso",children:`PATCH /api/v1/app/command/del_m3f8a1b2c9d4
Authorization: Bearer sk_live_...
Content-Type: application/json

{ "status": "DONE", "claim_token": "clm_9f2c...", "response": "10000 moedas adicionadas" }`}),e.jsx(a,{title:"Falha temporária (FAILED + retry com backoff)",children:`{
  "status": "FAILED",
  "error_code": "TEMPORARY_STORAGE_ERROR",
  "retryable": true,
  "response": "Chunk não carregou"
}
// backoff: 60s → 5min → 15min → 1h → 2h (máx. 5 tentativas)`}),e.jsx(a,{title:"Falha definitiva (não repete; exige ação manual)",children:`{
  "status": "FAILED",
  "error_code": "REFERENCE_NOT_FOUND",
  "retryable": false,
  "response": "O kit vip_diamante não existe mais neste addon"
}`}),e.jsx(a,{title:"Jogador offline (não consome tentativa · volta em 2 min)",children:'{ "status": "PENDING", "claim_token": "clm_9f2c...", "error_code": "PLAYER_OFFLINE" }'}),e.jsx(a,{title:"Inventário cheio (não consome tentativa · volta em 60s)",children:'{ "status": "PENDING", "claim_token": "clm_9f2c...", "error_code": "INVENTORY_FULL" }'}),e.jsx(a,{title:"Cancelamento",children:'{ "status": "CANCELED", "claim_token": "clm_9f2c...", "reason": "Pedido reembolsado" }'}),e.jsxs("p",{children:["Depois de ",e.jsx("strong",{children:"DONE"})," a entrega não volta a aparecer em ",e.jsx("code",{className:"rounded bg-muted px-1",children:"queued_commands"}),". Cada ",e.jsx("strong",{children:"shulker"})," tem seu próprio comando e token: se a 3ª shulker falhar, as anteriores NÃO são executadas de novo. Confirmar ",e.jsx("strong",{children:"DONE"})," duas vezes é idempotente — não duplica a entrega."]}),e.jsxs("p",{children:[e.jsx("strong",{children:"Regra do pedido:"})," ele só é marcado como ",e.jsx("code",{className:"rounded bg-muted px-1",children:"delivered"})," ","quando todos os comandos de todas as unidades × shulkers estiverem ",e.jsx("strong",{children:"DONE"}),". Enquanto uma parte estiver pendente, o pedido continua ",e.jsx("code",{className:"rounded bg-muted px-1",children:"pending"}),"."]})]}),e.jsxs(n,{id:"kits",icon:k,title:"Kits com várias shulkers (parts)",children:[e.jsxs("p",{children:["Um kit fisicamente distribuído em shulkers declara ",e.jsx("code",{className:"rounded bg-muted px-1",children:"parts"})," ","— uma entrada por shulker. O site cria ",e.jsx("strong",{children:"um comando por unidade × shulker"})," e cada comando carrega os campos abaixo. ",e.jsx("code",{className:"rounded bg-muted px-1",children:"parts"})," é opcional: sem ele a ação continua sendo uma entrega única."]}),e.jsxs("div",{className:"grid grid-cols-1 gap-2 text-xs sm:grid-cols-2",children:[e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"part_index"})," · índice da shulker (0 = primeira)"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"part_total"})," · total de shulkers da ação"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"part_id"})," · id estável da parte"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"part_label"})," · nome exibido"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"unit_index"})," · unidade comprada (0 = primeira)"]}),e.jsxs("span",{className:"rounded bg-muted/40 px-2 py-1",children:[e.jsx("code",{children:"step_index"})," · com várias partes, é o índice da shulker"]}),e.jsx("span",{className:"rounded border px-2 py-1",children:e.jsx("code",{children:"payload.kit_part.index/total/id/label"})}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"payload.kit_part.contents"})," · prévia da parte"]})]}),e.jsxs("p",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"payload.kit_part"})," repete os campos de propósito: addons que só leem o payload não precisam mudar o parser. O addon deve entregar"," ",e.jsxs("strong",{children:["somente a shulker de ",e.jsx("code",{className:"rounded bg-muted px-1",children:"part_index"})]})," — nunca o kit inteiro quando"," ",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"part_total > 1"}),"."]}),e.jsx("p",{className:"font-semibold text-foreground",children:"Exemplo completo — KIT GOD (3 shulkers)"}),e.jsx(a,{title:"POST /api/v1/products/upsert",children:`{
  "external_id": "apollo:kit:kit_god",
  "name": "KIT GOD",
  "price": 24.99,
  "category_id": "apollo:kits",
  "server_id": "survival-01",
  "addon_id": "apollo-store",
  "delivery_recipe": {
    "version": 1,
    "offline_execute": false,
    "actions": [
      {
        "id": "give-kit",
        "type": "GIVE_KIT",
        "mode": "LOCAL_REFERENCE",
        "reference_id": "kit:kit_god",
        "reference_revision": 1,
        "server_id": "survival-01",
        "addon_id": "apollo-store",
        "offline_execute": false,
        "parts": [
          { "id": "armaduras", "label": "Armaduras 1/3" },
          { "id": "armas", "label": "Armas 2/3" },
          { "id": "blocos", "label": "Blocos 3/3" }
        ]
      }
    ]
  }
}`}),e.jsx("p",{className:"font-semibold text-foreground",children:"Exemplo completo — KIT GUERREIRO (3 shulkers)"}),e.jsx(a,{title:"POST /api/v1/products/upsert",children:`{
  "external_id": "apollo:kit:kit_guerreiro",
  "name": "KIT GUERREIRO",
  "price": 24.99,
  "category_id": "apollo:kits",
  "server_id": "survival-01",
  "addon_id": "apollo-store",
  "delivery_recipe": {
    "version": 1,
    "offline_execute": false,
    "actions": [
      {
        "id": "give-kit",
        "type": "GIVE_KIT",
        "mode": "LOCAL_REFERENCE",
        "reference_id": "kit:kit_guerreiro",
        "reference_revision": 1,
        "server_id": "survival-01",
        "addon_id": "apollo-store",
        "offline_execute": false,
        "parts": [
          { "id": "armaduras", "label": "Armaduras 1/3" },
          { "id": "armas", "label": "Armas 2/3" },
          { "id": "blocos", "label": "Blocos 3/3" }
        ]
      }
    ]
  }
}`}),e.jsxs("p",{children:[e.jsx("strong",{children:"Múltiplas unidades:"})," 2× KIT GUERREIRO gera 6 comandos — chaves"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"<orderId>:0:0"}),","," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"…:p2"}),","," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"…:p3"}),","," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"…:u2"}),","," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"…:u2:p2"}),","," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"…:u2:p3"}),". O pedido só fecha quando as 6 shulkers estiverem ",e.jsx("strong",{children:"DONE"}),"."]}),e.jsxs("p",{children:[e.jsx("strong",{children:"Quantidade:"})," com ",e.jsx("code",{className:"rounded bg-muted px-1",children:"parts"}),","," ",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"MULTIPLY"})," gera 1 comando por shulker (payload já multiplicado); ",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"REPEAT"})," e o padrão geram 1 por unidade × shulker; ",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"IGNORE"})," gera 1 por shulker, sem multiplicar pela quantidade."]}),e.jsx("p",{className:"font-semibold text-foreground",children:"Ler e atualizar a receita do produto"}),e.jsx(a,{title:"GET /api/v1/products/{id}/delivery-recipe",children:`{
  "product_id": "j57abc123",
  "delivery_recipe": {
    "version": 1,
    "offline_execute": false,
    "actions": [
      {
        "id": "give-kit",
        "type": "GIVE_KIT",
        "mode": "LOCAL_REFERENCE",
        "reference_id": "kit:kit_god",
        "reference_revision": 1,
        "parts": [
          { "id": "armaduras", "label": "Armaduras 1/3" },
          { "id": "armas", "label": "Armas 2/3" },
          { "id": "blocos", "label": "Blocos 3/3" }
        ]
      }
    ]
  }
}`}),e.jsx(a,{title:"PUT /api/v1/products/{id}/delivery-recipe",children:`{
  "delivery_recipe": {
    "version": 1,
    "expected_revision": 2,
    "actions": [
      {
        "id": "give-kit",
        "type": "GIVE_KIT",
        "mode": "LOCAL_REFERENCE",
        "reference_id": "kit:kit_guerreiro",
        "reference_revision": 1,
        "parts": [
          { "id": "armaduras", "label": "Armaduras 1/3" },
          { "id": "armas", "label": "Armas 2/3" },
          { "id": "blocos", "label": "Blocos 3/3" }
        ]
      }
    ]
  }
}
→ 200 { "product_id": "...", "revision": 3, "delivery_recipe": { ... } }
→ 409 { "errors": [{ "code": "SYNC_CONFLICT" }], "current_revision": 4 }`}),e.jsxs("p",{children:["O mesmo conteúdo pode ir em ",e.jsx("code",{className:"rounded bg-muted px-1",children:"delivery_recipe"})," no",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"POST /products/upsert"})," ou no",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"PATCH /products/{id}"}),". Produtos publicados pelo addon usam ",e.jsx("code",{className:"rounded bg-muted px-1",children:"expected_revision"})," para evitar sobrescrita silenciosa."]})]}),e.jsxs(n,{id:"duplicadas",icon:P,title:"Duplicidade, offline, inventário cheio e rede",children:[e.jsx("p",{children:"O sistema foi desenhado para que uma falha de rede ou um reinício do addon nunca virem duas entregas da mesma shulker:"}),e.jsxs("ul",{className:"list-disc space-y-1 pl-5",children:[e.jsxs("li",{children:[e.jsx("strong",{children:"Idempotência por parte:"})," unidade × ação × shulker tem chave única; recriar não duplica."]}),e.jsxs("li",{children:[e.jsx("strong",{children:"Claim atômico:"})," dois workers não reservam o mesmo comando."]}),e.jsxs("li",{children:[e.jsx("strong",{children:"Lease de 5 min:"})," se o addon cair, o comando volta para PENDING após expirar."]}),e.jsxs("li",{children:[e.jsx("strong",{children:"DONE é final:"})," não retorna à fila; confirmação repetida é idempotente."]}),e.jsxs("li",{children:[e.jsx("strong",{children:"Confirmação por shulker:"})," confirmar a parte 2 não conclui as partes 3+ nem outras unidades."]}),e.jsxs("li",{children:[e.jsx("strong",{children:"Reenvio só pelo painel:"})," cria nova tentativa, com autor, data e auditoria."]})]}),e.jsx("div",{className:"overflow-x-auto",children:e.jsxs("table",{className:"w-full min-w-[620px] border-collapse text-xs",children:[e.jsx("thead",{children:e.jsxs("tr",{className:"border-b text-left text-foreground",children:[e.jsx("th",{className:"py-1.5 pr-3",children:"Situação"}),e.jsx("th",{className:"py-1.5 pr-3",children:"Addon envia"}),e.jsx("th",{className:"py-1.5",children:"Site faz"})]})}),e.jsxs("tbody",{className:"[&_td]:border-b [&_td]:py-1.5 [&_td]:pr-3",children:[e.jsxs("tr",{children:[e.jsxs("td",{children:["Jogador offline e ",e.jsx("code",{children:"offline_execute=false"})]}),e.jsxs("td",{children:[e.jsx("code",{children:"PENDING"})," + ",e.jsx("code",{children:"PLAYER_OFFLINE"})]}),e.jsx("td",{children:"volta em 2 min, sem consumir tentativa"})]}),e.jsxs("tr",{children:[e.jsx("td",{children:"Inventário cheio"}),e.jsxs("td",{children:[e.jsx("code",{children:"PENDING"})," + ",e.jsx("code",{children:"INVENTORY_FULL"})]}),e.jsx("td",{children:"volta em 60 s, sem consumir tentativa"})]}),e.jsxs("tr",{children:[e.jsx("td",{children:"Timeout ao confirmar"}),e.jsxs("td",{children:["repete o PATCH com o mesmo ",e.jsx("code",{children:"claim_token"})]}),e.jsxs("td",{children:[e.jsx("code",{children:"DONE"})," repetido é idempotente"]})]}),e.jsxs("tr",{children:[e.jsx("td",{children:"Timeout no claim"}),e.jsx("td",{children:"repete o claim"}),e.jsx("td",{children:"lease impede entrega simultânea"})]}),e.jsxs("tr",{children:[e.jsx("td",{children:"Addon reiniciou no meio"}),e.jsx("td",{children:"reclama após o lease"}),e.jsxs("td",{children:["comando volta a ",e.jsx("code",{children:"PENDING"})]})]}),e.jsxs("tr",{children:[e.jsx("td",{children:"Chunk/mundo indisponível"}),e.jsxs("td",{children:[e.jsx("code",{children:"FAILED"})," + ",e.jsx("code",{children:"TEMPORARY_STORAGE_ERROR"})," + ",e.jsx("code",{children:"retryable:true"})]}),e.jsx("td",{children:"backoff 60s → 5min → 15min → 1h → 2h"})]}),e.jsxs("tr",{children:[e.jsx("td",{children:"Kit/revisão inexistente"}),e.jsxs("td",{children:[e.jsx("code",{children:"FAILED"})," + código próprio + ",e.jsx("code",{children:"retryable:false"})]}),e.jsx("td",{children:"falha definitiva, sinalizada no painel"})]}),e.jsxs("tr",{children:[e.jsx("td",{children:"Rate limit"}),e.jsxs("td",{children:["respeita ",e.jsx("code",{children:"Retry-After"})]}),e.jsxs("td",{children:["headers ",e.jsx("code",{children:"X-RateLimit-*"})]})]})]})]})}),e.jsxs("p",{children:[e.jsx("strong",{children:"Nunca confirme DONE antes de executar o give/spawn."})," Para inventário cheio não use"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"FAILED"}),": isso encerraria a entrega como falha definitiva. Use ",e.jsx("code",{className:"rounded bg-muted px-1",children:"PENDING"})," + ",e.jsx("code",{className:"rounded bg-muted px-1",children:"INVENTORY_FULL"}),"."]})]}),e.jsxs(n,{id:"compat",icon:T,title:"Pedidos antigos, auditoria e recuperação",children:[e.jsxs("p",{children:[e.jsx("strong",{children:"Compatibilidade:"})," receitas antigas (sem ",e.jsx("code",{className:"rounded bg-muted px-1",children:"parts"}),") continuam válidas e geram 1 comando por unidade. Compras antigas usam o snapshot da receita da época; alterar o produto agora não muda pedidos já pagos. Pedidos de item único (sem"," ",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"GIVE_KIT"}),") fecham normalmente quando todos os comandos ficam ",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"DONE"}),"."]}),e.jsxs("p",{children:[e.jsx("strong",{children:"Kits antigos sem composição:"})," o site não sabe quantas shulkers faltam, então NÃO fecha o pedido automaticamente. Esses pedidos aparecem em"," ",e.jsx("strong",{children:"Entregas automáticas → Auditoria de entregas"})," com o selo"," ",e.jsx("em",{children:"kit sem composição de shulkers"}),". Na auditoria de novembro/2026 eram ",e.jsx("strong",{children:"34 pedidos"}),", incluindo ",e.jsx("code",{className:"rounded bg-muted px-1",children:"#GXFZV8NH"})," (2× KIT GUERREIRO) e"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"#97NP4ZFD"})," (1× KIT GOD)."]}),e.jsxs("p",{className:"rounded-lg border border-red-500/30 bg-red-500/5 p-3 text-red-200/90",children:[e.jsx("strong",{children:"Não reenvie esses pedidos agora."})," Com o addon 2.1.8, reenviar pode entregar de novo o conteúdo que o jogador já recebeu e continuar sem as shulkers restantes. A recuperação só é segura depois que o addon entrega por ",e.jsx("code",{className:"rounded bg-muted px-1",children:"part_index"})," ","e é validado em teste."]}),e.jsx("p",{className:"font-semibold text-foreground",children:"Procedimento seguro"}),e.jsxs("ol",{className:"list-decimal space-y-1 pl-5",children:[e.jsx("li",{children:"Atualize o addon (seção seguinte) e valide em ambiente de teste."}),e.jsxs("li",{children:["Publique KIT GOD e KIT GUERREIRO com 3 ",e.jsx("code",{className:"rounded bg-muted px-1",children:"parts"})," cada (seção Kits)."]}),e.jsx("li",{children:"Faça um pedido de teste: 2× kit de 3 shulkers → 6 comandos, 6 confirmações, pedido só fecha na última."}),e.jsxs("li",{children:["No painel, abra cada pedido pendente e use ",e.jsx("strong",{children:"“Entregar shulkers faltantes”"}),"."]}),e.jsxs("li",{children:["A operação cria somente as partes ausentes, com a mesma chave idempotente; nunca recria parte ",e.jsx("code",{className:"rounded bg-muted px-1",children:"DONE"}),"."]}),e.jsx("li",{children:"Confira a entrega em jogo; o pedido fecha automaticamente ao confirmar todas as partes."})]}),e.jsxs("p",{children:["Para ",e.jsx("code",{className:"rounded bg-muted px-1",children:"#GXFZV8NH"})," serão 4 comandos (partes 2 e 3 de cada uma das 2 unidades) e para ",e.jsx("code",{className:"rounded bg-muted px-1",children:"#97NP4ZFD"})," serão 2 comandos (partes 2 e 3) — total ",e.jsx("strong",{children:"6 comandos"}),", sem tocar nas shulkers já recebidas. Se a entrega for feita em jogo pela equipe, use a ",e.jsx("strong",{children:"entrega manual"})," com observação; não reenvie a fila."]})]}),e.jsxs(n,{id:"addon218",icon:b,title:"Alterações necessárias no addon v2.1.8",children:[e.jsxs("p",{children:["O addon atual entrega uma shulker por comando. Para compatibilidade total com a API atualizada, aplique os itens abaixo e suba a versão para ",e.jsx("strong",{children:"2.2.0"}),":"]}),e.jsxs("ol",{className:"list-decimal space-y-1 pl-5",children:[e.jsxs("li",{children:[e.jsx("strong",{children:"Publicar a composição:"})," envie ",e.jsx("code",{className:"rounded bg-muted px-1",children:"parts"})," no",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"POST/PATCH /products"})," (GOD e GUERREIRO: 3 partes)."]}),e.jsxs("li",{children:[e.jsx("strong",{children:"Ler os campos do claim:"})," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"unit_index"}),",",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"part_index"}),",",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"part_total"}),",",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"part_id"}),",",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"part_label"})," e",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"payload.kit_part"}),"."]}),e.jsxs("li",{children:[e.jsx("strong",{children:"Entregar só a parte:"})," selecione a shulker por ",e.jsx("code",{className:"rounded bg-muted px-1",children:"part_index"}),"; nunca dê o kit inteiro em um comando com ",e.jsx("code",{className:"rounded bg-muted px-1",children:"part_total > 1"}),"."]}),e.jsxs("li",{children:[e.jsx("strong",{children:"Confirmar cada comando:"})," use o ",e.jsx("code",{className:"rounded bg-muted px-1",children:"claim_token"})," daquele comando; não reuse token de outra shulker."]}),e.jsxs("li",{children:[e.jsx("strong",{children:"Inventário cheio:"})," devolva ",e.jsx("code",{className:"rounded bg-muted px-1",children:"PENDING"})," +",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"INVENTORY_FULL"}),"."]}),e.jsxs("li",{children:[e.jsx("strong",{children:"Offline:"})," devolva ",e.jsx("code",{className:"rounded bg-muted px-1",children:"PENDING"})," +",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"PLAYER_OFFLINE"})," quando",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"offline_execute=false"}),"."]}),e.jsxs("li",{children:[e.jsx("strong",{children:"Falha de rede:"})," repita a requisição com o mesmo token; não marque FAILED por timeout local."]}),e.jsxs("li",{children:[e.jsx("strong",{children:"Idempotência local:"})," persista IDs executados em Dynamic Properties."]}),e.jsxs("li",{children:[e.jsx("strong",{children:"Heartbeat:"})," anuncie ",e.jsx("code",{className:"rounded bg-muted px-1",children:'capabilities: { "local_reference": true, "claim": true, "kit_parts": true }'}),"e ",e.jsx("code",{className:"rounded bg-muted px-1",children:'addon_version: "2.2.0"'}),"."]})]}),e.jsx(a,{title:"Handler com partes (server-net)",children:`async function giveKitPart(d, kit) {
  const total = d.part_total ?? 1;
  const index = d.part_index ?? 0;
  // Cada parte é UMA shulker local. Sem parts (total 1), entrega o kit inteiro.
  const shulkers = total > 1 ? [kit.shulkers[index]] : kit.shulkers;
  for (const shulker of shulkers) {
    const ok = giveShulker(d.order.client_identifier, shulker);
    if (!ok) throw new InventoryFullError("INVENTORY_FULL");
  }
}

// no loop do tick:
try {
  await handler(d);
  await done(d.id, d.claim_token, "Shulker " + ((d.part_index ?? 0) + 1) + "/" + (d.part_total ?? 1) + " entregue");
} catch (e) {
  if (e.code === "INVENTORY_FULL") await pending(d.id, d.claim_token, "INVENTORY_FULL");
  else if (e.code === "PLAYER_OFFLINE") await pending(d.id, d.claim_token, "PLAYER_OFFLINE");
  else await failed(d.id, d.claim_token, "TEMPORARY_STORAGE_ERROR", true, String(e));
}`}),e.jsxs("p",{children:[e.jsx("strong",{children:"Teste obrigatório antes de recuperar pedidos reais:"})," 2× kit de 3 shulkers → 6 comandos; confirmar 5 → pedido ",e.jsx("code",{className:"rounded bg-muted px-1",children:"pending"}),"; confirmar a 6ª → ",e.jsx("code",{className:"rounded bg-muted px-1",children:"delivered"}),"; repetir a confirmação → idempotente; inventário cheio → volta em 60s sem consumir tentativa."]})]}),e.jsxs(n,{id:"heartbeat",icon:O,title:"Heartbeat",children:[e.jsx(a,{title:"Requisição",children:`POST /api/v1/app/heartbeat
Authorization: Bearer sk_live_...

{
  "server_id": "survival-01",
  "addon_version": "2.2.0",
  "minecraft_version": "1.21.0",
  "api_client_version": "1.0.0",
  "capabilities": { "local_reference": true, "claim": true, "kit_parts": true }
}`}),e.jsxs("p",{children:[e.jsx("code",{className:"rounded bg-muted px-1",children:"kit_parts: true"})," indica que o addon respeita"," ",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"part_index"})," e confirma cada shulker individualmente. Versões antigas continuam aparecendo no painel, mas não devem receber pedidos com ",e.jsx("code",{className:"rounded bg-muted px-1",children:"parts"})," até serem atualizadas."]}),e.jsx("p",{children:"O painel mostra o servidor como 🟢 Online enquanto o heartbeat chega, além da versão do addon, versão do Minecraft e o último erro de integração reportado."})]}),e.jsxs(n,{id:"erros",icon:h,title:"Status e códigos de erro",children:[e.jsx("p",{children:"Todos os erros seguem o mesmo formato. Nunca devolvemos stack trace, caminho de arquivo, SQL ou segredo."}),e.jsx(a,{children:`{
  "errors": [
    { "message": "Limite de requisições excedido.", "code": "RATE_LIMIT_REACHED" }
  ]
}`}),e.jsxs("div",{className:"grid grid-cols-1 gap-2 text-xs sm:grid-cols-2",children:[e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"PLAYER_OFFLINE"})," · jogador fora (volta em 2 min)"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"INVENTORY_FULL"})," · inventário cheio (volta em 60 s)"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"HANDLER_NOT_FOUND"})," · addon não conhece a ação"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"REFERENCE_NOT_FOUND"})," · kit/item local removido"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"REFERENCE_REVISION_NOT_FOUND"})," · revisão do kit mudou"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"INVALID_PAYLOAD"})," · dados inválidos"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"TEMPORARY_STORAGE_ERROR"})," · falha temporária"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"CLAIM_EXPIRED"})," · lease expirou"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"CLAIM_INVALID"})," · token inválido/antigo"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"MAX_ATTEMPTS_REACHED"})," · tentativas esgotadas"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"SYNC_CONFLICT"})," · revisão desatualizada"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"IDEMPOTENCY_KEY_REUSED"})," · key reusada com corpo diferente"]}),e.jsxs("span",{className:"rounded border px-2 py-1",children:[e.jsx("code",{children:"FORBIDDEN_OBJECT"})," · recurso de outro servidor/addon"]})]})]}),e.jsxs(n,{id:"limites",icon:h,title:"Rate limit e payloads",children:[e.jsxs("ul",{className:"list-disc space-y-1 pl-5",children:[e.jsxs("li",{children:["GET: ",e.jsx("strong",{children:"120 req/min"})," · POST/PATCH/DELETE: ",e.jsx("strong",{children:"30 req/min"})," (por chave)."]}),e.jsxs("li",{children:["Headers: ",e.jsx("code",{className:"rounded bg-muted px-1",children:"X-RateLimit-Limit"}),", ",e.jsx("code",{className:"rounded bg-muted px-1",children:"X-RateLimit-Remaining"}),", ",e.jsx("code",{className:"rounded bg-muted px-1",children:"Retry-After"})," (no 429)."]}),e.jsxs("li",{children:["O SDK respeita ",e.jsx("code",{className:"rounded bg-muted px-1",children:"Retry-After"}),"; caso contrário faz backoff exponencial com jitter."]}),e.jsxs("li",{children:["Limites de payload: até ",e.jsx("strong",{children:"25"})," ações por receita, ",e.jsx("strong",{children:"12"})," shulkers por ação (",e.jsx("code",{className:"rounded bg-muted px-1",children:"parts"}),"), ",e.jsx("strong",{children:"64"})," itens em ",e.jsx("code",{className:"rounded bg-muted px-1",children:"contents_preview"}),", ≤ 20 000 caracteres por ",e.jsx("code",{className:"rounded bg-muted px-1",children:"payload"}),", nome ≤ 120, descrição ≤ 5000, ",e.jsx("code",{className:"rounded bg-muted px-1",children:"external_id"}),"/",e.jsx("code",{className:"rounded bg-muted px-1",children:"reference_id"})," ≤ 160."]}),e.jsxs("li",{children:["Fila: até ",e.jsx("strong",{children:"200"})," comandos por chamada (padrão 50) · claim: até ",e.jsx("strong",{children:"100"})," (padrão 20) · lease de ",e.jsx("strong",{children:"5 min"}),"."]})]}),e.jsxs("div",{className:"grid grid-cols-2 gap-2 text-xs sm:grid-cols-4",children:[e.jsx("span",{className:"rounded border px-2 py-1",children:"400 · requisição inválida"}),e.jsx("span",{className:"rounded border px-2 py-1",children:"401 · chave ausente/inválida"}),e.jsx("span",{className:"rounded border px-2 py-1",children:"403 · sem permissão"}),e.jsx("span",{className:"rounded border px-2 py-1",children:"404 · não encontrada"}),e.jsx("span",{className:"rounded border px-2 py-1",children:"409 · conflito/idempotência"}),e.jsx("span",{className:"rounded border px-2 py-1",children:"422 · dados inválidos"}),e.jsx("span",{className:"rounded border px-2 py-1",children:"429 · rate limit"}),e.jsx("span",{className:"rounded border px-2 py-1",children:"500 · erro interno"})]})]}),e.jsxs(n,{id:"exemplo",icon:t,title:"Exemplo de addon (TypeScript) com registerHandler",children:[e.jsxs("p",{children:["Registre um handler para cada tipo de ",e.jsx("code",{className:"rounded bg-muted px-1",children:"action"})," que seu addon sabe executar. Ação desconhecida nunca é executada: devolva ",e.jsx("code",{className:"rounded bg-muted px-1",children:"HANDLER_NOT_FOUND"}),"."]}),e.jsx(a,{title:"addon.ts",children:`type Delivery = {
  id: string;
  action: string;
  action_id: string | null;
  step_index: number | null;
  mode: "SERVER" | "LOCAL_REFERENCE";
  reference_id: string | null;
  reference_revision: number | null;
  // Kits com várias shulkers: entregue SOMENTE a parte indicada.
  unit_index: number | null;
  part_index: number | null;
  part_total: number | null;
  part_id: string | null;
  part_label: string | null;
  payload: { kit_part?: { index: number; total: number; id: string; label: string; contents: any[] } } & Record<string, any>;
  offline_execute: boolean;
  claim_token: string;
  order: { id: string; client_identifier: string; variables: { name: string; value: string }[] };
};

const handlers: Record<string, (d: Delivery) => Promise<void>> = {};
export function registerHandler(action: string, fn: (d: Delivery) => Promise<void>) {
  handlers[action] = fn;
}

registerHandler("ADD_MONEY", async (d) => { addMoney(d.order.client_identifier, d.payload.amount); });
registerHandler("ADD_RANK", async (d) => { addRank(d.order.client_identifier, d.payload.rank); });
registerHandler("GIVE_KIT", async (d) => {
  const kit = loadKit(d.reference_id);
  const parts = d.part_total ?? 1;
  const shulkers = parts > 1 ? [kit.shulkers[d.part_index ?? 0]] : kit.shulkers;
  for (const shulker of shulkers) giveShulker(d.order.client_identifier, shulker);
});
// Ação desconhecida → HANDLER_NOT_FOUND (veja o loop abaixo).`}),e.jsxs("p",{children:["Persistência local: guarde os IDs já concluídos em ",e.jsx("strong",{children:"Dynamic Properties"})," (pequenos metadados), não em um ",e.jsx("code",{className:"rounded bg-muted px-1",children:"new Set()"})," em memória — um reinício do servidor perderia a idempotência local."]})]}),e.jsxs(n,{id:"bedrock",icon:t,title:"Bedrock Dedicated Server (o jeito oficial)",children:[e.jsxs("p",{children:["No ",e.jsx("strong",{children:"Bedrock Dedicated Server (BDS)"})," o ",e.jsx("code",{className:"rounded bg-muted px-1",children:"fetch()"})," ",e.jsx("strong",{children:"não existe"}),". A integração HTTP oficial usa os módulos"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"@minecraft/server-net"})," (requisições) e"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"@minecraft/server-admin"})," (variáveis e secrets)."]}),e.jsxs("p",{className:"rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-amber-200/90",children:[e.jsx("strong",{children:"Realms:"})," essa integração NÃO funciona em Realms. O módulo"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"@minecraft/server-net"})," só é suportado em"," ",e.jsx("strong",{children:"Bedrock Dedicated Server"}),"."]}),e.jsx("p",{className:"font-semibold text-foreground",children:"1) Autorize os módulos no BDS — permissions.json"}),e.jsxs("p",{children:["Copie para ",e.jsx("code",{className:"rounded bg-muted px-1",children:"config/<SCRIPT_MODULE_UUID>/permissions.json"}),". Um módulo de comportamento tem um UUID próprio — use o mesmo que aparece no"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"manifest.json"}),"."]}),e.jsx(a,{title:"config/<SCRIPT_MODULE_UUID>/permissions.json",children:`{
  "allowed_modules": [
    "@minecraft/server",
    "@minecraft/server-ui",
    "@minecraft/server-admin",
    "@minecraft/server-net"
  ],
  "module_permissions": {
    "@minecraft/server-net": {
      "allowed_uris": [
        "https://capable-akita-865.convex.site/api/v1/",
        "https://capable-akita-865.convex.site/api/v1"
      ]
    }
  }
}`}),e.jsxs("p",{children:[e.jsx("strong",{children:"allowed_uris"})," precisa conter o endereço da API (HTTP actions do Convex). Se ele mudar, atualize este arquivo e reinicie o BDS. Há também"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"force_https"})," e limites de"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"body"}),"/",e.jsx("code",{className:"rounded bg-muted px-1",children:"concurrency"})," ","suportados pelo ",e.jsx("code",{className:"rounded bg-muted px-1",children:"@minecraft/server-net"}),":"]}),e.jsx(a,{title:"exemplo com limites (opcional)",children:`{
  "allowed_modules": ["@minecraft/server", "@minecraft/server-admin", "@minecraft/server-net"],
  "module_permissions": {
    "@minecraft/server-net": {
      "allowed_uris": ["https://capable-akita-865.convex.site/api/v1"],
      "force_https": true,
      "max_body_bytes": 262144,
      "max_concurrent_requests": 2
    }
  }
}`}),e.jsx("p",{className:"font-semibold text-foreground",children:"2) variables.json (não secreto)"}),e.jsx(a,{title:"config/<SCRIPT_MODULE_UUID>/variables.json",children:`{
  "API_BASE_URL": "https://capable-akita-865.convex.site/api/v1",
  "SERVER_ID": "survival-01",
  "ADDON_ID": "apollo-store",
  "POLL_INTERVAL": 10,
  "HEARTBEAT_INTERVAL": 30
}`}),e.jsx("p",{className:"font-semibold text-foreground",children:"3) secrets.json (a API Key vive aqui)"}),e.jsx(a,{title:"config/<SCRIPT_MODULE_UUID>/secrets.json",children:`{
  "APOLLO_API_KEY": "sk_live_SUA_CHAVE_AQUI"
}`}),e.jsxs("p",{children:["O ",e.jsx("code",{className:"rounded bg-muted px-1",children:"SecretString"})," do"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"@minecraft/server-admin"})," deve permanecer secreto. Não converta, não imprima, não faça ",e.jsx("code",{className:"rounded bg-muted px-1",children:"console.warn"})," do conteúdo. Passe o secret direto para o ",e.jsx("code",{className:"rounded bg-muted px-1",children:"HttpHeader"}),"."]}),e.jsx("p",{className:"font-semibold text-foreground",children:"4) Cliente HTTP (server-net) — scripts/apollo-client.js"}),e.jsx(a,{title:"scripts/apollo-client.js",children:`import { http, HttpRequest, HttpRequestMethod, HttpHeader } from "@minecraft/server-net";
import { variables, secrets } from "@minecraft/server-admin";

const BASE = variables.get("API_BASE_URL");      // https://capable-akita-865.convex.site/api/v1
const SERVER_ID = variables.get("SERVER_ID");
const ADDON_ID = variables.get("ADDON_ID");
const POLL_INTERVAL = Number(variables.get("POLL_INTERVAL") ?? 10);       // 5-10s
const HEARTBEAT_INTERVAL = Number(variables.get("HEARTBEAT_INTERVAL") ?? 30); // ~30s
const API_KEY = secrets.get("APOLLO_API_KEY");   // SecretString — nunca expor

// ── Utilitário: requisição autenticada com X-Api-Key ──
async function api(method, path, body) {
  const url = BASE.replace(/\\/+$/, "") + path;
  const req = new HttpRequest(url);
  req.method = method;                                   // HttpRequestMethod.Get / Post / Patch
  // O SecretString é usado direto no header: o JS nunca precisa ler o valor.
  req.headers = [new HttpHeader("X-Api-Key", API_KEY), new HttpHeader("Content-Type", "application/json")];
  if (body !== undefined) req.body = JSON.stringify(body);

  const res = await http.request(req);
  const text = res.body ?? "";
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch { json = null; }
  return { status: res.status, json, retryAfter: Number(res.headers?.find?.((h) => h.name === "Retry-After")?.value ?? 0) };
}

// ── Handshake: botão "Testar conexão" ──
export async function testConnection() {
  const r = await api(HttpRequestMethod.Get, "/app/me");
  if (r.status !== 200) return { ok: false, status: r.status, error: r.json?.errors?.[0]?.code };
  return { ok: true, key: r.json.key, binding: r.json.binding, capabilities: r.json.capabilities };
}

// ── Heartbeat ──
export async function sendHeartbeat(capabilities) {
  return api(HttpRequestMethod.Post, "/app/heartbeat", {
    server_id: SERVER_ID,
    addon_version: "1.0.0",
    minecraft_version: "1.21.0",
    api_client_version: "1.0.0",
    capabilities,
  });
}

// ── Claim de entregas ──
export async function claimDeliveries(limit = 10) {
  const r = await api(HttpRequestMethod.Post, "/app/queued_commands/claim", { limit, addon_id: ADDON_ID });
  if (r.status === 429 && r.retryAfter) throw new Error("rate-limited:" + r.retryAfter);
  if (r.status !== 200) throw new Error("claim-failed:" + r.status);
  return r.json.data; // cada item traz claim_token
}

// ── Confirmações ──
const done = (id, token, response) =>
  api(HttpRequestMethod.Patch, "/app/command/" + id, { status: "DONE", claim_token: token, response });
const offline = (id, token) =>
  api(HttpRequestMethod.Patch, "/app/command/" + id, { status: "PENDING", claim_token: token, error_code: "PLAYER_OFFLINE" });
const failed = (id, token, code, retryable, response) =>
  api(HttpRequestMethod.Patch, "/app/command/" + id, { status: "FAILED", claim_token: token, error_code: code, retryable, response });

// ── Handlers (só executa o que conhece) ──
const handlers = {};
export function registerHandler(action, fn) { handlers[action] = fn; }

export async function tick(isPlayerOnline) {
  let queue;
  try { queue = await claimDeliveries(); }
  catch (e) { if (String(e).includes("rate-limited")) return; throw e; } // respeita 429

  for (const d of queue) {
    const handler = handlers[d.action];
    if (!handler) { await failed(d.id, d.claim_token, "HANDLER_NOT_FOUND", false, "Sem handler"); continue; }
    if (!isPlayerOnline(d.order.client_identifier) && !d.offline_execute) {
      await offline(d.id, d.claim_token);            // NÃO consome max_attempts
      continue;
    }
    try {
      await handler(d);                              // executa no Minecraft
      await done(d.id, d.claim_token, "Entregue");   // confirma com o claim_token
    } catch (e) {
      await failed(d.id, d.claim_token, "TEMPORARY_STORAGE_ERROR", true, String(e));
    }
  }
}

// ── Polling configurável (nunca por tick!) ──
export function start() {
  system.runInterval(() => tick((nick) => world.getAllPlayers().some((p) => p.name === nick)), POLL_INTERVAL * 20);
  system.runInterval(() => sendHeartbeat({ local_reference: true, claim: true }), HEARTBEAT_INTERVAL * 20);
}`}),e.jsxs("p",{children:["Observação: as versões dos módulos (",e.jsx("code",{className:"rounded bg-muted px-1",children:"@minecraft/server"}),","," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"@minecraft/server-net"}),", etc.) devem ser as compatíveis com o seu BDS. Não troque a versão às cegas — ajuste pelo"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"manifest.json"})," do seu addon."]})]}),e.jsxs(n,{id:"localref",icon:p,title:"LOCAL_REFERENCE — kits e itens complexos",children:[e.jsxs("p",{children:["Para ",e.jsx("strong",{children:"itens/kits complexos"})," (shulkers, itens encantados, lore, componentes, NBT que muda por versão), o item permanece armazenado ",e.jsx("strong",{children:"no Minecraft"}),". O site guarda apenas a ",e.jsx("strong",{children:"referência"})," e uma prévia para exibição."]}),e.jsx(a,{title:"Ação de entrega LOCAL_REFERENCE",children:`{
  "id": "give-kit",
  "type": "GIVE_KIT",
  "mode": "LOCAL_REFERENCE",
  "reference_id": "kit:vip_diamante",
  "reference_revision": 3,
  "contents_preview": [
    { "type_id": "minecraft:diamond_sword", "name": "Espada", "amount": 1 }
  ],
  "parts": [
    { "id": "armaduras", "label": "Armaduras" },
    { "id": "armas", "label": "Armas" },
    { "id": "blocos", "label": "Blocos" }
  ]
}`}),e.jsxs("p",{children:[e.jsx("strong",{children:"contents_preview serve SOMENTE para exibição/documentação."})," O site NUNCA reconstrói o item a partir da prévia — quem entrega é o addon, resolvendo"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"reference_id"})," (e"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"reference_revision"}),") localmente."]}),e.jsxs("p",{children:[e.jsx("strong",{children:"Kits com várias shulkers:"})," declare ",e.jsx("code",{className:"rounded bg-muted px-1",children:"parts"})," ","com uma entrada por shulker. O site cria ",e.jsx("strong",{children:"um comando por unidade × shulker"})," e cada comando traz ",e.jsx("code",{className:"rounded bg-muted px-1",children:"part_index"}),","," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"part_total"}),","," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"part_id"}),","," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"part_label"})," e"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"payload.kit_part"})," (também refletidos em"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"step_index"}),"). Entregue ",e.jsx("strong",{children:"somente aquela shulker"})," ","e confirme aquele comando com ",e.jsx("code",{className:"rounded bg-muted px-1",children:"claim_token"}),". O pedido só é marcado como entregue quando todas as partes de todas as unidades estiverem DONE. Sem"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"parts"}),", a ação continua sendo uma entrega única."]}),e.jsxs("p",{children:[e.jsx("strong",{children:"Revision:"})," quando o admin altera o kit local, ele incrementa a revisão e o addon atualiza o produto com ",e.jsx("code",{className:"rounded bg-muted px-1",children:"reference_revision"})," novo. Compras antigas continuam com o snapshot da revisão antiga. Se o addon não achar a referência, responda com o código exato:"]}),e.jsx(a,{children:`{ "status": "FAILED", "error_code": "REFERENCE_NOT_FOUND", "retryable": false }
{ "status": "FAILED", "error_code": "REFERENCE_REVISION_NOT_FOUND", "retryable": false }`}),e.jsx("p",{className:"font-semibold text-foreground",children:"Fluxo Apollo — KIT"}),e.jsxs("ol",{className:"list-decimal space-y-1 pl-5",children:[e.jsx("li",{children:"Admin mira em uma shulker (pode juntar shulkers complementares)."}),e.jsxs("li",{children:["O addon salva o kit localmente como ",e.jsx("code",{className:"rounded bg-muted px-1",children:"kit:vip_diamante"}),"."]}),e.jsxs("li",{children:["O addon cria/atualiza a categoria e faz ",e.jsx("code",{className:"rounded bg-muted px-1",children:"POST /products/upsert"})," com a receita LOCAL_REFERENCE."]}),e.jsxs("li",{children:["Publica (",e.jsx("code",{className:"rounded bg-muted px-1",children:"/publish"}),")."]}),e.jsx("li",{children:"Cliente compra → o site cria o snapshot da receita."}),e.jsxs("li",{children:["O addon faz claim, carrega ",e.jsx("code",{className:"rounded bg-muted px-1",children:"kit:vip_diamante"})," local e entrega ",e.jsx("strong",{children:"a shulker indicada"})," por ",e.jsx("code",{className:"rounded bg-muted px-1",children:"part_index"}),", confirmando cada comando separadamente."]})]}),e.jsx("p",{className:"font-semibold text-foreground",children:"Fluxo Apollo — ITEM"}),e.jsxs("p",{children:["Admin segura um item; o addon faz uma cópia local fiel como"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"item:espada_especial"})," e publica um produto com",e.jsx("code",{className:"mx-1 rounded bg-muted px-1",children:"GIVE_ITEM"})," + ",e.jsx("code",{className:"rounded bg-muted px-1",children:"LOCAL_REFERENCE"}),". O site nunca precisa entender os componentes internos do ItemStack."]}),e.jsxs("p",{children:["Se um kit/item local for removido e houver produto publicado dependendo dele, use"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"/products/{id}/unpublish"})," (ou marque como indisponível) para não vender algo quebrado. No painel, a entrega aparece como"," ",e.jsx("strong",{children:"Local Reference"})," com servidor, addon e referência."]})]}),e.jsxs(n,{id:"upsert",icon:c,title:"Upsert, revisão e sincronização incremental",children:[e.jsxs("p",{children:["Use ",e.jsx("strong",{children:"upsert"}),' (não delete+create) em todo "Sincronizar novamente". A chave natural é'," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"server_id + addon_id + external_id"}),": repetir nunca duplica e preserva o ID remoto, o histórico e as estatísticas."]}),e.jsx(a,{title:"POST /api/v1/products/upsert",children:`{
  "external_id": "apollo:kit:vip_diamante",
  "name": "Kit VIP Diamante",
  "price": 19.90,
  "category_id": "apollo:kits",
  "delivery_recipe": {
    "version": 1,
    "actions": [{
      "id": "give-kit", "type": "GIVE_KIT", "mode": "LOCAL_REFERENCE",
      "reference_id": "kit:vip_diamante", "reference_revision": 3,
      "parts": [
        { "id": "armaduras", "label": "Armaduras 1/2" },
        { "id": "armas", "label": "Armas 2/2" }
      ]
    }]
  }
}
→ 201 (criado) ou 200 (atualizado) — sempre o mesmo "id"`}),e.jsxs("p",{children:[e.jsx("strong",{children:"Revisão / conflito:"})," produtos e categorias têm"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"revision"})," (incrementa a cada alteração). Ao editar, envie ",e.jsx("code",{className:"rounded bg-muted px-1",children:"expected_revision"}),"; se o site estiver numa revisão mais nova, a resposta é ",e.jsx("code",{className:"rounded bg-muted px-1",children:"409 SYNC_CONFLICT"})," com"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"current_revision"})," — sem sobrescrita silenciosa."]}),e.jsx(a,{title:"PATCH /api/v1/products/{id}",children:`{ "name": "Novo nome", "expected_revision": 4 }
→ 409 { "errors": [ { "code": "SYNC_CONFLICT", ... } ], "current_revision": 5 }`}),e.jsxs("p",{children:[e.jsx("strong",{children:"Sync incremental:"})," guarde o cursor e busque só o que mudou (produtos, categorias e recursos arquivados / tombstones):"]}),e.jsx(a,{title:"GET /api/v1/sync/changes?cursor=0",children:`{
  "changes": [
    { "kind": "PRODUCT_UPDATED", "id": "j58...", "external_id": "apollo:kit:vip", "revision": 2, "delivery_mode": "LOCAL_REFERENCE", "reference_id": "kit:vip_diamante", ... },
    { "kind": "PRODUCT_ARCHIVED", "id": "j57...", "external_id": "apollo:kit:antigo", "updated_at": "..." }
  ],
  "next_cursor": "1730000000000",
  "has_more": false
}`}),e.jsxs("p",{children:[e.jsx("strong",{children:"Idempotency-Key:"})," envie o header nas criações. A mesma key com o mesmo corpo reexecuta nenhuma vez (replay da mesma resposta); com corpo diferente devolve"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"409 IDEMPOTENCY_KEY_REUSED"}),"."]}),e.jsxs("p",{children:[e.jsx("strong",{children:"Status de sincronização no addon:"})," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"SYNCED"}),","," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"LOCAL_ONLY"}),","," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"SYNC_ERROR"}),","," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"CONFLICT"}),". Se a API falhar, o item/kit local NÃO pode ser perdido — tente novamente depois."]})]}),e.jsxs(n,{id:"openapi",icon:c,title:"OpenAPI e Markdown",children:[e.jsxs("p",{children:["A especificação OpenAPI 3.1 está em"," ",e.jsx("a",{href:"/openapi-v1.json",className:"text-primary underline",target:"_blank",rel:"noreferrer",children:"/openapi-v1.json"}),". Ela reflete as rotas, schemas, scopes e respostas desta página — importe no Postman/Insomnia ou gere clientes. Inclui ",e.jsx("code",{className:"rounded bg-muted px-1",children:"parts"})," e os campos de shulker no comando."]}),e.jsx("p",{children:"O documento completo também pode ser baixado em Markdown (mesmo conteúdo desta página):"}),e.jsxs(m,{variant:"outline",size:"sm",onClick:g,children:[e.jsx(_,{className:"mr-2 size-3.5"})," Baixar documentação completa (.md)"]})]}),e.jsxs(n,{id:"loja",icon:p,title:"Gerenciando a loja através de addons",children:[e.jsx("p",{children:'Uma chave com os scopes de catálogo pode criar e editar categorias e produtos — que aparecem imediatamente no painel, na loja e no catálogo. É o MESMO catálogo: não existe "produto do addon" separado de "produto do site".'}),e.jsx("p",{children:e.jsx("strong",{children:"Criar/atualizar categoria"})}),e.jsx(a,{title:"POST /api/v1/categories/upsert",children:`{
  "external_id": "apollo:kits",
  "name": "Kits",
  "server_id": "survival-01",
  "addon_id": "apollo-store"
}
→ 201 { "id": "j57...", "revision": 1, ... }
→ 200 (na próxima vez, atualiza e revision vira 2)`}),e.jsxs("p",{children:[e.jsx("strong",{children:"Listar / obter"})," — ",e.jsx("code",{className:"rounded bg-muted px-1",children:"GET /api/v1/categories"})," e"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"GET /api/v1/categories/{id}"})," (aceita id, external_id ou slug)."]}),e.jsxs("p",{children:[e.jsx("strong",{children:"Publicar / despublicar"})," — ",e.jsx("code",{className:"rounded bg-muted px-1",children:"POST /api/v1/products/{id}/publish"})," e"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"/unpublish"}),". Um produto em DRAFT não aparece na loja."]}),e.jsxs("p",{children:[e.jsx("strong",{children:"Imagens"}),": ",e.jsx("code",{className:"rounded bg-muted px-1",children:"POST /api/v1/files/upload-url"})," → poste o binário na URL devolvida → ",e.jsx("code",{className:"rounded bg-muted px-1",children:"POST /api/v1/files/finalize"})," → use a"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"url"})," no campo ",e.jsx("code",{className:"rounded bg-muted px-1",children:"image"}),"."]}),e.jsxs("p",{children:[e.jsx("strong",{children:"SDK reutilizável"})," (importe em qualquer addon — arquivo"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"src/lib/store-api-client.ts"}),"):"]}),e.jsx(a,{title:"store-api-client.ts",children:`const storeApi = createStoreApi({
  baseUrl: "https://capable-akita-865.convex.site/api/v1",
  apiKey: "sk_live_...",
  serverId: "survival-01",
  addonId: "apollo-store",
  authHeader: "x-api-key",                    // no BDS (SecretString já vem pronto)
  // transport: bedrockTransport,             // no BDS use http.request de @minecraft/server-net
});

await storeApi.connection.test();             // handshake /app/me
const cat = await storeApi.categories.upsert({ external_id: "apollo:kits", name: "Kits" });
const product = await storeApi.products.upsert({
  external_id: "apollo:kit:vip_diamante",
  name: "Kit VIP Diamante",
  price: 19.9,
  category_id: cat.id,
  delivery_recipe: { version: 1, actions: [
    { id: "give-kit", type: "GIVE_KIT", mode: "LOCAL_REFERENCE",
      reference_id: "kit:vip_diamante", reference_revision: 3 },
  ] },
});
await storeApi.products.publish(product.id);

// entrega:
const { data } = await storeApi.deliveries.claim({ limit: 10 });
for (const d of data) {
  // ... resolve d.reference_id local e executa ...
  await storeApi.deliveries.done(d.id, d.claim_token, "Entregue");
}

// sincronização incremental:
const sync = await storeApi.sync.changes("0");`}),e.jsx("p",{children:"Ações registradas na auditoria do painel:"}),e.jsxs("div",{className:"grid grid-cols-2 gap-2 text-xs sm:grid-cols-4",children:[e.jsx("span",{className:"rounded border px-2 py-1",children:"CATEGORY_CREATED / UPDATED / ARCHIVED"}),e.jsx("span",{className:"rounded border px-2 py-1",children:"PRODUCT_CREATED / UPDATED"}),e.jsx("span",{className:"rounded border px-2 py-1",children:"PRODUCT_PUBLISHED / UNPUBLISHED / ARCHIVED"}),e.jsx("span",{className:"rounded border px-2 py-1",children:"DELIVERY_RECIPE_UPDATED"})]})]}),e.jsxs("div",{className:"rounded-2xl border border-sky-500/30 bg-sky-500/5 p-4 text-sm",children:[e.jsx("p",{className:"font-semibold text-sky-400",children:"Pronto para conectar"}),e.jsxs("p",{className:"mt-1 text-muted-foreground",children:["Crie uma chave em ",e.jsx(u,{to:"/painel/integracoes",className:"text-primary underline",children:"Integrações"})," ","e configure seu addon com ",e.jsx("code",{className:"rounded bg-muted px-1",children:"API_BASE_URL"}),","," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"API_KEY"}),","," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"SERVER_ID"})," e"," ",e.jsx("code",{className:"rounded bg-muted px-1",children:"ADDON_ID"}),"."]})]})]})]})]})}export{q as default};
