import { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { Link } from "react-router";
import { Search } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { formatBRL } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

/** Busca só dispara depois de uma pausa, e só com 2+ letras. */
export function ProductSearch() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(q.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [q]);

  const results = useQuery(
    api.products.search,
    open && debounced.length >= 2 ? { q: debounced, limit: 8 } : "skip",
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setQ("");
          setDebounced("");
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Buscar produtos"
          className="rounded-full text-muted-foreground hover:text-foreground"
        >
          <Search className="size-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-md">
        <DialogHeader className="border-b px-4 py-4 text-left">
          <DialogTitle>Buscar na loja</DialogTitle>
          <DialogDescription>Nome do kit, da ferramenta ou da tag.</DialogDescription>
        </DialogHeader>
        <div className="px-4 py-3">
          <Input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ex.: netherite, VIP, elytra"
            className="h-11 rounded-xl"
          />
        </div>
        <div className="max-h-80 overflow-y-auto px-2 pb-3">
          {debounced.length < 2 && (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">
              Digite pelo menos 2 letras.
            </p>
          )}
          {debounced.length >= 2 && results === undefined && (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">Buscando…</p>
          )}
          {results && results.length === 0 && (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">
              Nada com “{debounced}”.
            </p>
          )}
          {results?.map((product) => (
            <Link
              key={product._id}
              to={`/produto/${product.slug}`}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-accent"
            >
              {product.image ? (
                <img
                  src={product.image}
                  alt=""
                  className="size-12 rounded-lg object-cover"
                />
              ) : (
                <div className="flex size-12 items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground">
                  Kit
                </div>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{product.name}</span>
                <span className="text-sm text-muted-foreground">
                  {product.compareAtPriceCents && product.compareAtPriceCents > product.priceCents && (
                    <span className="mr-2 line-through">{formatBRL(product.compareAtPriceCents)}</span>
                  )}
                  {formatBRL(product.priceCents)}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
