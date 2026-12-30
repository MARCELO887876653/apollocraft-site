import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import { api } from "../_generated/api";
import schema from "../schema";

const modules = import.meta.glob(["../**/*.ts", "!../**/*.test.ts"]);

test("product editors can select categories without rights to manage them", async () => {
  const t = convexTest(schema, modules);
  const { userId, first, second } = await t.run(async (ctx) => {
    const email = "products-only@example.test";
    const userId = await ctx.db.insert("users", { email });
    await ctx.db.insert("adminUsers", {
      email,
      name: "Editor",
      active: true,
      userId,
      role: "custom",
      permissions: ["products.manage"],
      createdAt: 1,
    });
    const second = await ctx.db.insert("categories", {
      name: "Segunda",
      slug: "segunda",
      active: true,
      order: 2,
      createdAt: 1,
      updatedAt: 1,
    });
    const first = await ctx.db.insert("categories", {
      name: "Primeira",
      slug: "primeira",
      active: false,
      order: 1,
      createdAt: 1,
      updatedAt: 1,
    });
    return { userId, first, second };
  });
  const editor = t.withIdentity({ subject: userId });
  await expect(
    t.query(api.categories.listForProductEditor, {}),
  ).rejects.toThrow();
  expect(await editor.query(api.categories.listForProductEditor, {})).toEqual([
    { _id: first, name: "Primeira" },
    { _id: second, name: "Segunda" },
  ]);
  await expect(editor.query(api.categories.listAll, {})).rejects.toThrow(
    "categories.manage",
  );
});
