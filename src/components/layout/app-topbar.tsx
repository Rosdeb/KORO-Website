"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Globe, LogOut, Search, Settings, X } from "lucide-react";
import { Glass } from "glisse";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { SearchBar } from "@/components/search/search-bar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/features/auth/context";
import { useI18n } from "@/features/i18n/context";
import { cn } from "@/lib/utils/cn";

export function AppTopbar() {
  const { user, logout } = useAuth();
  const { t } = useI18n();
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [mobileSearchMounted, setMobileSearchMounted] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);

  // Scroll-linked progress (0 at top → 1 after 80px), eased toward its target
  // each frame so the bar glides instead of snapping between two states.
  useEffect(() => {
    const el = barRef.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let target = 0;
    let current = 0;
    let frame = 0;

    const apply = (p: number) => {
      el.style.transform = `scale(${1 - 0.012 * p})`;
      el.style.boxShadow = `0 ${4 + 14 * p}px ${14 + 28 * p}px -8px rgba(0,0,0,${0.06 + 0.12 * p})`;
    };
    const tick = () => {
      current += (target - current) * 0.14;
      if (Math.abs(target - current) < 0.001) current = target;
      apply(current);
      frame = current === target ? 0 : requestAnimationFrame(tick);
    };
    const onScroll = () => {
      target = Math.min(1, window.scrollY / 80);
      if (reduce) {
        current = target;
        apply(current);
      } else if (!frame) {
        frame = requestAnimationFrame(tick);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(
    () => () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    },
    [],
  );

  function toggleMobileSearch() {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    if (mobileSearchOpen) {
      setMobileSearchOpen(false);
      closeTimer.current = window.setTimeout(
        () => setMobileSearchMounted(false),
        250,
      );
    } else {
      setMobileSearchMounted(true);
      setMobileSearchOpen(true);
    }
  }

  return (
    <>
      <div className="h-20 shrink-0" />

      <header className="fixed top-3 left-0 right-0 z-30 px-4 sm:px-6">
        <div
          ref={barRef}
          className="mx-auto max-w-6xl rounded-full will-change-transform"
        >
          <Glass className="flex h-14 animate-topbar-drop items-center gap-3 rounded-full border border-border/50 px-4 sm:gap-4">
            <Logo href="/app" />
            <div className="hidden min-w-0 flex-1 items-center md:flex">
              <SearchBar size="md" className="w-full max-w-lg" />
            </div>
            <div className="flex items-center gap-2 sm:gap-3 ml-auto md:ml-3 shrink-0">
              <button
                type="button"
                aria-label={mobileSearchOpen ? "Close search" : "Search"}
                aria-expanded={mobileSearchOpen}
                onClick={toggleMobileSearch}
                className="relative flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground md:hidden"
              >
                <Search
                  className={cn(
                    "absolute size-4 transition-all duration-300 ease-out",
                    mobileSearchOpen
                      ? "rotate-90 scale-50 opacity-0"
                      : "rotate-0 scale-100 opacity-100",
                  )}
                />
                <X
                  className={cn(
                    "absolute size-4 transition-all duration-300 ease-out",
                    mobileSearchOpen
                      ? "rotate-0 scale-100 opacity-100"
                      : "-rotate-90 scale-50 opacity-0",
                  )}
                />
              </button>
              <LanguageToggle />
              <ThemeToggle />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="rounded-full ring-2 ring-transparent hover:ring-accent/30 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <Avatar className="size-8">
                      <AvatarImage src={user?.avatarUrl} alt={user?.name} />
                      <AvatarFallback className="text-xs">
                        {user?.name?.slice(0, 1).toUpperCase() ?? "U"}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-semibold truncate">
                      {user?.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user?.email}
                    </p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/app/settings">
                      <Settings className="size-4" /> {t("nav.settings")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/">
                      <Globe className="size-4" /> {t("nav.backToWebsite")}
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => logout()}
                    className="text-danger focus:text-danger"
                  >
                    <LogOut className="size-4" /> {t("nav.logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </Glass>
        </div>

        {/* Mobile search — transform/opacity only (compositor-driven) and no
            overflow clipping, so the results dropdown can extend past the panel. */}
        <div
          className={cn(
            "absolute inset-x-4 top-full mt-2 origin-top sm:inset-x-6 md:hidden",
            "transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
            mobileSearchOpen
              ? "translate-y-0 scale-100 opacity-100"
              : "pointer-events-none -translate-y-2 scale-[0.98] opacity-0",
          )}
          inert={!mobileSearchOpen}
          aria-hidden={!mobileSearchOpen}
        >
          <div className="rounded-2xl border border-border/50 bg-card/95 p-3 shadow-lg backdrop-blur-xl">
            {mobileSearchMounted && (
              <SearchBar autoFocus onNavigate={() => toggleMobileSearch()} />
            )}
          </div>
        </div>
      </header>
    </>
  );
}
