import type { PaginationOptions, PaginationResult } from "convex/server";
import type { QueryCtx } from "../_generated/server";
import type { Doc, Id } from "../_generated/dataModel";

// ─────────────────────────────────────────────────────────────
// Leituras compartilhadas da vitrine.
//
// Regras únicas usadas por `products.*` e `storefront.*`. As consultas usam
// índices (ativo/oculto/ordem) e `.take(limit)` — nunca `collect()` da tabela
// inteira de produtos.
// ─────────────────────────────────────────────────────────────

const MAX_ACTIVE_LIMIT = 240;

/** Cartão compacto da vitrine (campos usados por `ProductCard`). */
export type ProductCardView = {
  _id: Id<"products">;
  slug: string;
  name: string;
  image?: string;
  shortDescription?: string;
  priceCents: number;
  compareAtPriceCents?: number;
  stock: number;
  unlimitedStock: boolean;
  minQty: number;
  maxQty: number;
  categoryId?: Id<"categories">;
  categoryName?: string;
};

export function toProductCard(p: Doc<"products">, categoryName?: string): ProductCardView {
  return {
    _id: p._id,
    slug: p.slug,
    name: p.name,
    ...(p.image !== undefined ? { image: p.image } : {}),
    ...(p.shortDescription !== undefined ? { shortDescription: p.shortDescription } : {}),
    priceCents: p.priceCents,
    ...(p.compareAtPriceCents !== undefined ? { compareAtPriceCents: p.compareAtPriceCents } : {}),
    stock: p.stock,
    unlimitedStock: p.unlimitedStock,
    minQty: p.minQty,
    maxQty: p.maxQty,
    ...(p.categoryId !== undefined ? { categoryId: p.categoryId } : {}),
    ...(categoryName !== undefined ? { categoryName } : {}),
  };
}

async function readCategoryNames(
  ctx: QueryCtx,
  products: { categoryId?: Id<"categories"> }[],
): Promise<Map<Id<"categories">, string>> {
  const ids = new Set<Id<"categories">>();
  for (const p of products) if (p.categoryId) ids.add(p.categoryId);
  const entries = await Promise.all(
    [...ids].map(async (id) => [id, (await ctx.db.get(id))?.name] as const),
  );
  const map = new Map<Id<"categories">, string>();
  for (const [id, name] of entries) if (name) map.set(id, name);
  return map;
}

/** Anexa o nome da categoria usando `db.get` por id (sem varrer categorias). */
export async function withCategoryNames<T extends { categoryId?: Id<"categories"> }>(
  ctx: QueryCtx,
  products: T[],
): Promise<(T & { categoryName?: string })[]> {
  if (products.length === 0) return products;
  const byId = await readCategoryNames(ctx, products);
  return products.map((p) => ({
    ...p,
    categoryName: p.categoryId ? byId.get(p.categoryId) : undefined,
  }));
}

/** Converte produtos completos em cartões compactos com o nome da categoria. */
export async function toProductCards(
  ctx: QueryCtx,
  products: Doc<"products">[],
): Promise<ProductCardView[]> {
  if (products.length === 0) return [];
  const byId = await readCategoryNames(ctx, products);
  return products.map((p) =>
    toProductCard(p, p.categoryId ? byId.get(p.categoryId) : undefined),
  );
}

function clampLimit(limit: number | undefined, fallback: number, max: number): number {
  const n = limit ?? fallback;
  if (!Number.isFinite(n)) return fallback;
  return Math.max(0, Math.min(max, Math.trunc(n)));
}

function applySearchAndSort(
  products: Doc<"products">[],
  search: string | undefined,
  sort: ListActiveArgs["sort"],
  limit: number,
): Doc<"products">[] {
  let list = products;
  if (search) {
    const s = search.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(s) ||
        p.shortDescription?.toLowerCase().includes(s) ||
        p.tags.some((t) => t.toLowerCase().includes(s)),
    );
  }
  switch (sort) {
    case "price_asc":
      list.sort((a, b) => a.priceCents - b.priceCents);
      break;
    case "price_desc":
      list.sort((a, b) => b.priceCents - a.priceCents);
      break;
    case "newest":
      list.sort((a, b) => b.createdAt - a.createdAt);
      break;
    default:
      list.sort((a, b) => a.order - b.order || b.salesCount - a.salesCount);
  }
  return list.slice(0, limit);
}

async function collectDescendantCategoryIds(
  ctx: QueryCtx,
  rootId: Id<"categories">,
): Promise<Id<"categories">[]> {
  const include = new Set<Id<"categories">>([rootId]);
  let frontier: Id<"categories">[] = [rootId];
  while (frontier.length) {
    const children = await Promise.all(
      frontier.map((id) =>
        ctx.db
          .query("categories")
          .withIndex("by_parent_order", (q) => q.eq("parentId", id))
          .collect(),
      ),
    );
    const next: Id<"categories">[] = [];
    for (const c of children.flat()) {
      if (!include.has(c._id)) {
        include.add(c._id);
        next.push(c._id);
      }
    }
    frontier = next;
  }
  return [...include];
}

