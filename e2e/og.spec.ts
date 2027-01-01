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

test.describe("share images", () => {
  test("default OG image resolves @smoke @ci", async ({ request }) => {
    const response = await request.get(DEFAULT_IMAGE);
    expect(response.ok(), `${DEFAULT_IMAGE} should resolve`).toBeTruthy();
    expect(response.headers()["content-type"] ?? "").toMatch(/^image\//);
  });

  for (const pagePath of FALLBACK_PAGES) {
    test(`${pagePath} uses the default share image @smoke @ci`, async ({
      page,
    }) => {
      await page.goto(pagePath);
      const ogImage = await page
        .locator('meta[property="og:image"]')
        .getAttribute("content");
      const twitterImage = await page
        .locator('meta[name="twitter:image"]')
        .getAttribute("content");

      expect(ogImage, `${pagePath} og:image`).toBeTruthy();
      expect(twitterImage, `${pagePath} twitter:image`).toBeTruthy();
      expect(pathnameOf(ogImage!)).toBe(DEFAULT_IMAGE);
      expect(pathnameOf(twitterImage!)).toBe(DEFAULT_IMAGE);
    });
  }

  for (const { path: pagePath, cover } of COVER_PAGES) {
    test(`${pagePath} keeps its cover on og and twitter @smoke @ci`, async ({
      page,
    }) => {
      await page.goto(pagePath);
      const ogImage = await page
        .locator('meta[property="og:image"]')
        .getAttribute("content");
      const twitterImage = await page
        .locator('meta[name="twitter:image"]')
        .getAttribute("content");

      expect(ogImage, `${pagePath} og:image`).toBeTruthy();
      expect(twitterImage, `${pagePath} twitter:image`).toBeTruthy();
      expect(pathnameOf(ogImage!)).toBe(cover);
      expect(pathnameOf(twitterImage!)).toBe(cover);
    });
  }
});
