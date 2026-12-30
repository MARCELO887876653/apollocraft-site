# Migração de imagens do Convex para R2

O comando começa em modo de inventário. Ele consulta somente referências nos campos de imagem de produtos, categorias, banners, capas de posts, logo, favicon e capa de compartilhamento da loja. Avatares, histórico de pedidos, URLs em texto livre e capas de compartilhamento marcadas como animadas ficam fora do escopo. URLs externas e arquivos de outro deployment permanecem como estão.

| Ambiente | Convex | Bucket existente | Domínio de leitura |
| --- | --- | --- | --- |
| Preview | `quiet-rabbit-169` | `apollocraft-media-preview` | `media-preview.apolloshop.online` |
| Produção | `expert-peacock-641` | `apollocraft-media` | `media.apolloshop.online` |

Com autorização para o ambiente, disponibilize o módulo `mediaMigration` e a mutation `files:reservePublicMediaUpload` no Convex. Confira na conta Cloudflare a associação do bucket e as bindings `MEDIA`, `IMAGES`, `MEDIA_CONTROL` e `UPLOAD_RATE_LIMIT` do Worker existente. Confira a franquia de Images e R2 antes de executar. Este fluxo usa só `/upload` e não requer habilitar exclusão. Se o Worker ativo exigir travas de upload vinculadas à exclusão, confirme a compatibilidade do backend antes de usar o script.

Com o JWT de uma sessão Owner ou Admin em `CONVEX_ADMIN_TOKEN`, rode o inventário de Preview.

```sh
node scripts/migrate-media-to-r2.mjs --target preview
```

O inventário usa `HEAD` para calcular os bytes das URLs distintas. O resultado também informa o total de referências e quantos tamanhos ficaram desconhecidos. Essa etapa não baixa os arquivos nem grava referências. Para aplicar após aprovação, acrescente `--apply`. Use `--target production` somente na janela autorizada. O limite padrão é de 10 tentativas de upload por execução e até 20 trocas por lote. Use `--max-uploads` para ajustar o limite dentro da franquia existente. Execute uma instância por ambiente. O script para em HTTP 429.

Em homologação, use `--product ID` para limitar o teste a um produto. A opção pode ser repetida até dez vezes. O script imprime o status HTTP do upload, os tamanhos, os hashes e os identificadores dos lotes e das auditorias.

As trocas de um lote são gravadas juntas depois da verificação dos objetos. Em caso de erro na aplicação, o script pede a reversão do lote. Se a conexão cair, a próxima execução com o mesmo checkpoint tenta reverter o lote pendente e para antes de iniciar outro. Para reverter lotes concluídos, use `--rollback-batch ID` com o mesmo alvo, do lote mais recente ao mais antigo. A reversão só escreve se os campos de mídia ainda estiverem no estado registrado.

O Worker reprocessa JPG, PNG e WebP estáticos de até 5 MiB, com saída WebP de até 1600 px e 768 KiB. Ele grava o SHA-256 da saída como nome do objeto, com gravação condicional e cache público imutável por um ano. O script reaproveita objetos verificados para origens com bytes idênticos e verifica o tipo, o hash e o cache no domínio público antes de trocar a URL. As substituições conferem se a URL original continua no campo e registram os valores anterior e novo na auditoria.

Arquivos animados ou incompatíveis, ausentes e recusados com HTTP 413/415 têm a URL original preservada. O checkpoint `.media-migration-<ambiente>.json` guarda mapeamentos e descartes. Para reavaliar um descarte, remova a entrada correspondente de `skipped` nesse arquivo. Em HTTP 422, confira a imagem e a resposta do Worker antes de retomar, pois o código também cobre falhas de transformação. Os arquivos originais continuam no Convex Storage após aplicação e reversão.

## Remoção dos originais após validação

Depois de validar os objetos no R2, um owner ou admin pode apagar os originais migrados com a mutation `mediaMigration:deleteMigratedOriginals`, em lotes de 1 a 20 arquivos. Antes de apagar, ela exige o registro de auditoria da migração, confere que a URL pertence ao mesmo arquivo do Storage e varre as tabelas vivas do banco (exceto logs operacionais e a auditoria histórica). Se qualquer documento ainda referencia a URL ou o id do arquivo, o lote inteiro é cancelado sem apagar nada. Cada exclusão grava `media.storage.delete` na auditoria. Arquivos ainda referenciados por campos fora do escopo da migração, como imagens guardadas em pedidos antigos, e arquivos preservados precisam continuar no Storage. A reversão de um lote migrado deixa de funcionar depois que o original correspondente é apagado.
