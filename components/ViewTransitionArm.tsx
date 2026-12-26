"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { showDevTools } from "@/lib/dev-tools";
import { armViewTransition } from "@/lib/page-transition";

function historyIndex() {
  const { navigation } = window as Window & {
    navigation?: { currentEntry: { index: number } | null };
  };
  return navigation?.currentEntry?.index;
}

/** Capture navigation before next-view-transitions starts the snapshot. */
export default function ViewTransitionArm() {
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  const indexRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    pathRef.current = pathname;
    indexRef.current = historyIndex();
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element
        ? event.target.closest<HTMLAnchorElement>("a[data-app-link]")
        : null;
      if (link && link.origin === window.location.origin) {
        armViewTransition(window.location.pathname, link.pathname);
      }
    };
    const onPop = () => {
      const next = historyIndex();
      const previous = indexRef.current;
      // Browsers without entry indices treat history traversal as Back.
      const back = next === undefined || previous === undefined || next < previous;
      armViewTransition(pathRef.current, window.location.pathname, back);
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop, true);
    };
  }, []);

  return showDevTools ? <TransitionPicker /> : null;
}

function TransitionPicker() {
  const picker = useRef<HTMLSelectElement>(null);

  useEffect(() => {
    const select = picker.current!;
    select.value = sessionStorage.getItem("page-motion") ?? "push";
    document.documentElement.dataset.motion = select.value;
  }, []);

  return (
    <select
      ref={picker}
      aria-label="Page transition"
      className="transition-picker fixed bottom-4 left-1/2 -translate-x-1/2 z-50 rounded-full border border-border bg-background px-3 py-2 text-sm text-foreground shadow-md cursor-pointer"
      onChange={({ currentTarget }) => {
        document.documentElement.dataset.motion = currentTarget.value;
        sessionStorage.setItem("page-motion", currentTarget.value);
      }}
    >
      <option value="push">Original push</option>
      <option value="lift">Soft lift</option>
      <option value="fade">Crossfade</option>
      <option value="wipe">Page reveal</option>
    </select>
  );
}