export type ListActiveArgs = {
  categoryId?: Id<"categories">;
  search?: string;
  sort?: "relevance" | "price_asc" | "price_desc" | "newest";
  limit?: number;
};

type ActiveScope = { active: true; hidden: false };

function activeCategoryQuery(ctx: QueryCtx, categoryId: Id<"categories">, index: "by_category_active_hidden_order" | "by_category_active_hidden_created") {
  const scope: ActiveScope = { active: true, hidden: false };
  return ctx.db
    .query("products")
    .withIndex(index, (q) =>
      q.eq("categoryId", categoryId).eq("active", scope.active).eq("hidden", scope.hidden),
    );
}

function activeQuery(ctx: QueryCtx, index: "by_active_hidden_order" | "by_active_hidden_created") {
  const scope: ActiveScope = { active: true, hidden: false };
  return ctx.db
    .query("products")
    .withIndex(index, (q) => q.eq("active", scope.active).eq("hidden", scope.hidden));
}

/** Produtos ativos do catálogo (mesma regra de `products.listActive`). */
export async function readActiveProducts(
  ctx: QueryCtx,
  { categoryId, search, sort, limit }: ListActiveArgs,
): Promise<Doc<"products">[]> {
  const max = clampLimit(limit, 60, MAX_ACTIVE_LIMIT);
  if (max === 0) return [];
  const mode = sort ?? "relevance";

  if (categoryId) {
    const include = await collectDescendantCategoryIds(ctx, categoryId);
    if (search) {
      const perCategory = await Promise.all(
        include.map((id) => activeCategoryQuery(ctx, id, "by_category_active_hidden_order").collect()),
      );
      return applySearchAndSort(perCategory.flat(), search, mode, max);
    }
    if (mode === "newest") {
      const perCategory = await Promise.all(
        include.map((id) =>
          activeCategoryQuery(ctx, id, "by_category_active_hidden_created").order("desc").take(max),
        ),
      );
      return perCategory.flat().sort((a, b) => b.createdAt - a.createdAt).slice(0, max);
    }
    if (mode === "price_asc" || mode === "price_desc") {
      const perCategory = await Promise.all(
        include.map((id) => activeCategoryQuery(ctx, id, "by_category_active_hidden_order").collect()),
      );
      return applySearchAndSort(perCategory.flat(), undefined, mode, max);
    }
    // relevância/ordem: o top `max` global vem do top `max` de cada categoria
    const perCategory = await Promise.all(
      include.map((id) => activeCategoryQuery(ctx, id, "by_category_active_hidden_order").take(max)),
    );
    return applySearchAndSort(perCategory.flat(), undefined, mode, max);
  }

  if (search) {
    const all = await activeQuery(ctx, "by_active_hidden_order").collect();
    return applySearchAndSort(all, search, mode, max);
  }
  if (mode === "newest") {
    return await activeQuery(ctx, "by_active_hidden_created").order("desc").take(max);
  }
  if (mode === "price_asc" || mode === "price_desc") {
    const all = await activeQuery(ctx, "by_active_hidden_order").collect();
    return applySearchAndSort(all, undefined, mode, max);
  }
  const top = await activeQuery(ctx, "by_active_hidden_order").take(max);
  return applySearchAndSort(top, undefined, mode, max);
}

/** Cartões compactos do catálogo (mesma regra de `readActiveProducts`). */
export async function readActiveProductCards(
  ctx: QueryCtx,
  args: ListActiveArgs,
): Promise<ProductCardView[]> {
  return await toProductCards(ctx, await readActiveProducts(ctx, args));
}

export type ListActivePaginatedArgs = {
  paginationOpts: PaginationOptions;
  categoryId?: Id<"categories">;
  sort?: "relevance" | "newest";
};

/**
 * Paginação por cursor do catálogo ativo (cartões compactos).
 * `categoryId` aqui é a categoria exata; subcategorias continuam cobertas por
 * `listActive` / `getCategoryPage`.
 */
export async function readActiveProductsPaginated(
  ctx: QueryCtx,
  { paginationOpts, categoryId, sort }: ListActivePaginatedArgs,
): Promise<PaginationResult<ProductCardView>> {
  const newest = sort === "newest";
  const query = categoryId
    ? activeCategoryQuery(
        ctx,
        categoryId,
        newest ? "by_category_active_hidden_created" : "by_category_active_hidden_order",
      )
    : activeQuery(ctx, newest ? "by_active_hidden_created" : "by_active_hidden_order");
  if (newest) query.order("desc");
  const result = await query.paginate(paginationOpts);
  return { ...result, page: await toProductCards(ctx, result.page) };
}

