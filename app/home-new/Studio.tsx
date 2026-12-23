"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTransitionRouter } from "next-view-transitions";
import { armViewTransition, pathFromHref } from "@/lib/page-transition";
import { saveColorScheme } from "@/lib/colorScheme";
import { showDevTools } from "@/lib/dev-tools";
import { StudioFinder } from "@/components/imac/Finder";
import styles from "./Loading.module.css";
import assets from "../../studio/manifest.json";

function syncView(view: string, focus?: string) {
  const url = new URL(window.location.href);
  if (view === "room") url.searchParams.delete("view");
  else url.searchParams.set("view", view);
  if (focus) url.searchParams.set("focus", focus);
  else url.searchParams.delete("focus");
  if (focus !== "work") url.searchParams.delete("project");
  if (url.href !== window.location.href) history.replaceState(null, "", url);
}

type NotebookPost = { title: string; date: string; slug: string };

export default function Studio({
  posts,
  nav,
  children,
}: {
  posts: NotebookPost[];
  nav: React.ReactNode;
  children: React.ReactNode;
}) {
  const [projectIndex, setProjectIndex] = useState<number | null>(null);
  const loader = useRef<SVGSVGElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const transitionRouter = useTransitionRouter();
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">(
    "loading",
  );

  useEffect(() => {
    if (!window.WebGL2RenderingContext) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- WebGL support is only known after hydration.
      setStatus("fallback");
      return;
    }
    const startup = new AbortController();
    let cancelled = false;
    let dispose: (() => void) | undefined;
    import("../../studio/scene")
      .then(async ({ mountStudio }) => {
        if (cancelled || !root.current) return;
        const params = new URLSearchParams(window.location.search);
        function navigate(path: string) {
          const destination = pathFromHref(path);
          if (destination === "/work") {
            const home = new URL(location.href);
            home.searchParams.set(
              "project",
              new URL(path, location.origin).searchParams.get("project") || "",
            );
            history.replaceState(history.state, "", home);
          }
          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            armViewTransition(window.location.pathname, destination);
            transitionRouter.push(path);
          } else {
            router.push(path);
          }
        }
        dispose = await mountStudio(
          root.current,
          { ...assets, posts },
          navigate,
          syncView,
          {
            signal: startup.signal,
            onProject: setProjectIndex,
            onThemeChange: saveColorScheme,
            view: params.get("view") ?? "room",
            focus: params.get("focus") ?? "",
            project: params.get("project") ?? "",
          },
        );
        if (cancelled) return dispose();
        // The stroke estimates startup. Finish drawing after frame one.
        const drawing = loader.current;
        if (
          !drawing?.animate ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          setStatus("ready");
          return;
        }
        const progress = getComputedStyle(drawing).getPropertyValue("--studio-progress");
        const finish = drawing.animate(
          [{ "--studio-progress": progress }, { "--studio-progress": "100" }],
          { duration: 150, easing: "ease-out", fill: "forwards" },
        );
        const reveal = () => {
          if (!cancelled) setStatus("ready");
        };
        finish.finished.then(reveal, reveal);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("Could not load the studio", error);
          setStatus("fallback");
        }
      });
    return () => {
      cancelled = true;
      startup.abort();
      dispose?.();
    };
  }, [router, transitionRouter, posts]);

  // mountStudio renders its first frame before resolving.
  if (status === "fallback") return children;
  return (
    <>
      {status === "loading" && (
        <>
          <noscript>
            <style>{".studio-classic{display:contents!important}.studio-loading,.studio-shell{display:none!important}"}</style>
          </noscript>
          <div className="studio-classic" style={{ display: "none" }}>
            {children}
          </div>
          <div
            className="studio-loading fixed inset-0 grid place-items-center bg-background"
            role="status"
            aria-label="Loading studio"
          >
            <svg ref={loader} className={styles.drawing} aria-hidden="true" width="260" height="96" viewBox="0 0 260 96">
              <g fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="3">
                <path d="M12 58 Q68 56 112 58 T206 58" opacity=".14" />
                <path
                  className={styles.ink}
                  d="M12 58 Q68 56 112 58 T206 58"
                  pathLength="100"
                  strokeDasharray="100"
                />
              </g>
              {/* Static side view of the notebook pen in studio/model.js. */}
              <g className={styles.pen} transform="rotate(-49)">
                <path fill="#603b2a" d="M0 0 10 -2.5V2.5Z" />
                <path fill="#e4a345" d="M10 -2.5H65V2.5H10Z" />
                <path fill="#e75029" d="M65 -2.6H71V2.6H65Z" />
                <path fill="#603b2a" opacity=".32" d="M10 .6H71V2.5H10Z" />
              </g>
            </svg>
          </div>
        </>
      )}
      <div className="studio-shell">
        {nav}
        <StudioFinder index={projectIndex} />
        <div
          className="studio-home immersive"
          ref={root}
          style={{ visibility: status === "ready" ? "visible" : "hidden" }}
        >
          <main>
            <div className="studio-views" role="group" aria-label="Studio view">
              <button id="table" title="Table" aria-label="Table">
                <svg viewBox="0 0 24 24">
                  <path d="M3 6h18v4H3zM5 10v9m14-9v9M13 10v5h6" />
                </svg>
              </button>
              <button id="room" title="Room" aria-label="Room">
                <svg viewBox="0 0 24 24">
                  <path d="M3 6l9-4 9 4v12l-9 4-9-4zM12 2v12l9 4M12 14l-9 4" />
                </svg>
              </button>
            </div>
            <section aria-label="Interactive studio" />
            <div className="studio-dock">
              {showDevTools && (
                <>
                  <div
                    id="framing"
                    hidden
                    role="group"
                    aria-label="Table camera"
                  >
                    <button id="move">Move</button>
                    <button id="tilt">Tilt</button>
                    <button id="overhead">Top</button>
                    <label>
                      Zoom{" "}
                      <input
                        id="scale"
                        type="range"
                        min="75"
                        max="250"
                        defaultValue="100"
                      />
                      <output id="percent" htmlFor="scale">
                        100%
                      </output>
                    </label>
                    <button id="fit">Fit</button>
                  </div>
                  <details hidden id="tuning">
                    <summary>Tune photo shader</summary>
                    <div id="ranges">
                      <label>
                        Facet shape
                        <select id="shape" />
                      </label>
                    </div>
                    <button id="copy">Copy settings</button>
                    <button id="reset">Reset</button>
                    <input
                      id="values"
                      readOnly
                      hidden
                      aria-label="Shader settings"
                    />
                  </details>
                </>
              )}
              <footer>
                <span id="info" aria-live="polite" />
                <button hidden id="read-post" />
                <button hidden id="action" />
              </footer>
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
