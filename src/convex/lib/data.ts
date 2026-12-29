import { QueryCtx, MutationCtx } from "../_generated/server";
import { Doc, Id } from "../_generated/dataModel";

// ─────────────────────────────────────────────────────────────
// Helpers de dados compartilhados entre funções Convex
// ─────────────────────────────────────────────────────────────

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/** Lê um documento de configuração por chave. */
export async function getSetting<T = unknown>(
  ctx: QueryCtx,
  key: string,
): Promise<T | null> {
  const doc = await ctx.db
    .query("settings")
    .withIndex("by_key", (q) => q.eq("key", key))
    .first();
  return (doc?.value as T) ?? null;
}

export async function setSetting(
  ctx: MutationCtx,
  key: string,
  value: unknown,
) {
  const doc = await ctx.db
    .query("settings")
    .withIndex("by_key", (q) => q.eq("key", key))
    .first();
  const updatedAt = Date.now();
  if (doc) {
    await ctx.db.patch(doc._id, { value, updatedAt });
  } else {
    await ctx.db.insert("settings", { key, value, updatedAt });
  }
}

// ─── Defaults (usados como fallback caso a config não exista) ───

export const DEFAULT_STORE = {
  name: "ApolloCraft Shop",
  description: "A loja definitiva para VIPs, cash e upgrades do seu servidor — entrega automática 24/7.",
  logoUrl: "",
  faviconUrl: "",
  currency: "BRL",
  email: "",
  serverIp: "",
  discord: "",
  whatsapp: "",
  instagram: "",
  twitter: "",
  youtube: "",
  maintenance: {
    enabled: false,
    title: "Estamos em manutenção",
    message: "Voltaremos em breve com novidades!",
    eta: "",
  },
  checkoutFields: [
    { key: "name", label: "Nome completo", enabled: true, required: true },
    { key: "email", label: "E-mail", enabled: true, required: true },
    { key: "discord", label: "Discord", enabled: true, required: false },
    { key: "minecraftNick", label: "Nickname do Minecraft", enabled: true, required: false },
    { key: "phone", label: "Telefone", enabled: false, required: false },
    { key: "uuid", label: "UUID do Minecraft", enabled: false, required: false },
  ],
  seo: {
    title: "ApolloCraft Shop — Loja Oficial",
    description: "Compre VIPs, cash e upgrades com entrega automática e pagamento seguro via PIX.",
    ogImage: "",
    ogImageAnimated: false,
    siteName: "ApolloCraft Shop",
    themeColor: "#0b1017",
    canonical: "",
  },
};

/** Nomes/textos padrão antigos. Só estes valores exatos são renomeados — texto editado no painel fica. */
export const LEGACY_STORE_NAMES = ["NexaStore", "Loja", "ApolloCraft", "RubyCraft", "Apollo Craft"] as const;
export const LEGACY_SEO_TITLES = ["ApolloCraft — Loja Oficial", "Apollo Craft — Loja Oficial"] as const;
export const LEGACY_SITE_NAMES = ["NexaStore", "Loja", "ApolloCraft", "RubyCraft", "Apollo Craft"] as const;
export const LEGACY_FOOTER_ABOUT =
  "Apollo Craft — sua loja de confiança com entrega automática e pagamento seguro via PIX.";

export function brandRenamePending(
  store: { name?: string; seo?: { title?: string; siteName?: string } } | null | undefined,
  footer?: { about?: string } | null,
) {
  const names: readonly string[] = LEGACY_STORE_NAMES;
  const titles: readonly string[] = LEGACY_SEO_TITLES;
  const sites: readonly string[] = LEGACY_SITE_NAMES;
  return (
    names.includes(store?.name ?? "") ||
    titles.includes(store?.seo?.title ?? "") ||
    sites.includes(store?.seo?.siteName ?? "") ||
    footer?.about === LEGACY_FOOTER_ABOUT
  );
}

/** Tema dark permanente da ApolloCraft Shop (estilo vitrine escura, azul gelo/ciano, CTA branco). */
export const DEFAULT_THEME = {
  primary: "#38bdf8",
  primaryForeground: "#06121a",
  secondary: "#151c28",
  secondaryForeground: "#e6f0fa",
  background: "#0b1017",
  foreground: "#eaf2fb",
  card: "#121926",
  border: "#243040",
  radius: 14,
  font: "Inter",
  darkMode: true,
};

