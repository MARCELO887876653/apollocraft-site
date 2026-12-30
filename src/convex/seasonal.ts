import { internalMutation } from "./_generated/server";

/** Tira do ar kits e cupom de Natal. Não apaga: dá para reativar no painel. */
export const retireNatal = internalMutation({
  args: {},
  handler: async (ctx) => {
    const products = await ctx.db.query("products").collect();
    let productsHidden = 0;
    for (const product of products) {
      if (!/natal/i.test(product.name)) continue;
      if (!product.active && product.hidden) continue;
      await ctx.db.patch(product._id, { active: false, hidden: true });
      productsHidden += 1;
    }

    const coupons = await ctx.db.query("coupons").collect();
    let couponsOff = 0;
    for (const coupon of coupons) {
      if (coupon.code.trim().toUpperCase() !== "NATAL" || !coupon.active) continue;
      await ctx.db.patch(coupon._id, { active: false });
      couponsOff += 1;
    }

    return { productsHidden, couponsOff };
  },
});
