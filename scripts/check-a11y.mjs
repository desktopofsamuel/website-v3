#!/usr/bin/env node
/**
 * Fast regression checks for blog accessibility, CLS, touch CSS, and studio rules.
 * Run with `pnpm test:a11y`.
 */
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { rehypeMediaDimensions } from "../lib/rehype-media-dimensions.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const POSTS_DIR = path.join(ROOT, "content/posts");

function read(relativePath) {
  return readFile(path.join(ROOT, relativePath), "utf8");
}

function stripComments(source) {
  return source
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/<!--[\s\S]*?-->/g, "");
}

function frontmatter(source) {
  if (!source.startsWith("---")) return "";
  const end = source.indexOf("\n---", 3);
  return end === -1 ? "" : source.slice(3, end);
}

function isDraft(source) {
  return /^draft:\s*true\s*$/m.test(frontmatter(source));
}

function attr(tag, name) {
  const pattern = new RegExp(
    String.raw`\b${name}\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^}]*)\})`,
    "i",
  );
  const match = tag.match(pattern);
  if (!match) return undefined;
  return (match[1] ?? match[2] ?? match[3] ?? "").trim();
}

function numericAttr(tag, name) {
  const value = attr(tag, name);
  if (value == null || value === "") return undefined;
  const number = Number.parseFloat(value);
  return Number.isFinite(number) && number > 0 ? number : undefined;
}

async function publishedPosts() {
  const files = (await readdir(POSTS_DIR)).filter((file) => file.endsWith(".mdx"));
  const posts = [];
  for (const file of files) {
    const source = await readFile(path.join(POSTS_DIR, file), "utf8");
    if (isDraft(source)) continue;
    posts.push({ file, source: stripComments(source) });
  }
  return posts;
}

describe("published post hygiene", () => {
  test("images, videos, and iframes keep accessible names and dimensions", async () => {
    const posts = await publishedPosts();
    assert.ok(posts.length > 0, "expected published posts");
    const failures = [];

    for (const { file, source } of posts) {
      for (const match of source.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)) {
        const alt = match[1].trim();
        const src = match[2].trim();
        if (!alt) failures.push(`${file}: empty image alt for ${src}`);
        if (/^https?:\/\//i.test(alt) || alt === src) {
          failures.push(`${file}: URL used as image alt for ${src}`);
        }
      }

      for (const match of source.matchAll(/<(?:video|BlogVideo)\b([^>]*?)\/?>/gi)) {
        const tag = match[0];
        if (/\balt\s*=/.test(tag)) {
          failures.push(`${file}: video must not use alt`);
        }
        if (!attr(tag, "aria-label")) {
          failures.push(`${file}: video missing aria-label`);
        }
        if (!numericAttr(tag, "width") || !numericAttr(tag, "height")) {
          failures.push(`${file}: video missing numeric width/height`);
        }
      }

      for (const match of source.matchAll(/<iframe\b([^>]*?)>/gi)) {
        if (!attr(match[0], "title")) {
          failures.push(`${file}: iframe missing title`);
        }
      }
    }

    assert.deepEqual(failures, []);
  });
});

describe("CLS and media dimensions", () => {
  test("BlogMDXContent does not fall back to zero intrinsic size", async () => {
    const source = await read("components/BlogMDXContent.tsx");
    assert.doesNotMatch(source, /width=\{0\}/);
    assert.doesNotMatch(source, /height=\{0\}/);
    assert.match(source, /numericDimension\(props\.width\)/);
    assert.match(source, /numericDimension\(props\.height\)/);
    assert.match(source, /aspectRatio/);
  });

  test("Contentlayer still resolves local media dimensions", async () => {
    const config = await read("contentlayer.config.ts");
    assert.match(config, /rehypeMediaDimensions/);

    const tree = {
      type: "root",
      children: [
        {
          type: "element",
          tagName: "img",
          properties: { src: "/static/progress-bars-cover.png", alt: "Cover" },
          children: [],
        },
      ],
    };

    await rehypeMediaDimensions()(tree, {
      path: "content/posts/20261205-designing-progress-bars-and-countdowns.mdx",
    });

    const image = tree.children[0];
    assert.ok(image.properties.width > 0, "expected resolved image width");
    assert.ok(image.properties.height > 0, "expected resolved image height");
  });
});

describe("ARIA, motion, and touch CSS", () => {
  test("NavTicker is not a live region", async () => {
    const source = await read("components/NavTicker.tsx");
    assert.doesNotMatch(source, /aria-live/);
  });

  test("buttons keep touch-action manipulation", async () => {
    const source = await read("styles/globals.css");
    assert.match(
      source,
      /button\s*\{[^}]*touch-action:\s*manipulation;/,
    );
  });

  test("autoplay videos pause without visible controls", async () => {
    const hook = await read("lib/use-autoplay-video.ts");
    assert.match(hook, /IntersectionObserver/);
    assert.match(hook, /visibilitychange/);
    assert.match(hook, /prefers-reduced-motion/);

    const video = await read("components/mdx/BlogVideo.tsx");
    assert.doesNotMatch(video, /\bcontrols\b/);
    assert.match(video, /useAutoplayVideo/);
    assert.match(video, /aria-label/);

    for (const file of [
      "components/CareerVideoMockup.tsx",
      "components/CareerMobileVideoMockup.tsx",
    ]) {
      const source = await read(file);
      assert.match(source, /useAutoplayVideo/);
      assert.doesNotMatch(source, /<video[^>]*\bcontrols\b/);
    }
  });
});

describe("studio canvas rules", () => {
  test("studio redraws, watches DPR, and requests frames for async assets", async () => {
    const scene = await read("studio/scene.js");
    assert.match(scene, /r\.render\(scene,cam\)/);
    assert.match(scene, /devicePixelRatio/);
    assert.match(scene, /resolution: \$\{devicePixelRatio\}dppx/);
    assert.match(scene, /prefers-reduced-motion/);
    assert.match(scene, /shouldLoop\(\)/);
    assert.match(scene, /await addTrams\(/);
    assert.match(scene, /previewWidth=preview\.offsetWidth/);
    assert.match(scene, /\(\)=>requestFrame\(\)/);

    for (const file of [
      "studio/finder.js",
      "studio/lightbox.js",
      "studio/bookshelf.js",
      "studio/model.js",
    ]) {
      const source = await read(file);
      assert.match(source, /onAsset/);
    }
  });
});
