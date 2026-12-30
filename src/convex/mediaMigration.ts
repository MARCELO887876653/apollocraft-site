import { paginationOptsValidator } from "convex/server";
import { convexToJson, type Value, v } from "convex/values";
import {
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import { type AdminUser, logAudit, requireAdmin } from "./lib/admin";

const documentId = v.union(
  v.id("products"),
  v.id("categories"),
  v.id("banners"),
  v.id("posts"),
  v.id("settings"),
);
const mediaTable = v.union(
  v.literal("products"),
  v.literal("categories"),
  v.literal("banners"),
  v.literal("posts"),
  v.literal("settings"),
);

function mediaOrigins() {
  switch (process.env.CONVEX_SITE_URL) {
    case "https://expert-peacock-641.convex.site":
      return {
        storage: "https://expert-peacock-641.convex.cloud",
        media: "https://media.apolloshop.online",
      };
    case "https://quiet-rabbit-169.convex.site":
      return {
        storage: "https://quiet-rabbit-169.convex.cloud",
        media: "https://media-preview.apolloshop.online",
      };
    default:
      throw new Error("Deployment sem configuração para migração de mídia.");
  }
}

async function requireMediaAdmin(ctx: QueryCtx) {
  const admin = await requireAdmin(ctx);
  if (admin.role !== "owner" && admin.role !== "admin")
    throw new Error("Acesso restrito à administração.");
  return admin;
}

function isStorageUrl(value: unknown, origin: string): value is string {
  return (
    typeof value === "string" &&
    value.startsWith(origin + "/") &&
    /^\/api\/storage\/[a-zA-Z0-9-]+$/.test(value.slice(origin.length))
  );
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof ArrayBuffer)
    ? (value as Record<string, unknown>)
    : undefined;
}

// Os mesmos campos são usados no inventário e na substituição.
async function visitImageFields(
  ctx: QueryCtx,
  id: typeof documentId.type,
  visit: (value: string | undefined) => string | undefined,
) {
  const productId = ctx.db.normalizeId("products", id);
  if (productId) {
    const doc = await ctx.db.get(productId);
    if (doc)
      return {
        id: productId,
        previous: { image: doc.image ?? null, images: doc.images },
        patch: {
          image: visit(doc.image),
          images: doc.images.map((url) => visit(url) ?? url),
        },
      };
    return;
  }
  const categoryId = ctx.db.normalizeId("categories", id);
  if (categoryId) {
    const doc = await ctx.db.get(categoryId);
    if (doc) return { id: categoryId, patch: { image: visit(doc.image) } };
    return;
  }
  const bannerId = ctx.db.normalizeId("banners", id);
  if (bannerId) {
    const doc = await ctx.db.get(bannerId);
    if (doc)
      return {
        id: bannerId,
        patch: {
          imageDesktop: visit(doc.imageDesktop),
          imageMobile: visit(doc.imageMobile),
        },
      };
    return;
  }
  const postId = ctx.db.normalizeId("posts", id);
  if (postId) {
    const doc = await ctx.db.get(postId);
    if (doc) return { id: postId, patch: { cover: visit(doc.cover) } };
    return;
  }
  const settingsId = ctx.db.normalizeId("settings", id);
  if (!settingsId) return;
  const doc = await ctx.db.get(settingsId);
  const store = asRecord(doc?.value);
  if (doc?.key !== "store" || !store) return;
  const seo = asRecord(store.seo);
  const value = { ...store };
  if (typeof store.logoUrl === "string") value.logoUrl = visit(store.logoUrl);
  if (typeof store.faviconUrl === "string")
    value.faviconUrl = visit(store.faviconUrl);
  if (seo && typeof seo.ogImage === "string" && !seo.ogImageAnimated) {
    value.seo = { ...seo, ogImage: visit(seo.ogImage) };
  }
  return { id: settingsId, patch: { value, updatedAt: Date.now() } };
}

export const listReferences = query({
  args: { table: mediaTable, paginationOpts: paginationOptsValidator },
  handler: async (ctx, { table, paginationOpts }) => {
    await requireMediaAdmin(ctx);
    const { storage } = mediaOrigins();
    const { page, continueCursor, isDone } = await ctx.db
      .query(table)
      .paginate({
        ...paginationOpts,
        numItems: Math.max(1, Math.min(paginationOpts.numItems, 20)),
      });
    const entries = await Promise.all(
      page.map(async ({ _id }) => {
        const urls = new Set<string>();
        let referenceCount = 0;
        await visitImageFields(ctx, _id, (url) => {
          if (isStorageUrl(url, storage)) {
            urls.add(url);
            referenceCount++;
          }
          return url;
        });
        return { id: _id, urls: [...urls], referenceCount };
      }),
    );
    return {
      entries: entries.filter(({ urls }) => urls.length),
      continueCursor,
      isDone,
    };
  },
});

