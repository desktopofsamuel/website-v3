# Studio source map

Start with the file for the change. The Next.js page and the standalone build both call `mountStudio`.

| Change | Start here |
| --- | --- |
| Hide or restore the cat or cutting mat | `optional-props.js` → `optionalProps` |
| Object placement and assembly | `model.js` |
| Room, furniture, street and tram | `room.js`, `tram-model.js` |
| Stereo or globe geometry | `stereo.js`, `globe.js` |
| Lamp and day/night lighting | `lighting.js` |
| Computer, mouse, notebook or coffee | `imac.js`, `mouse.js`, `notebook.js`, `latte.js` |
| Photo slides and book motion | `lightbox.js`, `bookshelf.js` |
| Photo, poster and cover materials | `print-shader.js`, `tuning.js` |
| Shared shapes, colors and instancing | `primitives.js` |
| Camera framing, easing and viewport insets | `camera.js` → `shots` and `update` |
| Focus URLs, labels, destinations and hit boxes | `targets.js` → `objects` |
| Input, focus actions, render loop and cleanup | `scene.js` → `hit`, `select`, `frame`, `mountStudio` |

Canvas rules: redraw immediately on resize, watch `devicePixelRatio`, pause continuous rendering when hidden, offscreen, or under `prefers-reduced-motion`, and call `requestFrame()` when async textures or trams finish loading. Avoid per-frame `offsetWidth` / `offsetHeight` reads. See `AGENTS.md`.
| DOM controls and styles | `../app/home-new/Studio.tsx`, `index.html`, `studio.css` |

Optional models use empty slots so other objects keep their indices. Keep the slot order in `targets.js` stable while the interaction handlers use numeric indices. Batch moving assemblies before their parents in `model.js`.

From the repository root, run `pnpm exec sh studio/build.sh` to regenerate `studio.html` and the asset manifest. Test the stereo and globe from Table and Room, including the return to each view.

## Prevent camera clipping

Keep camera depth independent of framing. The orthographic camera uses the scene bounds measured after assembly. Adjust the shot span and viewing angles in `camera.js` for composition. When foreground objects obstruct a shot, change the sightline. Shortening the camera distance can slice through other objects.

Run `pnpm exec node studio/check-camera.cjs` from the repository root with Playwright Chromium installed. Set `CHROMIUM_PATH` for a custom executable. The check builds the live model, walks every registered focus target from both views, and checks that the scene stays between the near and far planes during orbit, entry and return. It checks portrait, desktop and ultrawide layouts. Visually check framing and occlusion separately, since intact objects can still overlap.

## Finder textures

Every `pnpm build` refreshes the featured work manifest and covers before compiling Next.js. It then starts the built app on a temporary loopback port and exports each Finder screen as light and dark WebP textures. Playwright installs its Chromium headless shell if missing. Set `CHROMIUM_PATH` to use an existing executable.

For a standalone HTML refresh, run `STUDIO_ORIGIN=http://localhost:3000 pnpm exec sh studio/build.sh` with the local Next.js app running at that origin to refresh the fixed 832 × 509 Finder textures after changing projects, fonts or Finder styles. The renderer uses Playwright Chromium (optionally set `CHROMIUM_PATH`). Without an origin, the standalone build embeds the existing WebP textures in `public/studio`.