/** Seções da home que mostram lista de produtos (mesmos nomes do editor). */
export type HomeProductList = "featured" | "promo" | "popular" | "newest";

/**
 * Seleciona os produtos de uma seção da home a partir de uma lista já lida.
 * Mantida para testes/compatibilidade; as queries usam `readHomeSectionProducts`.
 */
export function selectHomeProducts<T extends {
  hidden?: boolean;
  featured?: boolean;
  popular?: boolean;
  order: number;
  salesCount: number;
  createdAt: number;
  priceCents: number;
  compareAtPriceCents?: number;
}>(all: T[], list: HomeProductList, limit = 8): T[] {
  const visible = all.filter((p) => !p.hidden);
  let picked: T[];
  switch (list) {
    case "featured":
      picked = visible.filter((p) => p.featured).sort((a, b) => a.order - b.order);
      break;
    case "promo":
      picked = visible
        .filter(
          (p) => p.compareAtPriceCents !== undefined && p.compareAtPriceCents > p.priceCents,
        )
        .sort((a, b) => b.createdAt - a.createdAt);
      break;
    case "popular":
      picked = visible.filter((p) => p.popular).sort((a, b) => b.salesCount - a.salesCount);
      break;
    default:
      picked = [...visible].sort((a, b) => b.createdAt - a.createdAt);
  }
  return picked.slice(0, Math.max(0, limit));
}

/** Produtos de uma seção da home usando índice + `.take(limit)`. */
export async function readHomeSectionProducts(
  ctx: QueryCtx,
  list: HomeProductList,
  limit: number,
): Promise<ProductCardView[]> {
  const max = clampLimit(limit, 8, 60);
  if (max === 0) return [];
  let rows: Doc<"products">[];
  switch (list) {
    case "featured":
      rows = await ctx.db
        .query("products")
        .withIndex("by_active_featured_hidden_order", (q) =>
          q.eq("active", true).eq("featured", true).eq("hidden", false),
        )
        .take(max);
      break;
    case "popular":
      rows = await ctx.db
        .query("products")
        .withIndex("by_active_popular_hidden_sales", (q) =>
          q.eq("active", true).eq("popular", true).eq("hidden", false),
        )
        .order("desc")
        .take(max);
      break;
    case "promo": {
      const candidates = await activeQuery(ctx, "by_active_hidden_order").collect();
      rows = candidates
        .filter((p) => p.compareAtPriceCents !== undefined && p.compareAtPriceCents > p.priceCents)
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, max);
      break;
    }
    default:
      rows = await activeQuery(ctx, "by_active_hidden_created").order("desc").take(max);
  }
  return await toProductCards(ctx, rows);
}

export type ProductPageCore = {
  product: Doc<"products">;
  variants: Doc<"productVariants">[];
  category: Doc<"categories"> | null;
};

/** Produto ativo por slug + suas variações ativas (regra de `products.getBySlug`). */
export async function readProductBySlug(
  ctx: QueryCtx,
  slug: string,
): Promise<ProductPageCore | null> {
  const product = await ctx.db
    .query("products")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .first();
  if (!product || !product.active || product.hidden) return null;
  const variants = (
    await ctx.db
      .query("productVariants")
      .withIndex("by_product", (q) => q.eq("productId", product._id))
      .collect()
  )
    .filter((v) => v.active)
    .sort((a, b) => a.order - b.order);
  const category = product.categoryId ? await ctx.db.get(product.categoryId) : null;
  return { product, variants, category };
}

/** Produtos relacionados (cartões compactos, índice por categoria/ordem). */
export async function readRelatedProducts(
  ctx: QueryCtx,
  {
    productId,
    categoryId,
    limit,
  }: { productId: Id<"products">; categoryId?: Id<"categories">; limit?: number },
): Promise<ProductCardView[]> {
  const max = clampLimit(limit, 4, 24);
  if (max === 0) return [];
  const base = categoryId
    ? activeCategoryQuery(ctx, categoryId, "by_category_active_hidden_order")
    : activeQuery(ctx, "by_active_hidden_order");
  const rows = (await base.take(max + 1))
    .filter((p) => p._id !== productId)
    .slice(0, max);
  return await toProductCards(ctx, rows);
}

/** Categoria ativa por slug (ou null). */
export async function readCategoryBySlug(
  ctx: QueryCtx,
  slug: string,
): Promise<Doc<"categories"> | null> {
  const category = await ctx.db
    .query("categories")
    .withIndex("by_slug", (q) => q.eq("slug", slug))
    .first();
  if (!category || !category.active) return null;
  return category;
}
