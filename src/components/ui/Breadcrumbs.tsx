import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { clsx } from "clsx";

export interface BreadcrumbItem {
  name: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  tone?: "dark" | "light";
  className?: string;
}

export default function Breadcrumbs({ items, tone = "dark", className }: BreadcrumbsProps) {
  return (
    <nav aria-label="Fil d’Ariane" className={className}>
      <ol
        className={clsx(
          "mono flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.62rem]",
          tone === "dark" ? "text-bone/55" : "text-ink/55",
        )}
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.name}-${index}`} className="flex items-center gap-2">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className={clsx(
                    "underline-offset-4 transition-colors hover:underline",
                    tone === "dark" ? "hover:text-bone" : "hover:text-ink",
                  )}
                >
                  {item.name}
                </Link>
              ) : (
                <span aria-current={isLast ? "page" : undefined} className={tone === "dark" ? "text-bone/90" : "text-ink/90"}>
                  {item.name}
                </span>
              )}
              {!isLast && <ChevronRight size={11} aria-hidden="true" className="opacity-60" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
