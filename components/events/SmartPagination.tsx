import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getPageItems } from "@/lib/pagination";

type Props = {
  current: number;
  total: number;
  basePath: string;
  anchor?: string; // ej. "#proximos"
};

export function SmartPagination({ current, total, basePath, anchor = "" }: Props) {
  if (total <= 1) return null;

  const href = (p: number) =>
    `${basePath}${p > 1 ? `?page=${p}` : ""}${anchor}`;

  const nav = "gap-1";

  return (
    <nav
      aria-label="Paginación"
      className="mt-8 flex flex-wrap items-center justify-center gap-1.5"
    >
      {current > 1 ? (
        <Link
          href={href(current - 1)}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), nav)}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Anterior</span>
        </Link>
      ) : (
        <span
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            nav,
            "pointer-events-none opacity-40"
          )}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Anterior</span>
        </span>
      )}

      {getPageItems(current, total).map((item, i) =>
        item === "..." ? (
          <span key={`e${i}`} className="px-1 text-muted-foreground">
            …
          </span>
        ) : (
          <Link
            key={item}
            href={href(item)}
            aria-current={item === current ? "page" : undefined}
            className={cn(
              buttonVariants({
                variant: item === current ? "default" : "outline",
                size: "sm",
              }),
              "min-w-9"
            )}
          >
            {item}
          </Link>
        )
      )}

      {current < total ? (
        <Link
          href={href(current + 1)}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), nav)}
        >
          <span className="hidden sm:inline">Siguiente</span>
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            nav,
            "pointer-events-none opacity-40"
          )}
        >
          <span className="hidden sm:inline">Siguiente</span>
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}