export type ViewTransitionMode = "page" | "imac" | "studio-out" | "studio-in";

export function pathFromHref(href: string): string {
  const path = href.split("#")[0].split("?")[0];
  return path || "/";
}

export function viewTransitionMode(
  from: string,
  to: string,
): ViewTransitionMode {
  if (from !== to) {
    if (from === "/") return "studio-out";
    if (to === "/") return "studio-in";
  }
  return "page";
}

/** Set before `startViewTransition` so CSS can skip the canvas snapshot. */
export function armViewTransition(
  from: string,
  to: string,
  back = to === "/",
): ViewTransitionMode {
  const mode =
    from === "/" &&
    to === "/work" &&
    typeof document !== "undefined" &&
    document.documentElement.dataset.vt === "imac"
      ? "imac"
      : viewTransitionMode(from, to);
  if (typeof document !== "undefined") {
    document.documentElement.dataset.vt = mode;
    document.documentElement.dataset.direction = back ? "back" : "forward";
  }
  return mode;
}
