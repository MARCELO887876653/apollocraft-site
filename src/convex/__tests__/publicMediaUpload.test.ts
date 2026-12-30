import { convexTest } from "convex-test";
import { afterEach, expect, test, vi } from "vitest";
import { api } from "../_generated/api";
import schema from "../schema";

const modules = import.meta.glob(["../**/*.ts", "!../**/*.test.ts"]);
type T = ReturnType<typeof convexTest>;
const now = Date.UTC(2026, 11, 7, 12);
const day = Date.UTC(2026, 11, 7);
const month = Date.UTC(2026, 11, 1);
const dayKey = "public-media:global:utc-day";
const monthKey = "public-media:global:utc-month";

afterEach(() => vi.restoreAllMocks());

async function user(
  t: T,
  role?: "owner" | "admin" | "manager",
  active = true,
) {
  return t.withIdentity(
    await t.run(async (ctx) => {
      const email = `${role ?? "customer"}-${crypto.randomUUID()}@example.test`;
      const subject = await ctx.db.insert("users", { email });
      if (role) {
        await ctx.db.insert("adminUsers", {
          email,
          userId: subject,
          name: role,
          role,
          permissions: [],
          active,
          createdAt: now,
        });
      }
      return { subject };
    }),
  );
}

const call = api.files.reservePublicMediaUpload;

test("only active owner and admin sessions can reserve", async () => {
  const t = convexTest(schema, modules);
  expect((await t.mutation(call, {})).status).toBe("forbidden");
  for (const [role, active] of [
    [undefined, true],
    ["manager", true],
    ["admin", false],
  ] as const) {
    expect((await (await user(t, role, active)).mutation(call, {})).status).toBe("forbidden");
  }
  expect(await t.run((ctx) => ctx.db.query("rateLimits").collect())).toEqual([]);
  for (const role of ["owner", "admin"] as const) {
    expect((await (await user(t, role)).mutation(call, {})).status).toBe("allowed");
  }
});

test.each([
  [99, 2998],
  [98, 2999],
  [99, 2999],
])(
  "concurrent administrators share daily %i and monthly %i counters atomically",
  async (daily, monthly) => {
    vi.spyOn(Date, "now").mockReturnValue(now);
    const t = convexTest(schema, modules);
    await t.run(async (ctx) => {
      await ctx.db.insert("rateLimits", { key: dayKey, windowStart: day, count: daily });
      await ctx.db.insert("rateLimits", { key: monthKey, windowStart: month, count: monthly });
    });
    const admins = await Promise.all([user(t, "owner"), user(t, "admin"), user(t, "admin")]);
    const results = await Promise.all(admins.map((admin) => admin.mutation(call, {})));
    expect(results.map((x) => x.status).sort()).toEqual(["allowed", "limited", "limited"]);
    const rows = await t.run((ctx) => ctx.db.query("rateLimits").collect());
    expect(rows.find((x) => x.key === dayKey)?.count).toBe(daily + 1);
    expect(rows.find((x) => x.key === monthKey)?.count).toBe(monthly + 1);
  },
);

test("calendar day resets independently; calendar month resets both", async () => {
  const clock = vi.spyOn(Date, "now").mockReturnValue(now);
  const t = convexTest(schema, modules);
  const admin = await user(t, "admin");
  await t.run(async (ctx) => {
    await ctx.db.insert("rateLimits", { key: dayKey, windowStart: day - 86_400_000, count: 100 });
    await ctx.db.insert("rateLimits", { key: monthKey, windowStart: month, count: 2999 });
  });
  expect((await admin.mutation(call, {})).status).toBe("allowed");
  clock.mockReturnValue(now + 86_400_000);
  expect((await admin.mutation(call, {})).status).toBe("limited");
  clock.mockReturnValue(Date.UTC(2027, 0, 1));
  expect((await admin.mutation(call, {})).status).toBe("allowed");
  const rows = await t.run((ctx) => ctx.db.query("rateLimits").collect());
  expect(rows.find((x) => x.key === dayKey)?.count).toBe(1);
  expect(rows.find((x) => x.key === monthKey)?.count).toBe(1);
});

test("preserves retired hashes and only releases the matching upload lease", async () => {
  vi.stubEnv("CONVEX_SITE_URL", "https://expert-peacock-641.convex.site");
  try {
    const t = convexTest(schema, modules);
    const admin = await user(t, "admin");
    const call = api.files.managePreviewMediaObject;
    const retired = "a".repeat(64);
    const hash = "b".repeat(64);
    const lease = crypto.randomUUID();
    await t.run((ctx) => ctx.db.insert("mediaDeletionLocks", {
      key: `production:${retired}`, state: "retired",
    }));
    expect(await admin.mutation(call, { hash: retired, action: "beginUpload", lease })).toEqual({ status: "retired" });
    expect(await admin.mutation(call, { hash, action: "retire" })).toEqual({ status: "disabled" });
    expect(await t.mutation(call, { hash, action: "beginUpload", lease })).toEqual({ status: "forbidden" });
    expect(await admin.mutation(call, { hash, action: "beginUpload", lease })).toEqual({ status: "allowed" });
    expect(await admin.mutation(call, { hash, action: "beginUpload", lease })).toEqual({ status: "busy" });
    expect(await admin.mutation(call, { hash, action: "finishUpload", lease: crypto.randomUUID() })).toEqual({ status: "busy" });
    expect(await admin.mutation(call, { hash, action: "finishUpload", lease })).toEqual({ status: "allowed" });
    const rows = await t.run((ctx) => ctx.db.query("mediaDeletionLocks").collect());
    expect(rows.map(({ state }) => state)).toEqual(["retired"]);
  } finally {
    vi.unstubAllEnvs();
  }
});