const replacement = v.object({
  id: documentId,
  oldUrl: v.string(),
  newUrl: v.string(),
});

function imageSnapshot(
  patch: NonNullable<Awaited<ReturnType<typeof visitImageFields>>>["patch"],
) {
  return Object.fromEntries(
    Object.entries(patch).filter(
      ([field, value]) => field !== "updatedAt" && value !== undefined,
    ),
  ) as Record<string, Value>;
}

async function applyReplacement(
  ctx: MutationCtx,
  admin: AdminUser,
  { id, oldUrl, newUrl }: typeof replacement.type,
) {
  const { storage, media } = mediaOrigins();
  if (
    !isStorageUrl(oldUrl, storage) ||
    !newUrl.startsWith(media + "/") ||
    !/^\/public\/images\/[a-f0-9]{64}\.webp$/.test(newUrl.slice(media.length))
  ) {
    throw new Error("Origem ou destino de mídia inválido.");
  }
  const environment =
    media === "https://media.apolloshop.online" ? "production" : "preview";
  const hash = newUrl.slice(
    media.length + "/public/images/".length,
    -".webp".length,
  );
  const lock = await ctx.db
    .query("mediaDeletionLocks")
    .withIndex("by_key", (q) => q.eq("key", `${environment}:${hash}`))
    .unique();
  if (lock?.state === "retired")
    throw new Error("O destino da imagem foi retirado.");
  let changed = 0;
  const update = await visitImageFields(ctx, id, (url) => {
    if (url !== oldUrl) return url;
    changed++;
    return newUrl;
  });
  if (!changed || !update) return { changed: 0 };
  const original = await visitImageFields(ctx, id, (url) => url);
  if (!original) throw new Error("Imagem original não encontrada.");
  await ctx.db.patch(update.id, update.patch);
  const product =
    "previous" in update && update.previous
      ? {
          before: update.previous,
          after: {
            image: update.patch.image ?? null,
            images: update.patch.images,
          },
        }
      : undefined;
  const auditId = await logAudit(
    ctx,
    admin,
    "media.migration.replace",
    "media",
    id,
    {
      oldUrl,
      newUrl,
      changed,
      images: {
        before: imageSnapshot(original.patch),
        after: imageSnapshot(update.patch),
      },
      ...(product ? { product } : {}),
    },
  );
  return { changed, auditId };
}

export const replaceReference = mutation({
  args: replacement.fields,
  handler: async (ctx, args) =>
    await applyReplacement(ctx, await requireMediaAdmin(ctx), args),
});

export const applyBatch = mutation({
  args: { batch: v.string(), replacements: v.array(replacement) },
  handler: async (ctx, { batch, replacements }) => {
    const admin = await requireMediaAdmin(ctx);
    if (replacements.length < 1 || replacements.length > 20)
      throw new Error("Lote deve ter de 1 a 20 trocas.");
    const previous = await readBatch(ctx, batch);
    if (previous?.status === "rolled_back")
      throw new Error("Lote já encerrado.");
    if (previous) return previous.results;
    const results = [];
    for (const entry of replacements) {
      const result = await applyReplacement(ctx, admin, entry);
      if (!result.auditId)
        throw new Error("Uma das referências mudou. O lote não foi aplicado.");
      results.push({ changed: result.changed, auditId: result.auditId });
    }
    await ctx.db.insert("mediaMigrationBatches", {
      key: batch,
      status: "applied",
      results,
    });
    return results;
  },
});

async function readBatch(ctx: MutationCtx, batch: string) {
  mediaOrigins();
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(batch))
    throw new Error("Lote inválido.");
  return await ctx.db
    .query("mediaMigrationBatches")
    .withIndex("by_key", (q) => q.eq("key", batch))
    .unique();
}

