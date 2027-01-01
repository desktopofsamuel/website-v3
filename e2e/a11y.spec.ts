import { expect, test } from "@playwright/test";

const IMAGE_POST = "/why-progress-bars-work-differently";
const VIDEO_POST = "/2024-wrapped";

test.describe("blog accessibility and layout stability", () => {
  test("rendered blog images reserve intrinsic size @smoke @ci", async ({
    page,
  }) => {
    await page.goto(IMAGE_POST);
    const images = page.locator("main img");
    await expect(images.first()).toBeVisible();

    const count = await images.count();
    expect(count).toBeGreaterThan(0);

    for (let index = 0; index < count; index += 1) {
      const image = images.nth(index);
      const width = Number(await image.getAttribute("width"));
      const height = Number(await image.getAttribute("height"));
      const alt = (await image.getAttribute("alt")) ?? "";
      expect(width, `image ${index} width`).toBeGreaterThan(0);
      expect(height, `image ${index} height`).toBeGreaterThan(0);
      expect(alt.trim().length, `image ${index} alt`).toBeGreaterThan(0);
    }
  });

  test("buttons keep touch-action manipulation @smoke @ci", async ({ page }) => {
    await page.goto(IMAGE_POST);
    const button = page.locator("button").first();
    await expect(button).toHaveCSS("touch-action", "manipulation");
  });

  test("blog videos keep labels and reserved size without controls @smoke @ci", async ({
    page,
  }) => {
    await page.goto(VIDEO_POST);
    const video = page.locator("main video").first();
    await expect(video).toBeVisible();
    await expect(video).toHaveAttribute("aria-label", /.+/);
    await expect(video).not.toHaveAttribute("controls");
    expect(Number(await video.getAttribute("width"))).toBeGreaterThan(0);
    expect(Number(await video.getAttribute("height"))).toBeGreaterThan(0);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("autoplaying blog video stays paused @smoke @ci", async ({ page }) => {
    await page.goto(VIDEO_POST);
    const video = page.locator("main video").first();
    await expect(video).toBeVisible();
    await expect
      .poll(async () => video.evaluate((node: HTMLVideoElement) => node.paused))
      .toBe(true);
  });

  test("studio canvas stays sized after resize @smoke @ci", async ({ page }) => {
    await page.goto("/");
    const canvas = page.locator("canvas").first();
    await expect(canvas).toBeVisible({ timeout: 20_000 });

    const before = await canvas.evaluate((node: HTMLCanvasElement) => ({
      width: node.clientWidth,
      height: node.clientHeight,
    }));
    expect(before.width).toBeGreaterThan(0);
    expect(before.height).toBeGreaterThan(0);

    await page.setViewportSize({ width: 980, height: 760 });
    await expect
      .poll(async () => {
        const size = await canvas.evaluate((node: HTMLCanvasElement) => ({
          width: node.clientWidth,
          height: node.clientHeight,
        }));
        return size.width > 0 && size.height > 0;
      })
      .toBe(true);
  });
});
