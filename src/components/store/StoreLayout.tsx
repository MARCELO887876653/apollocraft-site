import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { api } from "@/convex/_generated/api";
import { useStoreShell } from "@/lib/storefront";
import { useCart } from "@/lib/cart";
import { cn } from "@/lib/utils";
import { MaintenanceGate } from "@/components/store/MaintenanceGate";
import { ProductSearch } from "@/components/store/ProductSearch";
import {
  isClientPreview,
  storeAccess,
  withClientPreview,
  withoutClientPreview,
} from "@/lib/maintenance";
import {
  ShoppingBag, ShoppingCart, Menu, X, MessageCircle, User, Check, Loader2, Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type Store = {
  name: string;
  description?: string;
  logoUrl?: string;
  discord?: string;
  whatsapp?: string;
  instagram?: string;
  maintenance?: { enabled: boolean; title: string; message: string; eta?: string };
};

type MenuItem = { label: string; url: string; newTab?: boolean };

export function StoreLayout({ children }: { children: React.ReactNode }) {
  // Loja e menu vêm do shell (1 chamada compartilhada por toda a vitrine).
  const shell = useStoreShell();
  const store = shell?.store as Store | undefined;
  const menu = shell?.menu as MenuItem[] | undefined;
  // A equipe (admin ativo) continua navegando durante a manutenção para poder
  // desligá-la pelo painel; clientes veem a tela de manutenção.
  // A consulta à equipe só é feita quando a loja está em manutenção: fora disso
  // a resposta seria descartada e cada página abriria uma assinatura a mais.
  const team = useQuery(
    api.team.me,
    store?.maintenance?.enabled ? {} : "skip",
  );
  const cart = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => setMobileOpen(false), [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const saved = (menu ?? []).filter((item) => item?.label && item.url);
  const menuHasCategories = saved.some((item) => item.url.includes("/categoria"));
  const listed = useQuery(api.categories.listPublic, menuHasCategories ? "skip" : {}) as
    | Array<{ name: string; slug: string; parentId?: string; active?: boolean }>
    | undefined;
  const topLevel = menuHasCategories ? [] : (listed ?? []).filter((c) => !c.parentId && c.active !== false);
  const categoryLinks = topLevel.slice(0, 4).map((c) => ({ label: c.name, url: `/categoria/${c.slug}` }));
  const home = saved.find((item) => item.url === "/") ?? { label: "Início", url: "/" };
  const otherSaved = saved.filter((item) => item.url !== "/");
  const categoriesLink = { label: "Categorias", url: "/categorias" };
  const tabletItems = menuHasCategories ? [home, ...otherSaved] : [home, ...otherSaved, categoriesLink];
  const desktopItems = [
    home,
    ...otherSaved,
    ...categoryLinks,
    ...(!menuHasCategories && topLevel.length > categoryLinks.length ? [categoriesLink] : []),
  ];
  const navItems = desktopItems;
  const storeName = store?.name ?? "ApolloCraft Shop";
  const reduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Quem vê o quê (regra em @/lib/maintenance, com testes).
  const clientPreview = isClientPreview(location.search);
  const isStaff = Boolean(team?.admin?.active);
  const access = storeAccess({
    maintenanceEnabled: store?.maintenance?.enabled,
    teamResolved: team !== undefined,
    isStaff,
    clientPreview,
  });

  if (access === "checking") {
    // Enquanto a equipe ainda está sendo verificada, evita piscar a tela de
    // manutenção para quem pode desligá-la pelo painel.
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </main>
    );
  }

  if (access === "closed") {
    return (
      <MaintenanceGate
        store={store}
        // A saída da pré-visualização só faz sentido para a equipe: um cliente
        // que digite `?cliente=1` vê a tela normal de manutenção.
        preview={clientPreview && isStaff}
        exitHref={`${location.pathname}${withoutClientPreview(location.search)}`}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-bold focus:text-primary-foreground"
      >
        Pular para o conteúdo
      </a>
      {/* A loja está fechada para os clientes, mas a equipe continua navegando.
          Sem este aviso o interruptor parecia não fazer nada.
          Pré-visualização: `?cliente=1` mostra exatamente a tela do cliente. */}
      {access === "staff" && (
        <div className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-2xl border border-amber-400/40 bg-amber-950/90 px-4 py-2.5 text-center text-xs font-semibold text-amber-100 shadow-[0_18px_40px_rgb(0,0,0,0.45)] backdrop-blur-xl">
          <span className="inline-flex items-center gap-1.5">
            <Wrench className="size-3.5" /> Modo manutenção ativo: seus clientes estão vendo a tela de manutenção.
          </span>
          <Link
            to={{ pathname: location.pathname, search: withClientPreview(location.search) }}
            className="rounded-full bg-amber-100 px-3 py-1 font-bold text-amber-950 transition-colors hover:bg-white"
          >
            Ver como cliente
          </Link>
          <Link
            to="/painel/configuracoes"
            className="rounded-full border border-amber-100/40 px-3 py-1 font-bold text-amber-100 transition-colors hover:bg-amber-100/10"
          >
            Desligar
          </Link>
        </div>
      )}
      <header
        className={cn(
          "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-200",
          scrolled
            ? "border-border/80 bg-background/85 shadow-[0_8px_30px_rgb(0,0,0,0.35)] backdrop-blur-xl supports-[backdrop-filter]:bg-background/70"
            : "border-transparent bg-background/60 backdrop-blur-md",
        )}
      >
        <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center gap-3 px-4">
          <Link to="/" className="group flex min-w-0 items-center gap-3">
            {store?.logoUrl ? (
              <img
                src={store.logoUrl}
                alt={storeName}
                className="size-11 shrink-0 rounded-xl object-cover"
              />
            ) : (
              <span className="relative flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 shadow-lg shadow-sky-500/25 transition-transform group-hover:scale-105">
                <ShoppingBag className="size-5 text-sky-950" />
              </span>
            )}
            <span className="truncate text-lg font-extrabold tracking-tight sm:text-xl">
              <span className="hidden sm:inline">Loja · </span>
              {storeName}
            </span>
            <span
              className="flex size-5 shrink-0 items-center justify-center rounded-full bg-sky-500"
              role="img"
              title="Loja verificada"
              aria-label="Loja verificada"
            >
              <Check className="size-3.5 text-white" strokeWidth={3.5} />
            </span>
          </Link>

          <nav className="ml-2 hidden min-w-0 flex-1 items-center gap-1 md:flex">
            {tabletItems.map((item) => (
              <Link key={"t-" + item.url} to={item.url} className="shrink-0 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:hidden">{item.label}</Link>
            ))}
            {desktopItems.map((item) => (
              <Link key={"d-" + item.url} to={item.url} className="hidden shrink-0 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:inline-flex">{item.label}</Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              asChild
              aria-label="Minha conta"
              className="size-11 rounded-full text-muted-foreground hover:text-foreground"
            >
              <Link to="/conta">
                <User className="size-5" />
              </Link>
            </Button>
            <ProductSearch />
            <Button
              variant="white"
              size="icon-lg"
              asChild
              aria-label={cart.totalCount > 0 ? `Carrinho, ${cart.totalCount} itens` : "Carrinho"}
              className="relative size-11 rounded-2xl"
            >
              <Link to="/carrinho">
                <ShoppingCart className="size-5" />
                {cart.totalCount > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full bg-foreground text-[10px] font-bold text-background ring-2 ring-background">
                    {cart.totalCount}
                  </span>
                )}
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-11 md:hidden"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Menu"
              aria-expanded={mobileOpen}
              aria-controls="menu-mobile"
            >
              {mobileOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </Button>
          </div>
        </div>
        {mobileOpen && (
          <nav id="menu-mobile" className="menu-pop border-t bg-background/95 px-4 py-2 backdrop-blur-xl md:hidden">
            {(navItems.length ? navItems : [{ label: "Início", url: "/" }]).map((item, i) => (
              <a
                key={i}
                href={item.url}
                className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <motion.main
        id="conteudo"
        key={location.pathname}
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="flex-1"
      >
        {children}
      </motion.main>

      <footer className="mt-auto border-t bg-muted/20">
        <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-5 px-4 py-14 text-center">
          {store?.logoUrl ? (
            <img src={store.logoUrl} alt={storeName} className="size-16 rounded-2xl object-cover" />
          ) : (
            <span className="flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-sky-600 shadow-lg shadow-sky-500/25">
              <ShoppingBag className="size-7 text-sky-950" />
            </span>
          )}
          <p className="text-2xl font-extrabold tracking-tight sm:text-3xl">Loja - {storeName}</p>
          <p className="max-w-md text-sm text-muted-foreground sm:text-base">
            {store?.description ??
              "Evolua o mais rápido possível com nossos kits exclusivos da nossa loja!"}
          </p>
          <div className="flex flex-col items-center gap-2.5 pt-2">
            <p className="text-lg font-extrabold">Acesse:</p>
            <Link to="/" className="text-sm text-muted-foreground transition-colors hover:text-foreground sm:text-base">
              Página Inicial
            </Link>
            <Link to="/loja" className="text-sm text-muted-foreground transition-colors hover:text-foreground sm:text-base">
              Nossa Loja
            </Link>
            <Link to="/p/termos" className="text-sm text-muted-foreground transition-colors hover:text-foreground sm:text-base">
              Termos de Serviço
            </Link>
            <Link to="/blog" className="text-sm text-muted-foreground transition-colors hover:text-foreground sm:text-base">
              Blog
            </Link>
            <Link to="/conta" className="text-sm text-muted-foreground transition-colors hover:text-foreground sm:text-base">
              Minha Conta
            </Link>
          </div>
          <Link to="/painel" className="text-xs text-muted-foreground/80 underline-offset-4 hover:underline">
            Área da equipe
          </Link>
          <div className="flex items-center gap-4 pt-1">
            {store?.discord && (
              <a
                href={store.discord}
                target="_blank"
                rel="noreferrer"
                aria-label="Discord"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                <MessageCircle className="size-5" />
              </a>
            )}
            {store?.whatsapp && (
              <a
                href={store.whatsapp}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                  <path d="M20.5 3.5A11.8 11.8 0 0 0 12.1 0C5.5 0 .2 5.3.2 11.8c0 2.1.5 4.1 1.6 5.9L0 24l6.5-1.7a12 12 0 0 0 5.6 1.4h.1c6.6 0 11.9-5.3 11.9-11.8 0-3.2-1.2-6.1-3.6-8.4ZM12.2 21.8h-.1a10 10 0 0 1-5-1.4l-.4-.2-3.9 1 1-3.8-.2-.4a9.8 9.8 0 0 1-1.5-5.2c0-5.4 4.4-9.8 9.9-9.8 2.6 0 5.1 1 7 2.9a9.7 9.7 0 0 1 2.9 7c0 5.4-4.4 9.9-9.7 9.9Zm5.4-7.3c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.2-.2.3-.8.9-1 .1-.2-.2-1.5-.6-2.1-1.8-.4-.6-.1-.9.2-1.1l.2-.2c.1-.2.1-.3 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1.1 2.8 1.2 3c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3Z" />
                </svg>
              </a>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Copyright © {new Date().getFullYear()} Loja - {storeName}. Todos os direitos
            reservados.
          </p>
        </div>
      </footer>
    </div>
  );
}
