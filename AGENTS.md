## Accessibility, layout stability, and motion

Keep these standing rules when changing blog posts, layout chrome, or the studio canvas. Run `pnpm test:a11y` after content or rendering changes.

### Blog media and CLS
- Every blog image and video needs real intrinsic dimensions and a reserved aspect ratio. Never render blog media with `width={0} height={0}`.
- `rehypeMediaDimensions` in `contentlayer.config.ts` resolves local media at build time. `BlogMDXContent` must keep using those dimensions.
- External `<video>` tags need numeric `width`/`height` and an `aria-label`. Do not put `alt` on `<video>`.

### Screen readers and ARIA
- Informative blog images need concise, accurate `alt` text. Do not leave content screenshots with empty alt, and do not use a URL as the alt.
- Embedded `<iframe>`s need a descriptive `title`.
- Rotating or ambient UI such as `NavTicker` must not use `aria-live`.

### Motion and autoplay
- Autoplaying videos pause when offscreen, when the tab is hidden, or under `prefers-reduced-motion`. Use `useAutoplayVideo`.
- Do not add visible pause controls, `<video controls>`, or ticker toggles unless Samuel explicitly asks.

### Touch and input
- Keep `button { touch-action: manipulation; }` in `styles/globals.css` so mobile double-tap does not zoom.

### 3D studio canvas
- Redraw immediately on resize and listen for `devicePixelRatio` changes.
- Pause continuous rendering when the canvas is hidden, offscreen, or under `prefers-reduced-motion`.
- Call `requestFrame()` when async textures or assets finish loading, including Finder, slides, posters, books, and trams.
- Avoid per-frame layout reads such as `offsetWidth` / `offsetHeight`. Cache preview size and invalidate it on resize.
- After editing studio source, rebuild `studio.html`.

### Design preference
- Do not change brand contrast or color tokens unless Samuel explicitly asks.

## HTML prototypes

When selecting or zooming in on an object in an interactive HTML scene, keep
the surrounding scene visible throughout the transition and close-up. Keep
the object in place and move the camera to frame it. Do not switch to a blank
backdrop or hide the environment unless explicitly requested.

For the Three.js studio, rebuild `studio.html` after editing the source.
Check the stereo and globe from both Table and Room views, including the
return transition, for background flashes or abrupt scene changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
