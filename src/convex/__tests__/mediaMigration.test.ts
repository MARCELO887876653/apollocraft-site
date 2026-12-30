import { convexTest } from "convex-test";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api } from "../_generated/api";
import schema from "../schema";

const modules = import.meta.glob(["../**/*.ts", "!../**/*.test.ts"]);
const origin = "https://expert-peacock-641.convex.cloud";
const oldUrl = origin + "/api/storage/test-image";
const newUrl =
  "https://media.apolloshop.online/public/images/" + "a".repeat(64) + ".webp";

beforeEach(() =>
  vi.stubEnv("CONVEX_SITE_URL", "https://expert-peacock-641.convex.site"),
);
afterEach(() => vi.unstubAllEnvs());

async function fixture() {
  const t = convexTest(schema, modules);
  const ids = await t.run(async (ctx) => {
    const email = "admin@example.test";
    const subject = await ctx.db.insert("users", { email });
    await ctx.db.insert("adminUsers", {
      email,
      userId: subject,
      name: "Admin",
      role: "admin",
      permissions: [],
      active: true,
      createdAt: 1,
    });
    const banner = await ctx.db.insert("banners", {
      position: "hero",
      active: true,
      createdAt: 1,
      imageDesktop: oldUrl,
      imageMobile: oldUrl,
      buttonUrl: oldUrl,
    });
    const settings = await ctx.db.insert("settings", {
      key: "store",
      updatedAt: 1,
      value: {
        logoUrl: oldUrl,
        seo: { ogImage: oldUrl, ogImageAnimated: true },
      },
    });
    await ctx.db.insert("settings", {
      key: "integration",
      value: { logoUrl: oldUrl },
      updatedAt: 1,
    });
    return { subject, banner, settings };
  });
  return { t, admin: t.withIdentity({ subject: ids.subject }), ...ids };
}

test("inventory is admin-only and paginates public media fields", async () => {
  const { t, admin, settings } = await fixture();
  const args = {
    table: "settings",
    paginationOpts: { numItems: 1, cursor: null },
  } as const;
  await expect(
    t.query(api.mediaMigration.listReferences, args),
  ).rejects.toThrow("Acesso restrito");

  const page = await admin.query(api.mediaMigration.listReferences, args);
  const next = await admin.query(api.mediaMigration.listReferences, {
    ...args,
    paginationOpts: { numItems: 1, cursor: page.continueCursor },
  });
  expect(page.entries).toEqual([
    { id: settings, urls: [oldUrl], referenceCount: 1 },
  ]);
  expect(next.entries).toEqual([]);
  expect(next.isDone).toBe(true);
});

test("replaces only current image references and audits once when retried", async () => {
  const { t, admin, banner, settings } = await fixture();
  const args = { id: banner, oldUrl, newUrl };
  await expect(
    t.mutation(api.mediaMigration.replaceReference, args),
  ).rejects.toThrow("Acesso restrito");
  await expect(
    admin.mutation(api.mediaMigration.replaceReference, {
      ...args,
      newUrl: newUrl.replace("media.", "media-preview."),
    }),
  ).rejects.toThrow("Origem ou destino");
  await expect(
    admin.mutation(api.mediaMigration.replaceReference, {
      ...args,
      oldUrl: oldUrl.replace("expert-peacock-641", "quiet-rabbit-169"),
    }),
  ).rejects.toThrow("Origem ou destino");

  expect(
    await admin.mutation(api.mediaMigration.replaceReference, args),
  ).toMatchObject({ changed: 2 });
  expect(
    await admin.mutation(api.mediaMigration.replaceReference, args),
  ).toEqual({ changed: 0 });
  expect(
    await admin.mutation(api.mediaMigration.replaceReference, {
      ...args,
      id: settings,
    }),
  ).toMatchObject({ changed: 1 });

  const result = await t.run(async (ctx) => ({
    banner: await ctx.db.get(banner),
    settings: await ctx.db.get(settings),
    audit: await ctx.db.query("auditLogs").collect(),
  }));
  expect(result.banner).toMatchObject({
    imageDesktop: newUrl,
    imageMobile: newUrl,
    buttonUrl: oldUrl,
  });
  expect(result.settings?.value).toEqual({
    logoUrl: newUrl,
    seo: { ogImage: oldUrl, ogImageAnimated: true },
  });
  expect(result.audit.map(({ action }) => action)).toEqual(
    Array(2).fill("media.migration.replace"),
  );
});

