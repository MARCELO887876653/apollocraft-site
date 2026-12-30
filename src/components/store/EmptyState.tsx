import { Link } from "react-router";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Estado vazio da vitrine. Um só desenho para carrinho, categoria e página inexistente. */
export function EmptyState({
  icon: Icon,
  title,
  text,
  actionLabel,
  actionTo,
  titleAs = "h1",
}: {
  icon: LucideIcon;
  title: string;
  text?: string;
  actionLabel?: string;
  actionTo?: string;
  titleAs?: "h1" | "p";
}) {
  const Title = titleAs;
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center px-4 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl border bg-card text-primary shadow-[inset_0_1px_0_0_rgb(255_255_255/0.06)]">
        <Icon className="size-6" />
      </span>
      <Title className="mt-5 text-2xl font-extrabold tracking-tight">{title}</Title>
      {text && <p className="mt-2 text-sm text-muted-foreground sm:text-base">{text}</p>}
      {actionLabel && actionTo && (
        <Button
          asChild
          className="mt-6 h-11 rounded-full bg-white px-6 font-bold text-zinc-950 hover:bg-zinc-200"
        >
          <Link to={actionTo}>{actionLabel}</Link>
        </Button>
      )}
    </div>
  );
}