export const rollbackBatch = mutation({
  args: { batch: v.string() },
  handler: async (ctx, { batch }) => {
    const admin = await requireMediaAdmin(ctx);
    const saved = await readBatch(ctx, batch);
    if (!saved) {
      // Uma resposta de rede perdida pode deixar a requisição de aplicação em voo.
      await ctx.db.insert("mediaMigrationBatches", {
        key: batch,
        status: "rolled_back",
        results: [],
      });
      return { restored: 0 };
    }
    if (saved.status === "rolled_back") return { restored: 0 };
    let restored = 0;
    for (const { auditId, changed } of [...saved.results].reverse()) {
      const entry = await ctx.db.get(auditId);
      const id = entry?.entityId as typeof documentId.type | undefined;
      const images = entry?.details?.images as
        | { before: Record<string, Value>; after: Record<string, Value> }
        | undefined;
      if (!id || entry?.action !== "media.migration.replace" || !images)
        throw new Error("Auditoria do lote incompleta.");
      const current = await visitImageFields(ctx, id, (url) => url);
      if (!current) throw new Error("Documento da migração indisponível.");
      const snapshot = JSON.stringify(
        convexToJson(imageSnapshot(current.patch)),
      );
      if (snapshot !== JSON.stringify(convexToJson(images.after))) {
        throw new Error("As imagens ou configurações mudaram após a migração.");
      }
      await ctx.db.patch(current.id, images.before);
      await logAudit(ctx, admin, "media.migration.rollback", "media", id, {
        auditId,
        batch,
      });
      restored += changed;
    }
    await ctx.db.patch(saved._id, { status: "rolled_back" });
    return { restored };
  },
});

export const getProductReferences = query({
  args: { ids: v.array(v.id("products")) },
  handler: async (ctx, { ids }) => {
    await requireMediaAdmin(ctx);
    if (ids.length > 10) throw new Error("Selecione até dez produtos.");
    const { storage } = mediaOrigins();
    return await Promise.all(
      ids.map(async (id) => {
        const doc = await ctx.db.get(id);
        if (!doc) throw new Error("Produto não encontrado.");
        const matches = [doc.image, ...doc.images].filter((url) =>
          isStorageUrl(url, storage),
        );
        const urls = [...new Set(matches)];
        return { id, urls, referenceCount: matches.length };
      }),
    );
  },
});

// Tabelas conferidas antes de apagar um original. Logs grandes e o histórico
// de auditoria ficam fora: a auditoria guarda as URLs antigas por desenho e os
// logs operacionais são conferidos pela exportação de dados do deployment.
const referenceScanTables = [
  "addonServers",
  "adminUsers",
  "apiKeys",
  "apiKeysV1",
  "authAccounts",
  "authRateLimits",
  "authRefreshTokens",
  "authSessions",
  "authVerificationCodes",
  "authVerifiers",
  "banners",
  "categories",
  "checkoutIntents",
  "counters",
  "couponUsages",
  "coupons",
  "customers",
  "deliveries",
  "deliveryCommands",
  "deliveryQueueStats",
  "faqs",
  "idempotencyKeysV1",
  "maintenanceSubscribers",
  "mediaDeletionLocks",
  "mediaMigrationBatches",
  "orderPix",
  "orderStatsDaily",
  "orderStatsProducts",
  "orders",
  "pages",
  "posts",
  "productVariants",
  "products",
  "rateLimits",
  "settings",
  "users",
  "visits",
  "webhookLogs",
  "webhooksOut",
] as const;

type LooseReader = {
  query(table: string): { collect(): Promise<unknown[]> };
};

function hasStorageReference(
  value: unknown,
  tokens: Set<string>,
  storageIds: Set<string>,
): boolean {
  if (typeof value === "string") {
    if (storageIds.has(value)) return true;
    for (const token of tokens) if (value.includes(token)) return true;
    return false;
  }
  if (Array.isArray(value)) {
    return value.some((item) =>
      hasStorageReference(item, tokens, storageIds),
    );
  }
  if (value && typeof value === "object" && !(value instanceof ArrayBuffer)) {
    return Object.values(value as Record<string, unknown>).some((item) =>
      hasStorageReference(item, tokens, storageIds),
    );
  }
  return false;
}

const originalToDelete = v.object({
  storageId: v.id("_storage"),
  oldUrl: v.string(),
  r2Url: v.string(),
});

