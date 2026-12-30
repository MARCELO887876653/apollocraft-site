import { mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAdminUser, requireAdmin } from "./lib/admin";
import { checkRateLimit } from "./lib/data";

// ─────────────────────────────────────────────────────────────
// Upload de imagens (logo, favicon, produtos, banners, OG…)
// Fluxo: generateUploadUrl → POST do arquivo → finalizeUpload
// ─────────────────────────────────────────────────────────────

/** Gera uma URL de upload direto para o storage (somente equipe admin). */
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireAdmin(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

/** Confirma o upload e devolve a URL pública da imagem. */
export const finalizeUpload = mutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, { storageId }) => {
    await requireAdmin(ctx);
    const meta = await ctx.db.system.get(storageId);
    if (!meta) throw new Error("Upload não encontrado");
    const url = await ctx.storage.getUrl(storageId);
    if (!url) throw new Error("Não foi possível obter a URL da imagem");
    return { url, storageId };
  },
});

// ─────────────────────────────────────────────────────────────
// Upload de mídia pública via Worker (Cloudflare Images + R2)
//
// O Worker chama esta mutation antes de decodificar e gravar a imagem. Ela
// confere se o portador do token é admin (owner/admin) e aplica cotas para
// limitar custo: 100 imagens por dia (UTC), 3.000 por mês (UTC) e 20 por hora
// por admin. Conta em `rateLimits` (mesma tabela do rate limit das rotas).
// ─────────────────────────────────────────────────────────────

export const reservePublicMediaUpload = mutation({
  args: {},
  handler: async (ctx) => {
    const admin = await getAdminUser(ctx);
    if (!admin || (admin.role !== "owner" && admin.role !== "admin")) {
      return { status: "forbidden" as const };
    }

    const now = new Date(Date.now());
    const day = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
    const month = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
    const quotas = [
      { key: "public-media:global:utc-day", windowStart: day, max: 100 },
      { key: "public-media:global:utc-month", windowStart: month, max: 3000 },
    ];

    const buckets = await Promise.all(
      quotas.map(async ({ key, windowStart, max }) => {
        const row = await ctx.db
          .query("rateLimits")
          .withIndex("by_key", (q) => q.eq("key", key))
          .first();
        const count = row?.windowStart === windowStart ? row.count : 0;
        return { row, key, windowStart, max, count };
      }),
    );
    if (buckets.some((bucket) => bucket.count >= bucket.max)) {
      return { status: "limited" as const };
    }
    if (!(await checkRateLimit(ctx, `public-media:hour:${admin._id}`, 20, 60 * 60_000))) {
      return { status: "limited" as const };
    }

    // As duas reservas são gravadas na mesma mutation (atômico).
    for (const { row, key, windowStart, count } of buckets) {
      if (row) await ctx.db.patch(row._id, { windowStart, count: count + 1 });
      else await ctx.db.insert("rateLimits", { key, windowStart, count: 1 });
    }
    return { status: "allowed" as const };
  },
});

export const managePreviewMediaObject = mutation({
  args: {
    hash: v.string(),
    action: v.union(
      v.literal("beginUpload"),
      v.literal("finishUpload"),
      v.literal("retire"),
      v.literal("cancelVerification"),
    ),
    lease: v.optional(v.string()),
  },
  handler: async (ctx, { hash, action, lease }) => {
    const environment = process.env.CONVEX_SITE_URL === "https://expert-peacock-641.convex.site"
      ? "production"
      : process.env.CONVEX_SITE_URL === "https://quiet-rabbit-169.convex.site"
        ? "preview"
        : null;
    if (!environment) return { status: "disabled" as const };
    const admin = await getAdminUser(ctx);
    if (!admin || (admin.role !== "owner" && admin.role !== "admin")) {
      return { status: "forbidden" as const };
    }
    // Esta versão permite apenas as travas de upload. A retirada exige o índice de referências.
    if (action !== "beginUpload" && action !== "finishUpload") {
      return { status: "disabled" as const };
    }
    if (!/^[a-f0-9]{64}$/.test(hash) || !lease ||
        !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(lease)) {
      return { status: "invalid" as const };
    }
    const key = `${environment}:${hash}`;
    const current = await ctx.db.query("mediaDeletionLocks")
      .withIndex("by_key", (q) => q.eq("key", key)).unique();
    if (current?.state === "retired") return { status: "retired" as const };
    if (action === "beginUpload") {
      if (current) return { status: "busy" as const };
      await ctx.db.insert("mediaDeletionLocks", { key, state: "uploading", lease });
    } else {
      if (current?.state !== "uploading" || current.lease !== lease) {
        return { status: "busy" as const };
      }
      await ctx.db.delete(current._id);
    }
    return { status: "allowed" as const };
  },
});
