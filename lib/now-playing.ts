// The navigation and the studio share one request even when the scene loads late.
export type NowPlaying = { title: string; artist: string; songLink?: string } | null;
type Listener = (track: NowPlaying) => void;

const listeners = new Set<Listener>();
let current: NowPlaying = null;
let request: AbortController | undefined;
let timer: number | undefined;

async function refresh() {
  window.clearTimeout(timer);
  request?.abort();
  if (document.hidden) return;
  const controller = new AbortController();
  request = controller;
  let track: NowPlaying = null;
  try {
    const response = await fetch("/api/currently-playing", {
      cache: "no-store",
      signal: controller.signal,
    });
    const data = response.ok ? await response.json() : null;
    if (data?.isPlaying && data.title && data.artist) {
      const { title, artist, songLink } = data;
      track = { title, artist, songLink };
    }
  } catch {
    // Leave the stereo idle until the next successful poll.
  }
  if (controller.signal.aborted) return;
  current = track;
  listeners.forEach((listener) => listener(current));
  timer = window.setTimeout(refresh, current ? 10_000 : 30_000);
}

export function watchNowPlaying(listener: Listener) {
  listeners.add(listener);
  listener(current);
  if (listeners.size === 1) {
    document.addEventListener("visibilitychange", refresh);
    void refresh();
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    document.removeEventListener("visibilitychange", refresh);
    window.clearTimeout(timer);
    request?.abort();
    current = null;
  };
}