export const DEFAULT_HOMEPAGE = [
  { id: "hero", type: "hero", enabled: true, config: {} },
  { id: "categories", type: "categories", enabled: true, config: {} },
  { id: "benefits", type: "benefits", enabled: true, config: {} },
  { id: "server", type: "server", enabled: true, config: {} },
  { id: "top3", type: "top3", enabled: true, config: { title: "Top 3 compradores" } },
  { id: "faq", type: "faq", enabled: true, config: { title: "Perguntas frequentes" } },
];

/** Garante que as configurações existam (idempotente). */
export async function ensureDefaults(ctx: MutationCtx) {
  const defaults: Array<[string, unknown]> = [
    ["store", DEFAULT_STORE],
    ["theme", DEFAULT_THEME],
    ["homepage", DEFAULT_HOMEPAGE],      [
        "menu",
        [
          { label: "Início", url: "/", newTab: false },
          { label: "Categorias", url: "/categorias", newTab: false },
        ],
      ],      [
        "footer",
        {
          about: "ApolloCraft Shop — sua loja de confiança com entrega automática e pagamento seguro via PIX.",
          columns: [{ title: "Institucional", links: [{ label: "Termos de uso", url: "/p/termos" }, { label: "Privacidade", url: "/p/privacidade" }] }],
          copyright: "",
        },
      ],
  ];
  for (const [key, value] of defaults) {
    const existing = await getSetting(ctx, key);
    if (existing === null) await setSetting(ctx, key, value);
  }
}

const ORDER_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Gera número de pedido único (checa colisão no banco). */
export async function generateOrderNumber(ctx: MutationCtx): Promise<string> {
  for (let i = 0; i < 10; i++) {
    let n = "#";
    for (let j = 0; j < 8; j++) {
      n += ORDER_ALPHABET[Math.floor(Math.random() * ORDER_ALPHABET.length)];
    }
    const existing = await ctx.db
      .query("orders")
      .withIndex("by_number", (q) => q.eq("number", n))
      .first();
    if (!existing) return n;
  }
  throw new Error("Não foi possível gerar um número de pedido");
}

export function generateToken(bytes = 24): string {
  const arr = new Uint8Array(bytes);
  crypto.getRandomValues(arr);
  return Array.from(arr, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Contador de rate limit por janela deslizante simples. Retorna true se permitido. */
export async function checkRateLimit(
  ctx: MutationCtx,
  key: string,
  max: number,
  windowMs: number,
): Promise<boolean> {
  const now = Date.now();
  const doc = await ctx.db
    .query("rateLimits")
    .withIndex("by_key", (q) => q.eq("key", key))
    .first();
  if (!doc || now - doc.windowStart > windowMs) {
    if (doc) await ctx.db.patch(doc._id, { windowStart: now, count: 1 });
    else await ctx.db.insert("rateLimits", { key, windowStart: now, count: 1 });
    return true;
  }
  if (doc.count >= max) return false;
  await ctx.db.patch(doc._id, { count: doc.count + 1 });
  return true;
}

/**
 * Payload PIX de um pedido (QR Code, copia-e-cola e link do boleto).
 *
 * O QR Code é uma imagem em base64 e pesava 78% do documento do pedido
 * (medido na base real: 65 KB de 91 KB). Ele mora em `orderPix`, lido só pela
 * tela de status do pedido; pedidos gerados antes dessa separação ainda têm os
 * campos no próprio documento e continuam funcionando por este fallback.
 */
export async function readOrderPix(
  ctx: QueryCtx,
  order: Doc<"orders">,
): Promise<{
  pixQrCode?: string;
  pixQrCodeBase64?: string;
  pixTicketUrl?: string;
}> {
  const row = await ctx.db
    .query("orderPix")
    .withIndex("by_order", (q) => q.eq("orderId", order._id))
    .first();
  return {
    pixQrCode: row?.pixQrCode ?? order.pixQrCode,
    pixQrCodeBase64: row?.pixQrCodeBase64 ?? order.pixQrCodeBase64,
    pixTicketUrl: row?.pixTicketUrl ?? order.pixTicketUrl,
  };
}

export type Product = Doc<"products">;
export type ProductVariant = Doc<"productVariants">;
export type Category = Doc<"categories">;
export type Order = Doc<"orders">;
