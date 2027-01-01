import { expect, test } from "@playwright/test";

const DEFAULT_IMAGE = "/opengraph.png";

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

function pathnameOf(url: string) {
  return new URL(url, "https://desktopofsamuel.com").pathname;
}

function metaContents(html: string, attr: string, name: string) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  const values: string[] = [];
  for (const tag of tags) {
    const key = tag.match(new RegExp(`\\b${attr}\\s*=\\s*["']([^"']+)["']`, "i"));
    if (!key || key[1].toLowerCase() !== name.toLowerCase()) continue;
    const content = tag.match(/\bcontent\s*=\s*["']([^"']+)["']/i);
    if (content) values.push(content[1]);
  }
  return values;
}

async function shareTags(
  request: { get: (url: string) => Promise<{ text: () => Promise<string> }> },
  pagePath: string,
) {
  const response = await request.get(pagePath);
  const html = await response.text();
  return {
    ogImages: metaContents(html, "property", "og:image"),
    twitterImages: metaContents(html, "name", "twitter:image"),
  };
}

test.describe("share images", () => {
  test("default OG image resolves @smoke @ci", async ({ request }) => {
    const response = await request.get(DEFAULT_IMAGE);
    expect(response.ok(), `${DEFAULT_IMAGE} should resolve`).toBeTruthy();
    expect(response.headers()["content-type"] ?? "").toMatch(/^image\//);
  });

  for (const pagePath of FALLBACK_PAGES) {
    test(`${pagePath} uses the default share image @smoke @ci`, async ({
      request,
    }) => {
      const { ogImages, twitterImages } = await shareTags(request, pagePath);

      expect(ogImages.length, `${pagePath} og:image`).toBeGreaterThan(0);
      expect(twitterImages.length, `${pagePath} twitter:image`).toBeGreaterThan(
        0,
      );
      expect(ogImages.every((url) => pathnameOf(url) === DEFAULT_IMAGE)).toBe(
        true,
      );
      expect(
        twitterImages.every((url) => pathnameOf(url) === DEFAULT_IMAGE),
      ).toBe(true);
    });
  }

  for (const { path: pagePath, cover } of COVER_PAGES) {
    test(`${pagePath} keeps its cover on og and twitter @smoke @ci`, async ({
      request,
    }) => {
      const { ogImages, twitterImages } = await shareTags(request, pagePath);

      expect(ogImages.length, `${pagePath} og:image`).toBeGreaterThan(0);
      expect(twitterImages.length, `${pagePath} twitter:image`).toBeGreaterThan(
        0,
      );
      expect(ogImages.some((url) => pathnameOf(url) === cover)).toBe(true);
      expect(twitterImages.some((url) => pathnameOf(url) === cover)).toBe(true);
      expect(ogImages.some((url) => pathnameOf(url) === DEFAULT_IMAGE)).toBe(
        false,
      );
      expect(
        twitterImages.some((url) => pathnameOf(url) === DEFAULT_IMAGE),
      ).toBe(false);
    });
  }
});
