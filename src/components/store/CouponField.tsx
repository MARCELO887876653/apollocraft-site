import { useEffect, useRef, useState } from "react";
import { useConvex } from "convex/react";
import { Ticket } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useCart } from "@/lib/cart";

export function CouponField({ email }: { email?: string }) {
  const cart = useCart();
  const convex = useConvex();
  const [code, setCode] = useState(cart.coupon ?? "");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef<AbortController | null>(null);
  const applied = cart.coupon !== null && cart.couponDiscountCents !== undefined;

  useEffect(() => () => pending.current?.abort(), []);

  async function applyCoupon() {
    if (pending.current || code.trim().length < 3 || cart.items.length === 0) return;
    const attempt = new AbortController();
    pending.current = attempt;
    const items = cart.items;
    setChecking(true);
    setError(null);
    try {
      const result = await convex.query(api.coupons.validate, {
        code: code.trim(),
        email: email || undefined,
        items: items.map(({ productId, variantId, quantity }) => ({
          productId: productId as Id<"products">,
          variantId: variantId as Id<"productVariants"> | undefined,
          quantity,
        })),
      });
      if (attempt.signal.aborted) return;
      if (result.ok) {
        cart.setCoupon(result.code, result.discount, items);
        toast.success(`Cupom ${result.code} aplicado!`);
      } else {
        cart.setCoupon(null, undefined, items);
        setError(result.error);
      }
    } catch {
      if (!attempt.signal.aborted) setError("Não foi possível validar o cupom. Tente novamente.");
    } finally {
      pending.current = null;
      if (!attempt.signal.aborted) setChecking(false);
    }
  }

  return (
    <>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Input
          aria-label="Cupom de desconto"
          placeholder="Digite seu cupom de desconto"
          value={code}
          autoCapitalize="characters"
          autoComplete="off"
          disabled={checking}
          onChange={(event) => {
            setCode(event.target.value.toUpperCase());
            setError(null);
            if (cart.coupon) cart.setCoupon(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !applied) {
              event.preventDefault();
              void applyCoupon();
            }
          }}
          className="h-12 flex-1 rounded-2xl bg-muted/40 px-5 text-base placeholder:text-muted-foreground"
        />
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            if (!applied) {
              void applyCoupon();
              return;
            }
            setCode("");
            setError(null);
            cart.setCoupon(null);
          }}
          disabled={checking || (!applied && code.trim().length < 3)}
          className="h-12 rounded-2xl border-border bg-card px-6 text-base font-bold"
        >
          <Ticket className="mr-2 size-4.5" />
          {applied ? "Remover" : checking ? "Conferindo" : "Aplicar"}
        </Button>
      </div>
      {error && <p role="alert" className="mt-2 text-xs text-red-500">{error}</p>}
    </>
  );
}
