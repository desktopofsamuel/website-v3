"use client";

import { useTransitionRouter } from "next-view-transitions";
import { armViewTransition } from "@/lib/page-transition";

type BackLinkProps = {
  /** Fallback route used when there is no in-app history to go back to. */
  fallbackHref: string;
  className?: string;
  children: React.ReactNode;
};

export default function BackLink({
  fallbackHref,
  className,
  children,
}: BackLinkProps) {
  const router = useTransitionRouter();

  const handleClick = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    armViewTransition(window.location.pathname, fallbackHref, true);
    router.push(fallbackHref);
  };

  return (
    <button type="button" onClick={handleClick} className={className}>
      {children}
    </button>
  );
}
