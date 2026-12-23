"use client";

import React from "react";
import { Link } from "@/components/AppLink";
import {
  collectHeadingsFromDom,
  getScrollContentRoot,
  type DomHeading,
} from "../../utils/collectHeadingsFromDom";
import {
  getMaxScrollY,
  getOffsetTop,
  readingLineOffset,
  scrollToHeadingAtReadingLine,
} from "../../utils/scrollToHeading";

const ITEM_CLASS =
  "border-l border-gray-200 dark:border-gray-600 pl-2 py-1 transition-colors text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100";

function markHeadingTargets(headings: DomHeading[]) {
  headings.forEach((heading) => {
    const element = document.getElementById(heading.id);
    if (element && !element.hasAttribute("tabindex")) {
      element.tabIndex = -1;
    }
  });
}

function sameHeadingIds(a: DomHeading[], b: DomHeading[]): boolean {
  return (
    a.length === b.length &&
    a.every((heading, index) => heading.id === b[index]?.id)
  );
}

export default function ScrollspyNav() {
  const [headings, setHeadings] = React.useState<DomHeading[]>([]);
  const [activeId, setActiveId] = React.useState("");

  React.useEffect(() => {
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;
    const root = getScrollContentRoot();
    if (!root) return;

    const refreshHeadings = () => {
      const next = collectHeadingsFromDom(root);
      markHeadingTargets(next);
      setHeadings((prev) => (sameHeadingIds(next, prev) ? prev : next));
    };

    refreshHeadings();

    const observer = new MutationObserver(() => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(refreshHeadings, 300);
    });

    observer.observe(root, { childList: true, subtree: true });
    window.addEventListener("load", refreshHeadings);

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      observer.disconnect();
      window.removeEventListener("load", refreshHeadings);
    };
  }, []);

  React.useEffect(() => {
    const root = getScrollContentRoot();
    if (!root || !headings.length) return;

    let frame = 0;
    const sync = () => {
      frame = 0;
      const line = window.scrollY + readingLineOffset();
      const max = getMaxScrollY();
      let current = headings[0];
      if (max > 0 && window.scrollY >= max - 1) {
        current = headings[headings.length - 1];
      } else {
        for (const heading of headings) {
          const element = document.getElementById(heading.id);
          if (element && getOffsetTop(element) > line) break;
          if (element) current = heading;
        }
      }
      setActiveId(current.id);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(root);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headings]);

  if (headings.length === 0) return null;

  return (
    <aside className="fixed top-1/2 right-4 transform -translate-y-1/2 hidden xl:block max-w-48 z-50">
      <nav id="scrollspy-nav" className="text-sm">
        <ul className="list-none">
          {headings.map((heading) => (
            <li
              key={heading.id}
              className={heading.id === activeId ? `active ${ITEM_CLASS}` : ITEM_CLASS}
              style={{ paddingLeft: `${8 + (heading.level - 1) * 8}px` }}
            >
              <Link
                href={`#${heading.id}`}
                className="block no-underline hover:text-primary-500 transition-colors"
                aria-current={heading.id === activeId ? "location" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  const element = document.getElementById(heading.id);
                  if (element) scrollToHeadingAtReadingLine(element, "smooth");
                }}
              >
                {heading.text}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
