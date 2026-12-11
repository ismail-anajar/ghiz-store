"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ProductCardSkeleton } from "@/components/skeletons/storefront";
import { Skeleton } from "@/components/ui/skeleton";

const FALLBACK_DELAY_MS = 10_000;

function isPendingShopLink(anchor: HTMLAnchorElement) {
  if (anchor.target && anchor.target !== "_self") return false;
  if (anchor.hasAttribute("download")) return false;
  if (anchor.getAttribute("aria-disabled") === "true") return false;

  let url: URL;
  try {
    url = new URL(anchor.href, window.location.href);
  } catch {
    return false;
  }

  const current = new URL(window.location.href);
  if (url.origin !== current.origin) return false;
  if (url.pathname !== "/shop" || current.pathname !== "/shop") return false;

  return url.search !== current.search;
}

export function ShopResultsPanel({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const clearFallback = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  useEffect(() => clearFallback, [clearFallback]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return;
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.closest("main#catalog")) return;

      const anchor = target.closest("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (!isPendingShopLink(anchor)) return;

      const details = anchor.closest("details");
      if (details instanceof HTMLDetailsElement) {
        details.open = false;
      }

      setPending(true);
      clearFallback();
      timeoutRef.current = window.setTimeout(() => {
        timeoutRef.current = null;
        setPending(false);
      }, FALLBACK_DELAY_MS);
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [clearFallback]);

  if (!pending) return <div>{children}</div>;

  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Updating products…</span>

      <div
        className="grid grid-cols-1 gap-x-5 gap-y-8 sm:grid-cols-2 xl:grid-cols-3"
        aria-hidden="true"
      >
        {Array.from({ length: 9 }).map((_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>

      <div
        className="mt-12 flex flex-col gap-4 border-t border-foreground/15 pt-6 sm:flex-row sm:items-center sm:justify-between"
        aria-hidden="true"
      >
        <Skeleton className="h-3 w-32" />
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="size-9 rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}
