#!/usr/bin/env node
/**
 * Regression checks for the default Open Graph image and per-page share tags.
 * Run with `pnpm test:og`.
 *
 * Fails when:
 * - public/opengraph.png is missing, is not a 1200x630 PNG, or does not resolve
 * - a fallback page omits the default image on og:image or twitter:image
 * - a page with its own cover emits the default image instead of that cover
 */
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { createServer } from "node:net";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_IMAGE_PATH = "/opengraph.png";
const DEFAULT_IMAGE_FILE = path.join(ROOT, "public", "opengraph.png");
const SITE_ORIGIN = "https://desktopofsamuel.com";

const FALLBACK_PAGES = ["/", "/about"];
const COVER_PAGES = [
  {
    path: "/why-progress-bars-work-differently",
    cover: "/static/progress-bars-cover.png",
  },
  {
    path: "/work/pingspace",
    cover: "/static/pingspace-og-cover.png",
  },
  {
    path: "/photo/okinawa",
    cover: "/static/okinawa-04.jpg",
  },
];

const BUILT_HTML = {
  "/": ".next/server/app/index.html",
  "/about": ".next/server/app/about.html",
  "/why-progress-bars-work-differently":
    ".next/server/app/why-progress-bars-work-differently.html",
  "/work/pingspace": ".next/server/app/work/pingspace.html",
  "/photo/okinawa": ".next/server/app/photo/okinawa.html",
};

function pngSize(buffer) {
  if (buffer.length < 24) return null;
  if (buffer.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") return null;
  if (buffer.subarray(12, 16).toString("ascii") !== "IHDR") return null;
  return {
    width: buffer.readUInt32BE(16),
    height: buffer.readUInt32BE(20),
  };
}

function metaContents(html, attr, name) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  const values = [];
  for (const tag of tags) {
    const key = tag.match(new RegExp(`\\b${attr}\\s*=\\s*["']([^"']+)["']`, "i"));
    if (!key || key[1].toLowerCase() !== name.toLowerCase()) continue;
    const content = tag.match(/\bcontent\s*=\s*["']([^"']+)["']/i);
    if (content) values.push(content[1]);
  }
  return values;
}

function pathnameOf(url) {
  try {
    return new URL(url, SITE_ORIGIN).pathname;
  } catch {
    return url;
  }
}

function isDefaultImage(url) {
  return pathnameOf(url) === DEFAULT_IMAGE_PATH;
}

function mentionsCover(url, coverPath) {
  return pathnameOf(url) === coverPath;
}

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function portOpen(port) {
  return new Promise((resolve) => {
    const socket = createServer();
    socket.once("error", () => resolve(true));
    socket.once("listening", () => {
      socket.close(() => resolve(false));
    });
    socket.listen(port, "127.0.0.1");
  });
}

async function resolveHtmlSource() {
  if (process.env.OG_BASE_URL) {
    return { type: "http", baseUrl: process.env.OG_BASE_URL.replace(/\/$/, "") };
  }

  if (await portOpen(3001)) {
    return { type: "http", baseUrl: "http://127.0.0.1:3001" };
  }

  const built = path.join(ROOT, BUILT_HTML["/"]);
  if (await fileExists(built)) {
    return { type: "build" };
  }

  return null;
}

async function loadHtml(source, pagePath) {
  if (source.type === "http") {
    const response = await fetch(`${source.baseUrl}${pagePath}`, {
      redirect: "follow",
    });
    const html = await response.text();
    assert.ok(
      html.includes("<meta"),
      `${pagePath} returned ${response.status} from ${source.baseUrl} without HTML metadata`,
    );
    return html;
  }

  const relative = BUILT_HTML[pagePath];
  assert.ok(relative, `no built HTML mapping for ${pagePath}`);
  const filePath = path.join(ROOT, relative);
  assert.equal(
    await fileExists(filePath),
    true,
    `missing built HTML ${relative}; run pnpm build or set OG_BASE_URL`,
  );
  return readFile(filePath, "utf8");
}

