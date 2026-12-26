"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, MapPin, Menu, Phone, X } from "lucide-react";
import { clsx } from "clsx";
import BmaLogo from "@/components/ui/BmaLogo";
import FacebookIcon from "@/components/ui/FacebookIcon";
import { navigation, site } from "@/config/site";
import { getMotorcycleBySlug } from "@/lib/motorcycles";
import { buildWhatsAppUrl } from "@/lib/links";

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function getPaperTheme(pathname: string): boolean {
  const match = /^\/motos\/([^/]+)\/?$/.exec(pathname);
  if (!match) return false;
  const motorcycle = getMotorcycleBySlug(match[1]);
  return motorcycle?.heroTheme === "paper";
}

export default function Navigation() {
  const pathname = usePathname() ?? "/";
  const [scrolled, setScrolled] = useState(false);
  // Chemin sur lequel le menu a été ouvert : un changement de route le referme automatiquement.
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const scrolledRef = useRef(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const isHome = pathname === "/";
  const paper = getPaperTheme(pathname);
  const open = menuPath === pathname;
  const transparent = isHome && !scrolled && !open;
  const closeMenu = useCallback(() => setMenuPath(null), []);

  // Détermine si la page est défilée (mise à jour uniquement au franchissement du seuil).
  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 24;
      if (next !== scrolledRef.current) {
        scrolledRef.current = next;
        setScrolled(next);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Verrouille le défilement, gère Échap, le piège de focus et la restauration du focus.
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const trigger = triggerRef.current;
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu();
        return;
      }
      if (event.key !== "Tab") return;
      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusables = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.getClientRects().length > 0);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.documentElement.style.overflow = previousOverflow;
      trigger?.focus({ preventScroll: true });
    };
  }, [open, closeMenu]);

  return (
    <>
      <header
        className={clsx(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,color,backdrop-filter] duration-300",
          transparent && "border-b border-transparent bg-transparent text-bone",
          !transparent &&
            (paper
              ? "border-b border-ink/10 bg-paper/92 text-ink backdrop-blur-md"
              : "border-b border-white/10 bg-deep/88 text-bone backdrop-blur-md"),
        )}
      >
        <div className="shell-wide flex h-20 items-center justify-between gap-6">
          <Link
            href="/"
            aria-label="BMA Motos — Accueil"
            className="relative z-10 inline-flex shrink-0 items-center"
            onClick={closeMenu}
          >
            <BmaLogo markClassName="h-9 w-9" />
          </Link>

          <nav aria-label="Navigation principale" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {navigation.map((item) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={clsx(
                        "group relative inline-flex h-20 items-center px-4 font-mono text-[0.7rem] font-medium uppercase tracking-[0.16em] transition-colors",
                        active
                          ? paper
                            ? "text-ink"
                            : "text-bone"
                          : paper
                            ? "text-ink/60 hover:text-ink"
                            : "text-bone/60 hover:text-bone",
                      )}
                    >
                      {item.label}
                      <span
                        aria-hidden="true"
                        className={clsx(
                          "absolute inset-x-4 bottom-[22px] h-[2px] origin-left bg-race transition-transform duration-300",
                          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="hidden items-center gap-5 lg:flex">
            <a
              href={site.phoneHref}
              className={clsx(
                "inline-flex items-center gap-2 font-mono text-[0.7rem] tracking-[0.1em] transition-colors",
                paper ? "text-ink/70 hover:text-ink" : "text-bone/70 hover:text-bone",
              )}
            >
              <Phone size={14} aria-hidden="true" className="text-race" />
              {site.phone}
            </a>
            <Link href="/contact" className="btn btn-primary !min-h-[2.65rem] !px-5 !text-[0.66rem]">
              Nous contacter
            </Link>
          </div>

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuPath(pathname)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label="Ouvrir le menu"
            className={clsx(
              "inline-flex h-11 w-11 items-center justify-center border transition-colors lg:hidden",
              transparent || open
                ? "border-white/20 text-bone hover:border-race hover:text-race"
                : paper
                  ? "border-ink/20 text-ink hover:border-race hover:text-race"
                  : "border-white/20 text-bone hover:border-race hover:text-race",
            )}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </header>

      {open && (
        <div
          ref={dialogRef}
          id="menu-mobile"
          role="dialog"
          aria-modal="true"
          aria-label="Menu principal"
          className="fixed inset-0 z-[70] flex h-[100dvh] flex-col overflow-y-auto bg-deep text-bone lg:hidden"
        >
          <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
          <div className="shell-wide relative flex h-20 shrink-0 items-center justify-between">
            <Link href="/" aria-label="BMA Motos — Accueil" onClick={closeMenu} className="inline-flex">
              <BmaLogo markClassName="h-9 w-9" />
            </Link>
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeMenu}
              aria-label="Fermer le menu"
              className="inline-flex h-11 w-11 items-center justify-center border border-white/20 text-bone transition-colors hover:border-race hover:text-race"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Navigation mobile" className="shell relative flex-1 py-8">
            <ul className="flex flex-col">
              {navigation.map((item, index) => {
                const active = isActivePath(pathname, item.href);
                return (
                  <li key={item.href} className="menu-item border-b border-white/10" style={{ ["--i" as string]: index }}>
                    <Link
                      href={item.href}
                      onClick={closeMenu}
                      aria-current={active ? "page" : undefined}
                      className="group flex items-baseline gap-4 py-5"
                    >
                      <span className={clsx("mono text-[0.62rem]", active ? "text-race" : "text-bone/40")}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={clsx(
                          "headline text-[clamp(2.1rem,9.5vw,3.4rem)] transition-colors",
                          active ? "text-bone" : "text-bone/75 group-hover:text-race",
                        )}
                      >
                        {item.label}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="menu-item mt-10 space-y-4" style={{ ["--i" as string]: navigation.length }}>
              <Link href="/contact" onClick={closeMenu} className="btn btn-primary w-full">
                Contacter BMA Motos
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
              <div className="grid gap-3 text-sm text-bone/70">
                <a href={site.phoneHref} className="inline-flex items-center gap-3 py-1 transition-colors hover:text-race">
                  <Phone size={15} aria-hidden="true" className="text-race" />
                  {site.phone}
                </a>
                <p className="flex items-start gap-3">
                  <MapPin size={15} aria-hidden="true" className="mt-1 shrink-0 text-race" />
                  <span>
                    {site.street}, {site.city}, {site.countryName}
                  </span>
                </p>
                <div className="flex flex-wrap gap-x-6 gap-y-3 pt-1">
                  <a
                    href={buildWhatsAppUrl("Bonjour BMA Motos, je souhaite obtenir plus d'informations sur vos modèles.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-arrow"
                  >
                    WhatsApp
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                  <a
                    href={site.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-arrow"
                  >
                    <FacebookIcon size={13} />
                    Facebook
                  </a>
                </div>
              </div>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