/** Apaga originais já migrados ao R2, somente sem referência viva no banco. */
export const deleteMigratedOriginals = mutation({
  args: {
    batch: v.string(),
    items: v.array(originalToDelete),
  },
  handler: async (ctx, { batch, items }) => {
    const admin = await requireMediaAdmin(ctx);
    if (items.length < 1 || items.length > 20)
      throw new Error("Lote deve ter de 1 a 20 arquivos.");
    if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(batch))
      throw new Error("Lote inválido.");
    const { storage, media } = mediaOrigins();
    const mediaPrefix = media + "/public/images/";
    const migrations = await ctx.db
      .query("auditLogs")
      .filter((q) => q.eq(q.field("action"), "media.migration.replace"))
      .collect();
    const tokens = new Set<string>();
    const storageIds = new Set<string>();
    const seenIds = new Set<string>();
    const prepared: Array<{
      storageId: typeof items[number]["storageId"];
      oldUrl: string;
      r2Url: string;
      bytes: number;
      missing: boolean;
    }> = [];
    for (const item of items) {
      if (seenIds.has(item.storageId))
        throw new Error("Arquivo repetido no mesmo lote.");
      seenIds.add(item.storageId);
      if (!isStorageUrl(item.oldUrl, storage))
        throw new Error("Origem fora do Convex Storage deste ambiente.");
      const hash = item.r2Url.startsWith(mediaPrefix)
        ? item.r2Url.slice(mediaPrefix.length, -5)
        : "";
      if (!/^[a-f0-9]{64}$/.test(hash) || !item.r2Url.endsWith(".webp"))
        throw new Error("Destino fora do domínio de mídia.");
      const migrated = migrations.some((entry) => {
        const details = asRecord(entry.details);
        return details?.oldUrl === item.oldUrl && details?.newUrl === item.r2Url;
      });
      if (!migrated)
        throw new Error("Arquivo sem registro de migração para o R2.");
      const meta = await ctx.db.system.get(item.storageId);
      if (!meta) {
        prepared.push({
          storageId: item.storageId,
          oldUrl: item.oldUrl,
          r2Url: item.r2Url,
          bytes: 0,
          missing: true,
        });
        tokens.add("/api/storage/" + item.oldUrl.split("/").pop());
        storageIds.add(item.storageId);
        continue;
      }
      const resolved = await ctx.storage.getUrl(item.storageId);
      if (!resolved)
        throw new Error("Não foi possível resolver a URL do arquivo original.");
      if (new URL(resolved).pathname !== new URL(item.oldUrl).pathname)
        throw new Error("A URL original não corresponde ao arquivo no Storage.");
      prepared.push({
        storageId: item.storageId,
        oldUrl: item.oldUrl,
        r2Url: item.r2Url,
        bytes: meta.size ?? 0,
        missing: false,
      });
      tokens.add("/api/storage/" + item.oldUrl.split("/").pop());
      storageIds.add(item.storageId);
    }
    const reader = ctx.db as unknown as LooseReader;
    for (const table of referenceScanTables) {
      const docs = await reader.query(table).collect();
      for (const doc of docs) {
        if (!hasStorageReference(doc, tokens, storageIds)) continue;
        const record = asRecord(doc);
        const entityId = typeof record?._id === "string" ? record._id : "?";
        throw new Error(
          `Arquivo ainda referenciado em ${table}:${entityId}. Lote ${batch} cancelado sem apagar nada.`,
        );
      }
    }
    const results: Array<{
      storageId: typeof items[number]["storageId"];
      bytes: number;
      status: "deleted" | "already_missing";
    }> = [];
    let bytes = 0;
    for (const item of prepared) {
      if (item.missing) {
        results.push({
          storageId: item.storageId,
          bytes: 0,
          status: "already_missing",
        });
        continue;
      }
      await ctx.storage.delete(item.storageId);
      await logAudit(ctx, admin, "media.storage.delete", "media", item.storageId, {
        batch,
        oldUrl: item.oldUrl,
        r2Url: item.r2Url,
        bytes: item.bytes,
      });
      bytes += item.bytes;
      results.push({
        storageId: item.storageId,
        bytes: item.bytes,
        status: "deleted",
      });
    }
    return { batch, results, bytes };
  },
});

export const rollbackPreviewProduct = mutation({
  args: { auditId: v.id("auditLogs") },
  handler: async (ctx, { auditId }) => {
    const admin = await requireMediaAdmin(ctx);
    if (
      process.env.CONVEX_SITE_URL !== "https://quiet-rabbit-169.convex.site"
    ) {
      throw new Error("Reversão de teste disponível somente em homologação.");
    }
    const record = await ctx.db.get(auditId);
    const id =
      record?.entityId && ctx.db.normalizeId("products", record.entityId);
    const evidence = record?.details?.product as
      | {
          before: { image: string | null; images: string[] };
          after: { image: string | null; images: string[] };
        }
      | undefined;
    if (!id || record?.action !== "media.migration.replace" || !evidence) {
      throw new Error("Auditoria de migração de produto não encontrada.");
    }
    const doc = await ctx.db.get(id);
    if (!doc) throw new Error("Produto não encontrado.");
    const matches = (state: typeof evidence.before) =>
      (doc.image ?? null) === state.image &&
      doc.images.length === state.images.length &&
      doc.images.every((url, index) => url === state.images[index]);
    if (matches(evidence.before))
      return { status: "already_restored" as const };
    if (!matches(evidence.after))
      throw new Error("As imagens mudaram após a migração.");
    await ctx.db.patch(id, {
      image: evidence.before.image ?? undefined,
      images: evidence.before.images,
    });
    await logAudit(ctx, admin, "media.migration.rollback", "media", id, {
      auditId,
    });
    return { status: "restored" as const };
  },
});