test("preview product rollback restores the exact gallery and refuses concurrent changes", async () => {
  vi.stubEnv("CONVEX_SITE_URL", "https://quiet-rabbit-169.convex.site");
  const { t, admin } = await fixture();
  const oldUrl = "https://quiet-rabbit-169.convex.cloud/api/storage/test-image";
  const newUrl =
    "https://media-preview.apolloshop.online/public/images/" +
    "a".repeat(64) +
    ".webp";
  const id = await t.run((ctx) =>
    ctx.db.insert("products", {
      name: "Sample",
      slug: "sample",
      image: oldUrl,
      images: [newUrl, oldUrl],
      tags: [],
      benefits: [],
      delivery: { type: "none", showToCustomer: false },
      priceCents: 100,
      stock: 1,
      unlimitedStock: false,
      active: true,
      featured: false,
      popular: false,
      hidden: false,
      minQty: 1,
      maxQty: 1,
      salesCount: 0,
      order: 0,
      createdAt: 1,
      updatedAt: 1,
    }),
  );
  expect(
    await admin.query(api.mediaMigration.getProductReferences, { ids: [id] }),
  ).toEqual([{ id, urls: [oldUrl], referenceCount: 2 }]);
  const replacement = await admin.mutation(
    api.mediaMigration.replaceReference,
    { id, oldUrl, newUrl },
  );
  expect(replacement.changed).toBe(2);
  if (!replacement.auditId) throw new Error("Missing audit record");
  const args = { auditId: replacement.auditId };
  await t.run((ctx) =>
    ctx.db.patch(id, { images: [newUrl, "https://example.test/updated"] }),
  );
  await expect(
    admin.mutation(api.mediaMigration.rollbackPreviewProduct, args),
  ).rejects.toThrow("As imagens mudaram");
  await t.run((ctx) => ctx.db.patch(id, { images: [newUrl, newUrl] }));
  expect(
    await admin.mutation(api.mediaMigration.rollbackPreviewProduct, args),
  ).toEqual({ status: "restored" });
  expect(
    await admin.mutation(api.mediaMigration.rollbackPreviewProduct, args),
  ).toEqual({ status: "already_restored" });
  expect(await t.run((ctx) => ctx.db.get(id))).toMatchObject({
    image: oldUrl,
    images: [newUrl, oldUrl],
  });
});

test("batches are atomic and restore the recorded image fields in production", async () => {
  const { t, admin, banner, settings } = await fixture();
  const batch = crypto.randomUUID();
  const replacements = [
    { id: banner, oldUrl, newUrl },
    { id: settings, oldUrl, newUrl },
  ];
  await expect(
    admin.mutation(api.mediaMigration.applyBatch, {
      batch,
      replacements: [
        replacements[0],
        { ...replacements[1], oldUrl: oldUrl + "-missing" },
      ],
    }),
  ).rejects.toThrow("referências mudou");
  expect(await t.run((ctx) => ctx.db.get(banner))).toMatchObject({
    imageDesktop: oldUrl,
    imageMobile: oldUrl,
  });
  const applied = await admin.mutation(api.mediaMigration.applyBatch, {
    batch,
    replacements,
  });
  expect(applied.map(({ changed }) => changed)).toEqual([2, 1]);
  expect(
    await admin.mutation(api.mediaMigration.applyBatch, {
      batch,
      replacements,
    }),
  ).toEqual(applied);
  expect(
    await admin.mutation(api.mediaMigration.rollbackBatch, { batch }),
  ).toEqual({ restored: 3 });
  expect(
    await admin.mutation(api.mediaMigration.rollbackBatch, { batch }),
  ).toEqual({ restored: 0 });
  await expect(
    admin.mutation(api.mediaMigration.applyBatch, { batch, replacements }),
  ).rejects.toThrow("encerrado");
  expect(await t.run((ctx) => ctx.db.get(banner))).toMatchObject({
    imageDesktop: oldUrl,
    imageMobile: oldUrl,
  });
  expect((await t.run((ctx) => ctx.db.get(settings)))?.value).toEqual({
    logoUrl: oldUrl,
    seo: { ogImage: oldUrl, ogImageAnimated: true },
  });
});
