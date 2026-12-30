import { api } from "@/convex/_generated/api";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export interface CartItem {
  productId: string;
  variantId?: string;
  /** Página do produto. Itens antigos do carrinho podem não ter. */
  slug?: string;
  name: string;
  variantName?: string;
  image?: string;
  unitPriceCents: number;
  quantity: number;
  minQty?: number;
  maxQty?: number;
}

interface CartContextValue {
  items: CartItem[];
  coupon: string | null;
  couponDiscountCents?: number;
  add: (item: CartItem) => void;
  remove: (productId: string, variantId?: string) => void;
  setQuantity: (productId: string, variantId: string | undefined, quantity: number) => void;
  setCoupon: (code: string | null, discountCents?: number, expectedItems?: CartItem[]) => void;
  fillSlugs: (byId: Record<string, string>) => void;
  clear: () => void;
  subtotalCents: number;
  totalCount: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "apollocraft-shop-cart";
const LEGACY_STORAGE_KEY = "nexastore-cart";

interface Stored {
  items: CartItem[];
  coupon: string | null;
  couponDiscountCents?: number;
}

function load(): Stored {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return { items: [], coupon: null };
    const parsed = JSON.parse(raw) as Stored;
    const items = Array.isArray(parsed.items) ? parsed.items : [];
    return {
      items: items.map((i) => ({
        ...i,
        quantity: Math.max(
          1,
          Math.min(Number(i.quantity) || 1, i.maxQty && i.maxQty > 0 ? i.maxQty : 99),
        ),
      })),
      coupon: parsed.coupon ?? null,
      couponDiscountCents: typeof parsed.couponDiscountCents === "number" &&
        Number.isSafeInteger(parsed.couponDiscountCents) && parsed.couponDiscountCents >= 0
        ? parsed.couponDiscountCents
        : undefined,
    };
  } catch {
    return { items: [], coupon: null };
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Stored>(() => load());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // storage cheio/indisponível — carrinho segue em memória
    }
  }, [state]);

  const add = useCallback((item: CartItem) => {
    setState((s) => {
      const idx = s.items.findIndex(
        (i) => i.productId === item.productId && i.variantId === item.variantId,
      );
      if (idx >= 0) {
        const items = [...s.items];
        const max = items[idx].maxQty && items[idx].maxQty > 0 ? items[idx].maxQty : 99;
        items[idx] = {
          ...items[idx],
          slug: item.slug ?? items[idx].slug,
          quantity: Math.max(1, Math.min(items[idx].quantity + Math.max(1, item.quantity), max)),
        };
        return { ...s, items, couponDiscountCents: undefined };
      }
      const maxNew = item.maxQty && item.maxQty > 0 ? item.maxQty : 99;
      return {
        ...s,
        couponDiscountCents: undefined,
        items: [...s.items, { ...item, quantity: Math.min(Math.max(1, item.quantity), maxNew) }],
      };
    });
  }, []);

  const remove = useCallback((productId: string, variantId?: string) => {
    setState((s) => ({
      ...s,
      couponDiscountCents: undefined,
      items: s.items.filter((i) => !(i.productId === productId && i.variantId === variantId)),
    }));
  }, []);

  const setQuantity = useCallback(
    (productId: string, variantId: string | undefined, quantity: number) => {
      setState((s) => ({
        ...s,
        couponDiscountCents: undefined,
        items: s.items
          .map((i) => (i.productId === productId && i.variantId === variantId ? { ...i, quantity } : i))
          .filter((i) => i.quantity > 0),
      }));
    },
    [],
  );

  const setCoupon = useCallback((coupon: string | null, couponDiscountCents?: number, expectedItems?: CartItem[]) => {
    setState((s) => expectedItems && s.items !== expectedItems
      ? s
      : { ...s, coupon, couponDiscountCents: coupon ? couponDiscountCents : undefined });
  }, []);
  const fillSlugs = useCallback((byId: Record<string, string>) => {
    setState((s) => {
      let changed = false;
      const items = s.items.map((item) => {
        if (item.slug || !byId[item.productId]) return item;
        changed = true;
        return { ...item, slug: byId[item.productId] };
      });
      return changed ? { ...s, items } : s;
    });
  }, []);
  const clear = useCallback(() => setState({ items: [], coupon: null }), []);

  const subtotalCents = useMemo(
    () => state.items.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0),
    [state.items],
  );
  const totalCount = useMemo(() => state.items.reduce((sum, i) => sum + i.quantity, 0), [state.items]);

  const value = useMemo(
    () => ({ items: state.items, coupon: state.coupon, couponDiscountCents: state.couponDiscountCents, add, remove, setQuantity, setCoupon, fillSlugs, clear, subtotalCents, totalCount }),
    [state, add, remove, setQuantity, setCoupon, fillSlugs, clear, subtotalCents, totalCount],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function cartItemHref(slug?: string): string {
  return slug ? `/produto/${slug}` : "/loja";
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart deve ser usado dentro de CartProvider");
  return ctx;
}

export { api };