async function imageResolveFailures(source) {
  const failures = [];

  if (!(await fileExists(DEFAULT_IMAGE_FILE))) {
    failures.push(
      "public/opengraph.png is missing, so the default share image cannot resolve",
    );
  }

  if (source?.type === "http") {
    const imageUrl = `${source.baseUrl}${DEFAULT_IMAGE_PATH}`;
    const response = await fetch(imageUrl, { redirect: "follow" });
    if (!response.ok) {
      failures.push(
        `${imageUrl} returned ${response.status}; default share image does not resolve`,
      );
      return failures;
    }
    const contentType = response.headers.get("content-type") ?? "";
    if (!/^image\//.test(contentType)) {
      failures.push(`${imageUrl} content-type ${contentType} is not an image`);
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    const size = pngSize(bytes);
    if (!size) {
      failures.push(`${imageUrl} did not return a PNG`);
    } else {
      if (size.width !== 1200) failures.push(`${imageUrl} width is ${size.width}`);
      if (size.height !== 630) failures.push(`${imageUrl} height is ${size.height}`);
    }
  }

  return failures;
}

describe("default share image file", () => {
  test("public/opengraph.png exists and is a 1200x630 PNG", async () => {
    assert.equal(
      await fileExists(DEFAULT_IMAGE_FILE),
      true,
      "public/opengraph.png is missing",
    );
    const bytes = await readFile(DEFAULT_IMAGE_FILE);
    const size = pngSize(bytes);
    assert.ok(size, "public/opengraph.png is not a PNG");
    assert.equal(size.width, 1200);
    assert.equal(size.height, 630);
  });
});

describe("rendered share tags", () => {
  test("default image resolves and pages emit the correct og:image and twitter:image", async () => {
    const source = await resolveHtmlSource();
    assert.ok(
      source,
      "No rendered HTML found. Run pnpm build, start the site, or set OG_BASE_URL.",
    );

    const failures = await imageResolveFailures(source);

    for (const pagePath of FALLBACK_PAGES) {
      const html = await loadHtml(source, pagePath);
      const ogImages = metaContents(html, "property", "og:image");
      const twitterImages = metaContents(html, "name", "twitter:image");

      if (ogImages.length === 0) {
        failures.push(
          `${pagePath} is missing og:image; fallback pages should use ${DEFAULT_IMAGE_PATH}`,
        );
      } else if (!ogImages.every(isDefaultImage)) {
        failures.push(
          `${pagePath} og:image should be the default fallback, got ${ogImages.join(", ")}`,
        );
      }

      if (twitterImages.length === 0) {
        failures.push(
          `${pagePath} is missing twitter:image; fallback pages should use ${DEFAULT_IMAGE_PATH}`,
        );
      } else if (!twitterImages.every(isDefaultImage)) {
        failures.push(
          `${pagePath} twitter:image should be the default fallback, got ${twitterImages.join(", ")}`,
        );
      }
    }

    for (const { path: pagePath, cover } of COVER_PAGES) {
      const html = await loadHtml(source, pagePath);
      const ogImages = metaContents(html, "property", "og:image");
      const twitterImages = metaContents(html, "name", "twitter:image");

      if (ogImages.length === 0) {
        failures.push(`${pagePath} is missing og:image`);
      } else {
        if (!ogImages.some((url) => mentionsCover(url, cover))) {
          failures.push(
            `${pagePath} og:image should keep cover ${cover}, got ${ogImages.join(", ")}`,
          );
        }
        if (ogImages.some(isDefaultImage)) {
          failures.push(
            `${pagePath} og:image used the default fallback instead of cover ${cover}`,
          );
        }
      }

      if (twitterImages.length === 0) {
        failures.push(`${pagePath} is missing twitter:image`);
      } else {
        if (!twitterImages.some((url) => mentionsCover(url, cover))) {
          failures.push(
            `${pagePath} twitter:image should keep cover ${cover}, got ${twitterImages.join(", ")}`,
          );
        }
        if (twitterImages.some(isDefaultImage)) {
          failures.push(
            `${pagePath} twitter:image used the default fallback instead of cover ${cover}`,
          );
        }
      }
    }

    assert.deepEqual(failures, []);
  });
});
